-- Jasmine Ever After — packages and in-store payments.
-- Run after 0001 and 0002.
--   1. packages            the packages and prices shown on the website (edited in admin)
--   2. customer_packages   the team's record of each customer's package and in-store payment
-- Payment happens in person at the store. There is no payment gateway and no online checkout:
-- only the team (through the website's server) records a payment and activates a package.
-- Registering an account never creates or changes any of these rows.

-- 1. Packages ----------------------------------------------------------------
create table if not exists public.packages (
  id          text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  name_en     text not null check (char_length(name_en) between 1 and 40),
  name_zh     text not null check (char_length(name_zh) between 1 and 40),
  price_rm    integer not null check (price_rm between 1 and 1000000),  -- whole Malaysian ringgit
  sort        integer not null default 0,
  enabled     boolean not null default true,
  updated_at  timestamptz not null default now()
);
alter table public.packages enable row level security;
-- Anyone may read the packages (they are on the public website); only the team changes them.
create policy "packages: public read" on public.packages for select using (true);
create policy "packages: team writes" on public.packages for all using (public.is_admin()) with check (public.is_admin());
drop trigger if exists packages_touch on public.packages;
create trigger packages_touch before update on public.packages for each row execute function public.touch_updated_at();

-- The two confirmed packages. Re-running this file never overwrites prices edited in admin.
insert into public.packages (id, name_en, name_zh, price_rm, sort) values
  ('package-1', 'Package 1', '配套一', 3888, 1),
  ('package-2', 'Package 2', '配套二', 6888, 2)
on conflict (id) do nothing;

-- 2. Customer packages (in-store payment records) -------------------------------
create table if not exists public.customer_packages (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  name               text not null check (char_length(name) between 1 and 120),
  whatsapp           text not null check (whatsapp ~ '^[1-9][0-9]{7,14}$'),
  email              text check (email is null or char_length(email) <= 120),
  enquiry_id         uuid references public.enquiries (id) on delete set null,
  enquiry_reference  text,
  -- Linked by the team once customer accounts exist. Kept separate from registration on purpose.
  user_id            uuid references auth.users (id) on delete set null,
  package_id         text references public.packages (id),
  status             text not null default 'not_purchased'
                     check (status in ('not_purchased', 'interested', 'pending_payment', 'paid', 'activated')),
  amount_paid_rm     integer check (amount_paid_rm is null or amount_paid_rm between 1 and 1000000),
  paid_at            timestamptz,
  payment_note       text check (payment_note is null or char_length(payment_note) <= 200),
  activated_at       timestamptz,
  notes              text check (notes is null or char_length(notes) <= 2000),
  history            jsonb not null default '[]'::jsonb,
  -- A package is only ever paid or active after the team has recorded the payment,
  -- and only active after it was paid.
  constraint paid_has_payment check (
    status not in ('paid', 'activated') or (paid_at is not null and amount_paid_rm is not null and package_id is not null)
  ),
  constraint active_has_activation check ((status = 'activated') = (activated_at is not null))
);
create index if not exists customer_packages_status_idx on public.customer_packages (status, updated_at desc);
create index if not exists customer_packages_enquiry_idx on public.customer_packages (enquiry_id);
create index if not exists customer_packages_user_idx on public.customer_packages (user_id);
alter table public.customer_packages enable row level security;

create policy "customer packages: team reads"   on public.customer_packages for select using (public.is_admin());
create policy "customer packages: team writes"  on public.customer_packages for all using (public.is_admin()) with check (public.is_admin());
-- A signed-in customer may see their own record (read only). There is no insert or update
-- policy for customers, so nobody can mark their own package paid or active.
create policy "customer packages: customer reads own" on public.customer_packages
  for select using (user_id is not null and user_id = auth.uid());
drop trigger if exists customer_packages_touch on public.customer_packages;
create trigger customer_packages_touch before update on public.customer_packages for each row execute function public.touch_updated_at();

-- For later, when accounts open: does this person have an activated package?
create or replace function public.has_active_package(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.customer_packages where user_id = uid and status = 'activated' and paid_at is not null);
$$;
