# Jasmine Ever After

Premium all-in-one wedding planning platform for couples. Version 1.0 is a functional web app
(not a static mockup). The owner is Jasmine (Jasmine AI Solutions).

Read these before any work:
- `docs/BRIEF.md`: the owner's master development prompt and design direction (source of truth for scope).
- `docs/ARCHITECTURE.md`: the approved architecture, data model and stage plan.
- `docs/reference/`: visual reference images (homepage-reference-1.png is the primary layout reference).

## Working rules
- Work in the stages listed in `docs/ARCHITECTURE.md`. After each stage report: what was completed,
  what is pending, which configuration or credentials are needed. Test before moving on.
- Never claim a feature is complete unless it actually works. No decorative controls pretending to work.
- Do not invent API endpoints, credentials, vendor listings, prices, legal or cultural rules.
- Sample content is allowed only when clearly labelled as demonstration content.
- Use the project skills in `.claude/skills/` where relevant: frontend-design, ui-ux-pro-max, design-taste-frontend.
- The owner communicates in English and Chinese (mixed); explain in plain, non-technical language.

## Brand (Modern Minimalist Luxury + editorial wedding photography)
- Colours (redesign, Dec 2026): Warm Ivory #F7F3EC, Light Beige #EFE8DF, Soft Champagne #E9DED0,
  Soft Taupe #D8C9B8, Elegant Brown #51443B, white/paper #FFFDF9. Everything stays bright: brown only for
  type, buttons and selected contrast; no dark section backgrounds. Tokens live in `src/app/globals.css` (`@theme`).
- Photos: the owner's four brand images are the visual foundation (bright daylight, ivory/champagne/beige, no dark overlays, no distortion). Do not source other photos.
- Avoid: emerald green as dominant, bright pink, neon, saturated colours, heavy gradients,
  excessive florals, cartoon illustrations, cluttered or generic SaaS dashboards, AI-looking images.
- Type: elegant serif for headings (Cormorant Garamond / Playfair Display / DM Serif Display),
  clean sans for body (Inter / Manrope / DM Sans).
- Large editorial wedding photography, minimalist line icons, rounded cards, subtle shadows,
  generous whitespace, subtle animation. Responsive on iPhone, iPad and desktop.

## Visual system (premium upgrade, Dec 2026)
- Section rhythm on the homepage alternates ivory, cream-white (`paper`), soft champagne (`champagne-soft`),
  beige and an ivory-to-champagne closing; never several identical beige sections in a row.
- Each homepage section opens with an `.eyebrow` label (small caps with a taupe rule; `eyebrows` in the dictionaries).
- Mobile hero: framed photo (about a third of the screen), headline, one sentence and Start Planning all in the first screen.
- Chinese gets taller line heights (unlayered rules in `globals.css`) and headline parts that never split
  mid-phrase (`hero.titleParts`).
- Dashboard is a "wedding concierge": cover card with countdown and journey line, progress / budget / guests
  cards, next steps, key milestones, month-by-month timeline. Every figure comes from `src/lib/plan/selectors.ts`.

## Visual impact rule (brief section 11, very important)
- Less text, more wow: short elegant headlines; descriptions of one or two short sentences; no long
  paragraphs; never repeat information across sections.
- Photography-led storytelling: full-width image sections, editorial compositions, varied section
  layouts (no two sections alike), few cards and boxes, few icons.
- Above the fold only: hero image, powerful headline, one clear call to action, the brand.
- Subtle image hovers, smooth scrolling, refined reveal animations; tasteful, never busy.
- Every section must earn its place; simplify or remove it otherwise.
- The app (dashboard and tools) stays practical: concise labels, clear charts, easy navigation.

## Version 1.0 scope
Seven features (redesign brief, Dec 2026): Wedding Dashboard (with countdown and progress); Budget Planner;
Guest Management; Checklist & Timeline; Vendor Management (private organiser, not a marketplace);
Seating Arrangement (added back to V1 by the owner); AI Wedding Assistant
(Q&A over an approved knowledge base via the owner's external "AI Flow" backend; not an autonomous agent).

NOT in v1 (possible v2): Wedding Website Builder, Digital Invitations,
Wedding Photo Storage, Advanced Wedding Day Schedule.

## Commercial model
One-time payment, lifetime platform access. No monthly or annual membership. AI usage may have
fair-use limits; never promise unlimited AI or perpetual third-party services. Payment provider
not yet chosen: keep checkout configurable.

## Status
- Stage 1 (architecture): approved.
- Stage 2 (public website, EN + 中文): done on branch `claude/v1-build`, awaiting owner review.
  - Languages: every route lives under `src/app/[lang]` (`en` default, `zh` = Simplified Chinese). All copy is in
    `src/i18n/dictionaries/{en,zh}.json`; a test enforces that both files have the same keys. Never hard-code
    user-facing text in components. `src/proxy.ts` redirects bare paths using the `jea_locale` cookie or browser language.
    The dashboard, forms, notifications and AI assistant must use the same dictionaries; the assistant replies in the user's locale.
  - Currency: MYR (RM) default via `src/lib/format.ts` (`formatMoney` takes any ISO currency for later markets).
  - Photos: only the owner-supplied brand images (four scenes plus three How It Works step photos) in `public/images/brand/`, listed in `src/lib/images.ts` and `docs/PHOTO-CREDITS.md`. Never add stock photos; use typography for sections without an image.
  - Still placeholders: lifetime price, contact email, social links, Privacy/Terms text, login/signup (Stage 3).
- Full redesign (brief "Complete Website Redesign", Dec 2026): done on `claude/v1-build`, awaiting owner review.
  - Planner at `/[lang]/plan/*`: dashboard plus the six feature screens, all working. Until Supabase exists the plan is
    one JSON document in this browser's localStorage (`jea:plan:v1`, `src/lib/plan/store.ts`), labelled honestly in the UI;
    a clearly marked sample wedding can be explored. Language is display-only: switching never changes stored data
    (template tasks and default table names are stored as ids/blank and translated at render).
  - Every figure on the dashboard is computed from plan data (`src/lib/plan/selectors.ts`); never show invented statistics.
  - AI assistant: answers only from the approved Q&A Index (`src/lib/assistant/kb/`, served by `/api/assistant`,
    edited at `/[lang]/admin/knowledge`). Never hard-code answers in the frontend or dictionaries; never invent prices,
    packages, policies or availability. Unknown questions get the hand-off to the team plus the enquiry form. See `docs/BACKEND.md`.
- Wedding assessment and enquiries (Dec 2026): built, see `docs/BACKEND.md`.
  - Homepage invite → `/[lang]/assessment` (4 steps + review) → `POST /api/enquiries` → Supabase.
  - Business details (brand, WhatsApp 018-204 4589, email, address) live only in `src/lib/business.ts`; every page reads them from there. Never copy them into components or dictionaries, and never say a WhatsApp message was sent: opening WhatsApp is not sending.
  - Admin "Wedding Enquiries" lives at `/[lang]/admin/enquiries`, behind an interim password. It is separate from the couple's planner.
  - Never show "Thank you" unless the record was actually stored. With no storage configured, say so honestly.
- Packages and payment (Dec 2026): see `docs/BACKEND.md`.
  - Two packages, Package 1 RM3,888 and Package 2 RM6,888, edited at `/[lang]/admin/packages`. Never invent package names, inclusions or features; prices show as `RM3,888` (`formatRM`).
  - Payment is in person at the store only: no payment gateway, no online checkout, no bank details anywhere on the site.
  - The team records payments and activates packages by hand at `/[lang]/admin/payments` (Not Purchased → Interested → Pending In-Store Payment → Paid → Access Activated). The rules are in `src/lib/packages/rules.ts`: activation needs a confirmed payment. Registration never grants a package.
  - The privacy policy is `pages.privacy` in the dictionaries. Points still to confirm are marked "To be confirmed" on the page; never claim absolute security or certifications.
