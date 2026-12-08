-- Jasmine Ever After — first schema.
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to read top to bottom:
--   1. profiles        one row per signed-in person; role 'couple' or 'admin'
--   2. enquiries       wedding assessments sent from the website (customer records)
--   3. enquiry_notes   the team's internal notes on an enquiry
--   4. weddings        each couple's own planner (wedding-planning records), kept apart from enquiries
-- Row level security is on everywhere. The website's server writes enquiries with the
-- service-role key; browsers never receive that key.

create extension if not exists pgcrypto;

-- 1. Profiles ---------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'couple' check (role in ('couple', 'admin')),
  created_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Is the signed-in person on the team? Security definer so policies can call it without recursion.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "profiles: read own" on public.profiles for select using (id = auth.uid() or public.is_admin());
-- Roles are changed by the team in the dashboard / SQL, never by the person themselves.

-- New sign-ups get a 'couple' profile automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Enquiries ---------------------------------------------------------------
create table if not exists public.enquiries (
  id                 uuid primary key default gen_random_uuid(),
  reference          text not null unique check (reference ~ '^JEA-[2-9A-HJ-NP-Z]{6}$'),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  status             text not null default 'new'
                     check (status in ('new', 'contacted', 'consultation', 'proposal', 'confirmed', 'closed')),
  locale             text not null check (locale in ('en', 'zh')),
  -- A: personal information
  bride_name         text not null check (char_length(bride_name) between 1 and 80),
  groom_name         text not null check (char_length(groom_name) between 1 and 80),
  whatsapp           text not null check (whatsapp ~ '^[1-9][0-9]{7,14}$'),
  email              text check (email is null or char_length(email) <= 120),
  -- B: wedding details
  location           text not null check (char_length(location) between 1 and 120),
  wedding_date       date,
  celebration        text not null check (celebration in ('chinese', 'malay', 'indian', 'western', 'fusion', 'other')),
  celebration_other  text check (celebration_other is null or char_length(celebration_other) <= 60),
  guests             integer not null check (guests between 1 and 5000),
  venue              text check (venue is null or char_length(venue) <= 160),
  -- C: requirements
  services           text[] not null check (cardinality(services) between 1 and 8),
  styles             text[] not null default '{}' check (cardinality(styles) <= 8),
  -- D: budget & planning
  budget             text not null check (budget in ('under30', '30to50', '50to80', '80to100', 'over100', 'notSure')),
  planning_status    text not null check (planning_status in ('justStarted', 'venueConfirmed', 'vendorsBooked', 'needSupport')),
  notes              text check (notes is null or char_length(notes) <= 2000),
  consent_at         timestamptz not null,
  -- Set when the couple later signs in with an account, so they can see their own enquiry.
  user_id            uuid references auth.users (id) on delete set null
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);
create index if not exists enquiries_wedding_date_idx on public.enquiries (wedding_date);
alter table public.enquiries enable row level security;

create policy "enquiries: team reads all"   on public.enquiries for select using (public.is_admin());
create policy "enquiries: team updates"     on public.enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy "enquiries: couple reads own" on public.enquiries for select using (user_id is not null and user_id = auth.uid());
-- No insert policy: only the server (service role) creates enquiries, after validating them.

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists enquiries_touch on public.enquiries;
create trigger enquiries_touch before update on public.enquiries for each row execute function public.touch_updated_at();

-- 3. Internal notes -----------------------------------------------------------
create table if not exists public.enquiry_notes (
  id          uuid primary key default gen_random_uuid(),
  enquiry_id  uuid not null references public.enquiries (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 4000),
  author_id   uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at desc);
alter table public.enquiry_notes enable row level security;
-- Team only. Couples never see internal notes.
create policy "notes: team only" on public.enquiry_notes for all using (public.is_admin()) with check (public.is_admin());

-- 4. Weddings (each couple's planner) ----------------------------------------
create table if not exists public.weddings (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.weddings enable row level security;
-- A couple sees and changes only their own wedding. The team does not browse planners.
create policy "weddings: owner reads"   on public.weddings for select using (owner_id = auth.uid());
create policy "weddings: owner inserts" on public.weddings for insert with check (owner_id = auth.uid());
create policy "weddings: owner updates" on public.weddings for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "weddings: owner deletes" on public.weddings for delete using (owner_id = auth.uid());
drop trigger if exists weddings_touch on public.weddings;
create trigger weddings_touch before update on public.weddings for each row execute function public.touch_updated_at();
