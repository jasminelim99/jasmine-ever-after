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
- Colours: Warm Ivory #F8F5F0, Soft Cream #F3EEE7, Champagne Beige #E8DDD1, Soft Taupe #A89585,
  Warm Brown #766457, Charcoal #292522. Ivory/cream dominate; taupe/brown for buttons, icons, borders.
- Avoid: emerald green as dominant, bright pink, neon, saturated colours, heavy gradients,
  excessive florals, cartoon illustrations, cluttered or generic SaaS dashboards, AI-looking images.
- Type: elegant serif for headings (Cormorant Garamond / Playfair Display / DM Serif Display),
  clean sans for body (Inter / Manrope / DM Sans).
- Large editorial wedding photography, minimalist line icons, rounded cards, subtle shadows,
  generous whitespace, subtle animation. Responsive on iPhone, iPad and desktop.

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
Seven app features: Wedding Dashboard; Countdown & Progress; Budget Planner; Guest Management;
Wedding Checklist; Vendor Management (private organiser, not a marketplace); AI Wedding Assistant
(Q&A over an approved knowledge base via the owner's external "AI Flow" backend; not an autonomous agent).

NOT in v1 (possible v2): Seating Arrangement, Wedding Website Builder, Digital Invitations,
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
  - Photos: one manifest, `src/lib/images.ts`; files in `public/images/stock/`; credits in `docs/PHOTO-CREDITS.md`.
  - Still placeholders: lifetime price, contact email, social links, Privacy/Terms text, login/signup (Stage 3).
