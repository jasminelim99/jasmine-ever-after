# Jasmine Ever After — Architecture (Stage 1 proposal)

Status: proposed on 8 December 2026, awaiting owner approval. Scope follows `docs/BRIEF.md`.

## 1. What exists today
- `README.md`, `skills-lock.json`, and three design skills in `.claude/skills/`
  (frontend-design, ui-ux-pro-max, design-taste-frontend). No application code, no dependencies,
  no Vercel configuration. Nothing existing needs to be preserved or migrated.

## 2. Technology stack
| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | One codebase for the marketing site and the app; server rendering for SEO; first-class on Vercel |
| Styling | Tailwind CSS with brand tokens as CSS variables | One design system, easy to keep consistent |
| UI primitives | shadcn/ui (Radix) restyled to the brand | Accessible dialogs, menus, selects, tabs out of the box |
| Icons | Lucide (thin line icons) | Matches the minimalist line-icon brief |
| Fonts | Cormorant Garamond (headings) + Manrope (body), with Noto Serif SC / Noto Sans SC for Chinese, via next/font | Editorial serif + clean sans, self-hosted |
| Languages | `app/[lang]` routes + JSON dictionaries (no i18n library) + `proxy.ts` locale redirect | English default and Simplified Chinese across the whole platform |
| Currency | `Intl.NumberFormat`, MYR default | Malaysia first, other currencies by config |
| Forms | React Hook Form + Zod | Validation shared between browser and server |
| Database + auth | Supabase (Postgres, Auth, Row Level Security) | Real persistence, email login, and database-enforced privacy per wedding |
| Data access | Next.js server actions + Supabase server client | No separate API server to run |
| Charts | Small custom SVG / HTML bars (no heavy chart lib) | Budget ring and bars in the brand style |
| Tests | Vitest (logic) + Playwright (flows, iPhone/iPad/desktop screenshots) | Proves features work before a stage is called done |
| Hosting | Vercel (preview link per branch) | Owner can review every stage on her iPad |

## 3. Routes
Marketing (public):
- `/` homepage (sections A to J from the brief)
- `/features`; Vendors, Inspiration and Pricing are homepage sections (anchors) in v1.0
- All routes are prefixed by language: `/en/...`, `/zh/...`
- `/about`, `/faq`, `/contact`, `/privacy`, `/terms`

Auth:
- `/login`, `/signup`, `/forgot-password`, `/onboarding` (couple names, date, location, budget, currency)

App (built Dec 2026 at `/[lang]/plan/*`; saved on the device until accounts and Supabase arrive,
then the same screens move behind sign-in):
- `/plan/seating` Seating Arrangement (added to V1 by the owner)
- `/app` Wedding Dashboard (features 1 and 2: countdown, progress, milestones, budget summary, upcoming tasks, important dates, quick access)
- `/app/budget` Budget Planner
- `/app/guests` Guest Management
- `/app/checklist` Wedding Checklist
- `/app/vendors` Vendor Management
- `/app/assistant` AI Wedding Assistant
- `/app/settings` wedding details and account

Navigation: desktop and iPad use a slim sidebar; iPhone uses a bottom bar
(Dashboard, Checklist, Guests, Budget, More). The public nav has a Features dropdown and Login / Get Started.
Search and notifications appear only inside the app, where they do real work: search across
guests, vendors and tasks; notifications for tasks and payments due soon. They are not shown on the
public site, to avoid decorative controls.

## 4. Data model (Postgres, every row scoped to a wedding)
- `profiles` (user id, display name)
- `weddings` (partner names, wedding date, location, currency, total budget, created by)
- `wedding_members` (wedding id, user id, role owner | partner); every policy checks membership
- `tasks` (title, category, due date, priority, status, notes, is_milestone, source suggested | custom)
- `budget_categories` (name, sort order)
- `expenses` (category, label, estimated, actual, vendor id nullable, notes)
- `payments` (expense id or vendor id, amount, kind deposit | payment, paid on, notes)
- `guests` (name, group, RSVP invited | pending | confirmed | declined, dietary, phone, email, notes)
- `vendors` (name, category, contact person, phone, email, quoted, agreed, payment status, notes)
- `important_dates` (title, date, notes); dashboard also shows milestone tasks and payment due dates
- `customer_packages` (team-recorded package, in-store payment and activation; linked to a user once accounts open)
- Assistant (see section 6): `assistant_conversations`, `assistant_messages`,
  `assistant_unanswered`, `assistant_handover_requests`, `assistant_usage` (for fair-use limits)

Row Level Security on every table: a user can only read or write rows of weddings they are a member of.
Budget remaining = total budget - sum(actual, or estimated where actual is empty); outstanding =
agreed or actual - payments. Countdown and progress are computed from saved data, never hard-coded.

Suggested checklist: a template of about 40 tasks grouped 12+, 9, 6, 4, 2, 1 months and final week,
dated from the wedding date at onboarding; the couple can edit, complete or delete any of them.

## 5. Packages and payment (in store only)
- Two packages, Package 1 RM3,888 and Package 2 RM6,888, stored in `packages` and edited in admin.
- Payment is made in person at the store. There is no payment gateway, no online checkout and no bank
  details on the site; this replaces the earlier plan for a `PaymentProvider` and online checkout.
- The team records each customer's package and payment in `customer_packages` and activates access by
  hand after payment (Not Purchased → Interested → Pending In-Store Payment → Paid → Access Activated).
  Registration is separate and never grants a package. Details in `docs/BACKEND.md`.

## 6. AI Wedding Assistant
- Chat UI with suggested question categories, conversation history, follow-up questions,
  "I don't have that information" answers, and a "talk to a person" handover.
- An `AssistantProvider` interface: `ask(conversation, message, weddingContext) -> { answer, sources,
  followUp?, answered: boolean, handover?: boolean }`.
  - `DemoProvider`: local keyword search over a small, clearly labelled demonstration Q&A set.
    Shown with a visible "Demo mode" label.
  - `AIFlowProvider`: connects to the owner's AI Flow backend. Base URL and key come from environment
    variables. Its request and response shapes will be written from the owner's AI Flow API
    documentation; no endpoint is invented. Until configured, the app runs in demo mode.
- Unanswered questions and handover requests are stored so the owner can review them.
- The Q&A library, categories, approved answers, keywords, system instructions and documents are
  maintained in the AI Flow backend; the app does not duplicate an admin for them in v1 unless the
  owner asks.
- Per-user monthly message quota enforced server-side (`assistant_usage`).

## 7. Photography
Licensed photography only, no cartoon or AI-looking images. Preferred: the owner's own or purchased
photos. Current: seven owner-supplied brand images (four scenes, three How It Works step photos),
listed in `docs/PHOTO-CREDITS.md`; no stock photography. Images served through next/image, sized per device.

## 7b. Interim storage and assistant (redesign, Dec 2026)
- `src/lib/plan/`: types, selectors (all dashboard figures), templates, sample wedding and a
  `useSyncExternalStore` store over localStorage. Replacing the store with Supabase calls keeps every screen unchanged.
- `src/lib/assistant/`: `AssistantProvider` interface. The live provider retrieves approved answers from the Q&A Index on the server (`kb/`, `/api/assistant`); see `docs/BACKEND.md`.

## 7c. Wedding assessment and enquiries (Dec 2026)
Covers the assessment form, `/api/enquiries`, the Supabase store, the admin Wedding Enquiries area and the SQL schema with RLS. See `docs/BACKEND.md`.

## 8. Stages
1. Inspect and propose architecture (this document).
2. Design system, navigation and homepage (no database needed).
3. Authentication and dashboard structure (needs Supabase project).
4. Six wedding management areas and the assistant interface.
5. Persistent storage wired end to end, with Row Level Security tests.
6. AI Flow integration layer (needs AI Flow API docs and key).
7. Full testing: features, forms, navigation, iPhone / iPad / desktop.
8. Vercel deployment preparation.

## 9. Configuration the owner will need to provide
| When | What |
|---|---|
| Stage 2 | Photography (or approval to use licensed stock stand-ins) |
| Stage 3 | A Supabase project: project URL, anon key, service role key (stored as secrets, never in the repo) |
| Stage 6 | AI Flow API documentation, base URL and API key |
| Before launch | Payment provider choice, price and currency; domain; business details for Privacy and Terms |
| Stage 8 | Vercel account connected to this GitHub repository |
