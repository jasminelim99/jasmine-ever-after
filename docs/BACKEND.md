# Wedding assessment, enquiries and backend configuration

## What it does
1. **Homepage → `/[lang]/assessment`.** The "Tell Us About Your Dream Wedding" section opens a four-step assessment, followed by a review step:
   - **Step 1:** about you
   - **Step 2:** the wedding
   - **Step 3:** services and styles (multi-select)
   - **Step 4:** budget and planning
   - **Review:** review screen with a consent box
2. **Validation.** `src/lib/enquiry/schema.ts` defines it, and the browser and the server use the same rules. The server re-checks everything. The API route `src/app/api/enquiries/route.ts`:
   - refuses cross-site posts
   - rate-limits by IP (5 per 10 minutes)
   - drops honeypot submissions
3. **Saving.** `src/lib/enquiry/store.ts` writes to Supabase.
   - With no storage configured, the API answers `503 not_configured`.
   - The page then says it could **not** save the details, and offers WhatsApp if a business number is set.
   - It never shows "Thank you" unless the record was stored.
4. **WhatsApp.** After a successful save, the couple gets a **Send My Wedding Details via WhatsApp** button.
   - The button is a `wa.me/<business number>?text=<URL-encoded message>` link, and the message includes the enquiry reference.
   - It opens WhatsApp with the message written out. Nothing is sent until the couple taps Send, and the page says so.
   - The site never records the message as sent.
5. **Admin area: Wedding Enquiries** (`/[lang]/admin/enquiries`, noindex).
   - Lists submissions with search (names and reference) and filters (status, wedding date from/to).
   - Has a detail view with the full assessment, a status update, internal notes and an "Open WhatsApp chat" link to the couple's number.
   - Statuses: New, Contacted, Consultation Scheduled, Proposal Sent, Confirmed, Closed.
6. **Planner link.** "Start my wedding planner" on the confirmation screen fills the couple's planner with their names, date and venue. It only does this if they don't already have a planner on that device.

## Configuration (set on the server / Vercel; never commit values)
| Variable | Needed for | Notes |
|---|---|---|
| `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`) | Saving enquiries | From the Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Saving and reading enquiries on the server | Secret. Only `src/lib/enquiry/store.ts` uses it, and it never reaches the browser |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp buttons | The business number, e.g. `+60 12-345 6789`. It is read at build time, so rebuild after changing it. Without it, the buttons are hidden and the page explains |
| `ADMIN_PASSWORD` | Admin sign-in (interim) | 12+ characters |
| `ADMIN_SESSION_SECRET` | Signing the admin cookie | 32+ random characters |
| `ENQUIRY_STORE=local-file` | Trying the flow on a laptop only | Writes `.data/enquiries.json` (gitignored). It is refused when `NODE_ENV=production` and is not for real customer data |

`.env.example` lists these with empty values.

## Database
Run `supabase/migrations/0001_enquiries_and_accounts.sql` once in the Supabase SQL editor. It creates these tables:

- **`profiles`:** role `couple` or `admin`, created automatically on sign-up.
- **`enquiries`:** customer records, with checks that mirror the form's rules. Row level security:
  - Admins can read and update.
  - A couple can read their own enquiry once `user_id` is linked.
  - Inserts come only from the server.
- **`enquiry_notes`:** visible to the team only.
- **`weddings`:** each couple's planner, a separate table from enquiries. RLS: `owner_id = auth.uid()` for every action, so each couple sees only their own wedding.

## Not finished yet (needs the owner's accounts)
- **No Supabase project is connected.** Enquiries cannot be stored in production until the two Supabase variables are set and the migration has been run.
- **Couple accounts (Supabase Auth) are not wired.**
  - The planner still keeps its data in the browser (`localStorage`). This is labelled in the UI.
  - Moving it to the `weddings` table and linking enquiries to accounts is the next step.
  - Per-account separation can only be tested once Supabase exists.
- **Admin access is interim.** It uses one shared password with a signed, httpOnly, 8-hour cookie. Replace it with Supabase Auth plus `profiles.role = 'admin'` when accounts arrive.
- **The rate limit is per server instance and in memory.** Use a shared store (e.g. Upstash) if spam appears.
