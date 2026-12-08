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
| `ADMIN_PASSWORD` | Admin sign-in (interim) | 12+ characters |
| `ADMIN_SESSION_SECRET` | Signing the admin cookie | 32+ random characters |
| `ENQUIRY_STORE=local-file` | Trying the flow on a laptop only | Writes `.data/enquiries.json`, `.data/knowledge.json` and `.data/packages.json` (gitignored). It is refused when `NODE_ENV=production` and is not for real customer data |

`.env.example` lists these with empty values.

The business's own contact details (WhatsApp 018-204 4589, email, address) are not environment variables: they live in `src/lib/business.ts`, the one place to change them.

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

# AI Wedding Assistant and its knowledge base

## How answers are produced
1. **One question per request.** The chat (planner `/plan/assistant` and the homepage sample) sends each question to `POST /api/assistant`. The knowledge base never ships to the browser; only the single answer does.
2. **Retrieval from the approved Q&A Index.** `src/lib/assistant/kb/respond.ts` looks only at enabled questions in enabled categories (`match.ts` explains the matching).
   - When a question clearly matches, the reply is that entry's approved answer, word for word.
   - When nothing clearly matches, the reply is the owner's hand-off: the team will confirm, plus a link to the enquiry form. The assistant never stretches an unrelated answer to fit.
   - Tests cover all 36 questions in three languages, everyday wording, and off-topic questions such as florists, refunds, discounts and weather.
3. **Language.** The reply follows the customer's language: English, 中文 or Bahasa Malaysia. The Malay answer is optional per entry; when it is missing, the assistant answers in English rather than translating on the fly.
4. **Enquiry form.** Entries marked "Offer the enquiry form" show a link to `/[lang]/assessment` under the answer. The fallback always shows it.
5. **No AI model yet.** `src/lib/assistant/instructions.ts` holds the owner's assistant instructions, server-only, for when an AI model (AI Flow) is connected. Even then, the model should only phrase answers from the retrieved approved entries.

## Where the Q&A Index lives
| Setup | Source | Editable in admin |
|---|---|---|
| Supabase configured | `qa_categories` and `qa_entries` (`supabase/migrations/0002_assistant_knowledge_base.sql`, which also seeds V1.0) | Yes |
| `ENQUIRY_STORE=local-file` (development only) | `.data/knowledge.json` (starts as a copy of V1.0) | Yes |
| Neither | `src/lib/assistant/kb/seed-v1.json`, server-side | No: the admin page says so |

## Admin: `/[lang]/admin/knowledge`
- Search questions, answers and keywords, and filter by category.
- Switch any question or category on or off.
- Add and edit questions: English and 中文 are required, Bahasa Malaysia is optional. Each question also has:
  - alternative phrasings and keywords
  - its order and category
  - the enquiry-link option
- Add and edit categories.
- **Try the assistant:** ask as a customer would, and the page shows which entry answered, or that the question isn't covered.

## Content to review
- The English Q&A is the owner's V1.0, unchanged.
- The 简体中文 and Bahasa Malaysia translations and the alternative phrasings were written for this build. Please review them in the admin area.
- The FAQ page and the pricing note now use the same wording as answer H3 about fair usage limits.

# Packages and in-store payment

## What the customer sees
- **Pricing (`/#pricing`)** shows the two packages from the `packages` table: Package 1 RM3,888 and Package 2 RM6,888. No package names, inclusions or features are added: the page says each package is explained at the store.
- **How to purchase:** register and explore → contact us on WhatsApp → visit the store to confirm the package → pay in person; the team then activates the package.
- There is **no payment gateway, no online payment page and no bank account detail** anywhere on the site.
- If the packages cannot be read, the section asks people to contact us instead of showing a guessed price.

## What the team does (`/[lang]/admin`)
- **Packages** (`/admin/packages`): edit each package's price (whole ringgit), English and Chinese name, and whether it is shown. Saving refreshes the website at once (`updateTag("packages")`).
- **Payments & Access** (`/admin/payments`): one record per customer, created by hand or from a wedding assessment ("Track package & payment" on the enquiry).
  - Statuses: Not Purchased, Interested, Pending In-Store Payment, Paid, Access Activated.
  - **Confirm payment** needs a chosen package, the amount received and a tick confirming it was paid in person at the store. It records the amount, date and receipt note.
  - **Activate access** is only offered, and only accepted by the server, after payment is confirmed.
  - Deactivating keeps the payment record. Moving a record back before Paid (correction or refund) clears the payment. Every change is kept in the record's history.
  - The rules live in `src/lib/packages/rules.ts` and are tested in `packages.test.ts`. The database enforces the same rules (`paid_has_payment`, `active_has_activation`).

## Accounts and access
- Customer accounts are not open yet (`/login` and `/signup` say so). Registration is kept separate from purchase: signing up never creates or changes a `customer_packages` row, and there is no insert or update policy for customers.
- When accounts open, link a record to the account (`customer_packages.user_id`) and check `has_active_package(auth.uid())` (SQL) or `hasActiveAccess()` (TypeScript) before giving paid access.

## Database
Run `supabase/migrations/0003_packages_and_in_store_payments.sql` after 0001 and 0002. It creates `packages` (public read, team write, seeded with the two confirmed packages) and `customer_packages` (team only; a customer may read their own record once linked).

# Privacy policy
`/[lang]/privacy` is built from `pages.privacy` in the dictionaries. It includes the owner's statement and describes what the platform actually collects: the assessment, WhatsApp hand-off, in-store payment records, the on-device planner, the assistant (questions not stored) and cookies (language, admin sign-in). Items marked **To be confirmed** must be reviewed before public launch: registered business name and number, hosting and database providers and data location, vendor sharing, retention periods, and PDPA 2010 obligations and response times.
