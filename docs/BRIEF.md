# Jasmine Ever After — Owner's Brief (verbatim)

Supplied by the owner on 8 December 2026. This is the source of truth for Version 1.0 scope and design.
Note: the brief mentions a second reference image; only one was supplied so far
(`docs/reference/homepage-reference-1.png`).

---

## JASMINE EVER AFTER — MASTER DEVELOPMENT PROMPT

Version 1.0 | Wedding Planning Platform

You are a senior full-stack developer, product designer and UI/UX specialist.

Your task is to build Jasmine Ever After, a premium wedding planning platform that helps couples organise their wedding in one place.

This is a functional web application, not just a static landing page or visual prototype.

Use the installed skills where relevant:

* frontend-design
* ui-ux-pro-max
* design-taste-frontend

### 1. Before Development

First inspect the existing project:

* Review the current codebase, framework, folder structure and dependencies.
* Check the existing GitHub/Vercel setup.
* Identify what has already been implemented.
* Reuse existing components and working features where appropriate.
* Do not delete or overwrite existing working code without a clear reason.
* Do not assume API keys, database credentials or integrations exist.

Before making major architectural changes, explain the proposed approach.

### 2. Brand & Design Direction

Brand name: Jasmine Ever After

Product positioning:
A premium all-in-one wedding planning platform.

Main design direction:
Modern Minimalist Luxury + Editorial Wedding Photography

Use the first supplied reference image as the primary layout reference and the second supplied reference image as secondary visual inspiration.

Visual guidelines:

* Warm ivory and cream backgrounds.
* Champagne, beige and soft taupe accents.
* Elegant serif typography for major headings.
* Clean modern sans-serif typography for body text.
* Large, high-quality romantic wedding photography.
* Minimalist line icons.
* Rounded cards and subtle shadows.
* Generous whitespace.
* Elegant, refined navigation.
* Smooth, subtle animations and transitions.
* Responsive design for desktop, iPad and iPhone.

Avoid:

* Dark emerald green as the dominant colour.
* Excessive pink and floral decorations.
* Cartoon-style illustrations.
* Excessive gradients.
* Cluttered dashboards.
* Generic SaaS dashboard appearance.

The website should feel elegant, romantic, premium and easy to use.

### 3. Website Homepage

Create these sections:

A. Navigation

* Jasmine Ever After logo.
* Home.
* Features (dropdown).
* Vendors.
* Inspiration.
* Pricing.
* Search icon.
* Notifications (where relevant).
* Login / Get Started.

B. Hero Section

Main heading:
"Plan Your Dream Wedding"

Supporting text:
"Everything you need to plan your special day, beautifully organised in one place."

Buttons:

* Start Planning
* Explore Features

Use a large romantic wedding couple photograph.

C. Quick Access Features

Display six elegant shortcuts:

* Dashboard
* Budget Planner
* Guest List
* Checklist
* Vendors
* AI Wedding Assistant

Do not include Seating Arrangement in Version 1.0.

D. Wedding at a Glance

Show an attractive preview of the actual planning dashboard:

* Wedding countdown.
* Planning progress.
* Completed tasks.
* Upcoming tasks.
* Important dates.
* Budget overview.

E. How It Works

Three simple steps:

1. Tell Us About Your Wedding.
2. Organise Your Wedding Plan.
3. Enjoy Your Journey to Your Big Day.

F. Wedding Inspiration

Display editorial-style wedding inspiration categories:

* Classic Elegance.
* Modern Minimalist.
* Garden Romance.
* Luxury Glamour.

Use photography-led cards.

G. Find Your Wedding Vendors

Display vendor categories:

* Wedding Venues.
* Photographers.
* Videographers.
* Makeup Artists.
* Florists.
* Wedding Planners.
* Bridal Boutiques.

Use sample content only where clearly labelled as demonstration content. Do not invent real vendor listings.

H. AI Wedding Assistant

Introduce the AI Wedding Assistant and explain how it helps couples with wedding planning questions.

CTA: Ask Your Wedding Assistant.

I. Pricing

Present a one-time purchase model with lifetime platform access.

Do not create a monthly subscription or annual membership.

Payment provider and checkout are not yet confirmed. Build the pricing presentation and leave payment integration configurable until the provider is selected.

Clearly distinguish lifetime access to the platform from any AI usage limits or third-party service costs.

J. Footer

Include:

* About Us.
* Features.
* FAQ.
* Contact.
* Privacy Policy.
* Terms & Conditions.
* Social Media.

### 4. Customer Dashboard — Seven Core Features

Build a functional customer dashboard.

Feature 1: Wedding Dashboard

The main overview page.

Display:

* Couple's names.
* Wedding date.
* Wedding countdown.
* Overall planning progress.
* Budget summary.
* Upcoming tasks.
* Important dates.
* Quick access to all planning modules.

Feature 2: Wedding Countdown & Progress

* Calculate days remaining until the wedding.
* Display wedding date.
* Show overall task completion percentage.
* Display completed and pending tasks.
* Show upcoming milestones.

The countdown and progress should use actual saved user data.

Feature 3: Budget Planner

Allow users to:

* Set their total wedding budget.
* Add expense categories.
* Add estimated costs.
* Record actual costs.
* Record deposits and payments.
* Track outstanding balances.
* View remaining budget.

Show:

* Total Budget.
* Estimated Expenses.
* Actual Expenses.
* Remaining Balance.

Include an attractive budget progress visualisation.

Feature 4: Guest Management

Allow users to:

* Add and edit guests.
* Delete guests.
* Group guests by category.
* Track RSVP status.
* Record dietary requirements.
* Record contact details.
* Search and filter guests.

Suggested RSVP statuses:

* Invited.
* Confirmed.
* Declined.
* Pending.

Feature 5: Wedding Checklist

Create an editable wedding checklist.

Include:

* Task name.
* Category.
* Due date.
* Priority.
* Completion status.
* Notes.

Provide suggested planning milestones based on the wedding date.

Users must be able to add, edit, complete and delete tasks.

Feature 6: Vendor Management

Allow users to manage their own wedding vendors.

Vendor categories:

* Venue.
* Photographer.
* Videographer.
* Makeup Artist.
* Florist.
* Wedding Planner.
* Bridal Boutique.
* Others.

Each vendor record should support:

* Vendor name.
* Contact person.
* Phone number.
* Email.
* Category.
* Quoted price.
* Agreed price.
* Payment status.
* Notes.

Allow users to add, edit, delete and search vendor records.

This is a private vendor organiser in Version 1.0, not a public vendor marketplace.

Feature 7: AI Wedding Assistant

Build a conversational wedding Q&A assistant.

It should help users with:

* Wedding planning.
* Budget planning.
* Guest management.
* Vendor coordination.
* Wedding timelines.
* Wedding traditions.
* General wedding preparation.

IMPORTANT:
This assistant is NOT intended to be a fully autonomous AI agent.

It should work through an editable Q&A knowledge base managed in the backend AI Flow system.

The AI should:

1. Understand the user's question.
2. Search or retrieve relevant approved Q&A and knowledge.
3. Provide a clear, friendly answer.
4. Ask a follow-up question when necessary.
5. Admit when information is unavailable.
6. Avoid inventing prices, vendor details, legal requirements or cultural rules.

Use a configurable integration layer for the external AI Flow backend.

Do not invent an API endpoint or pretend that an integration is working if credentials or API documentation are unavailable.

If the AI Flow integration is not yet configured, build the chat interface and a clearly labelled local demonstration mode. Keep the integration easy to connect later.

### 5. AI Wedding Assistant — Backend Knowledge Structure

Prepare the system to support:

* Q&A Library.
* Question categories.
* Approved answers.
* Keywords and search terms.
* AI system instructions.
* Knowledge base documents.
* Conversation history.
* Unanswered questions.
* Human handover.

The platform owner should eventually be able to edit and maintain the Q&A knowledge through the backend AI Flow system.

Do not build an unrelated autonomous agent.

### 6. User Experience & Data

The platform must support:

* User registration and login.
* Private customer dashboards.
* Persistent storage of wedding information.
* Create, read, update and delete operations.
* Loading states.
* Empty states.
* Error handling.
* Form validation.
* Mobile-friendly navigation.

Users must not see another user's private wedding information.

Do not use local-only mock data as the final production data storage solution.

If a database is not yet configured, explain what needs to be configured and implement the application in a way that can connect to persistent storage.

### 7. Version 1.0 Scope Restrictions

Do NOT develop these features yet:

* Seating Arrangement.
* Wedding Website Builder.
* Digital Invitations.
* Wedding Photo Storage.
* Advanced Wedding Day Schedule.

These are potential Version 2.0 features.

Do not add unnecessary features beyond the approved scope.

### 8. Commercial Model

* One-time payment.
* Lifetime platform access.
* No monthly membership.
* No annual membership.

AI usage may have reasonable usage limits because external AI API calls can create ongoing costs.

Do not promise unlimited AI usage or perpetual availability of third-party services.

Payment integration remains pending confirmation.

### 9. Development Quality

Requirements:

* Clean and maintainable code.
* Reusable components.
* Consistent design system.
* Proper routing.
* Secure authentication and data access.
* Responsive layouts.
* Accessible forms and controls.
* No broken buttons.
* No decorative controls pretending to be functional.
* No unnecessary duplicate components.

Use realistic sample data only for development and label it clearly.

### 10. Final Development Workflow

Work in stages:

Stage 1 — Inspect existing project and propose architecture.

Stage 2 — Build the design system, navigation and homepage.

Stage 3 — Build customer authentication and dashboard structure.

Stage 4 — Implement the six wedding management areas and AI assistant interface.

Stage 5 — Connect persistent data storage.

Stage 6 — Prepare the AI Flow integration.

Stage 7 — Test all features, forms, navigation and responsive layouts.

Stage 8 — Prepare for Vercel deployment.

After each stage:

* Explain what was completed.
* Identify what is still pending.
* List any configuration or credentials needed.
* Test before moving to the next stage.

Do not claim a feature is complete unless it actually works.

Final goal: Build Jasmine Ever After as a beautiful, premium and genuinely functional wedding planning platform.

---

## JASMINE EVER AFTER — Modern Minimalist Luxury — Website Design Direction

Act as a world-class UI/UX designer, senior frontend developer and luxury digital product designer.

I want you to design and develop a premium wedding planning platform called Jasmine Ever After.

I have attached a visual reference image. Study its layout, visual hierarchy, spacing, navigation, typography and overall aesthetic.

Use it as the primary design inspiration, but create an original and more refined design for my brand.

This is not a generic wedding photography website. It is a functional wedding planning platform where couples can manage their entire wedding preparation journey.

### 1. Overall Design Philosophy

Design style: Modern Minimalist Luxury

The website should communicate:

* Elegance
* Romance
* Simplicity
* Sophistication
* Exclusivity
* Warmth
* Premium quality

The experience should feel like a luxury wedding editorial combined with a modern digital planning platform.

Avoid making it look like a typical corporate SaaS dashboard.

### 2. Colour Palette

Use a warm and sophisticated neutral palette.

Primary colours:

* Warm Ivory: #F8F5F0
* Soft Cream: #F3EEE7
* Champagne Beige: #E8DDD1
* Soft Taupe: #A89585
* Warm Brown: #766457
* Charcoal: #292522

Use ivory and cream as the dominant backgrounds.

Use taupe and warm brown for buttons, icons, borders and subtle highlights.

Avoid:

* Emerald green as the dominant colour.
* Bright pink.
* Neon colours.
* Strong saturated colours.
* Excessive gradients.

### 3. Typography

Use an elegant serif font for headings.

Suggested fonts:

* Cormorant Garamond
* Playfair Display
* DM Serif Display

Use a clean sans-serif font for body text.

Suggested fonts:

* Inter
* Manrope
* DM Sans

Typography should feel editorial, elegant and easy to read.

Use large refined headings, clear text hierarchy and generous spacing.

### 4. Homepage Design

Create a beautiful, spacious homepage.

Navigation Bar

* Brand logo: Jasmine Ever After
* Home
* Features
* Vendors
* Inspiration
* Pricing
* Login / Get Started

Use a clean, minimal navigation bar with subtle hover effects.

Hero Section

Main heading:

"Plan Your Dream Wedding"

Supporting text:

"Everything you need to plan your special day, beautifully organised in one place."

Buttons:

* Start Planning
* Explore Features

Use a high-quality romantic wedding couple photograph.

The hero section should feel spacious and premium, with elegant typography and balanced image composition.

Quick Access Section

Create a refined horizontal feature navigation with minimalist line icons.

Include:

1. Wedding Dashboard
2. Budget Planner
3. Guest Management
4. Wedding Checklist
5. Vendor Management
6. AI Wedding Assistant

Do not include Seating Arrangement in Version 1.0.

Wedding at a Glance

Create an elegant dashboard preview displaying:

* Wedding Countdown
* Planning Progress
* Completed Tasks
* Upcoming Tasks
* Important Dates
* Budget Overview

Use rounded cards, subtle borders and minimal visual elements.

Wedding Inspiration

Create editorial-style image cards showcasing:

* Classic Elegance
* Modern Minimalist
* Garden Romance
* Luxury Glamour

Find Your Wedding Vendors

Show elegant vendor category cards:

* Wedding Venues
* Photographers
* Videographers
* Makeup Artists
* Florists
* Wedding Planners
* Bridal Boutiques

AI Wedding Assistant

Introduce the AI Wedding Assistant as a helpful wedding planning companion.

Use a clean conversational interface with suggested question categories.

Pricing

Present a one-time purchase model with lifetime platform access.

No monthly subscription and no annual membership.

### 5. Customer Dashboard Design

The customer dashboard should maintain the same Modern Minimalist Luxury design language.

Use:

* Clean sidebar navigation or a refined mobile navigation.
* Spacious content areas.
* Elegant cards.
* Minimalist icons.
* Soft neutral backgrounds.
* Clear data visualisations.
* Consistent typography.

The dashboard must include these seven Version 1.0 features:

1. Wedding Dashboard
2. Wedding Countdown & Progress
3. Budget Planner
4. Guest Management
5. Wedding Checklist
6. Vendor Management
7. AI Wedding Assistant

Every feature should have its own dedicated page or clear functional section.

The interface must be intuitive for users who are not technically experienced.

### 6. Photography & Visual Assets

Photography is extremely important to this brand.

Use realistic, premium wedding photography:

* Romantic wedding couples.
* Elegant wedding reception tables.
* Beautiful floral arrangements.
* Wedding venues.
* Bridal details.
* Wedding decorations.

Images should look like professional editorial wedding photography.

Avoid:

* Cartoon illustrations.
* Obvious AI-looking images.
* Low-quality stock images.
* Excessive decorative elements.

Maintain a consistent visual mood across all pages.

### 7. UI Details & Interactions

Include:

* Smooth transitions.
* Subtle hover animations.
* Elegant button interactions.
* Rounded corners used consistently.
* Soft shadows only where appropriate.
* Clear visual feedback.
* Responsive navigation.
* Well-designed forms and input fields.

Do not over-animate the website.

Prioritise usability and readability.

### 8. Responsive Design

The entire platform must work beautifully on:

* Desktop
* iPad
* iPhone

On mobile:

* Use responsive layouts.
* Avoid horizontal overflow.
* Simplify navigation.
* Keep buttons easy to tap.
* Make dashboard cards readable.

### 9. Design Consistency

Create a reusable design system with:

* Consistent colours.
* Typography scales.
* Spacing rules.
* Button styles.
* Card styles.
* Input styles.
* Icon styles.
* Navigation components.

All pages must feel like they belong to one premium brand.

### 10. Important Development Instructions

* Follow the approved Version 1.0 product scope.
* Build real functional components, not static visual mockups.
* Do not invent additional major features.
* Do not add Seating Arrangement in Version 1.0.
* Preserve existing project functionality.
* Inspect the existing codebase before making changes.
* Reuse the existing framework and architecture where appropriate.
* Do not overwrite working code unnecessarily.

First establish the visual design system and homepage direction. Then apply the same design language consistently to the customer dashboard and all seven core features.

Final design goal: Jasmine Ever After should feel like a premium, modern and elegant wedding planning experience — beautiful enough to inspire couples, yet practical enough to help them organise their entire wedding.

---

## 11. Visual Impact — Less Text, More Wow (added by the owner, 8 December 2026)

This is a very important design requirement.

I do NOT want a website filled with long paragraphs, excessive descriptions, unnecessary explanations or too many text sections.

I want the website to create a strong visual impression immediately when visitors land on it.

The first impression should feel:

* Wow.
* Premium.
* Elegant.
* Romantic.
* Sophisticated.
* Visually memorable.

Design Principles

1. Less Text, Stronger Headlines

* Use short, elegant headlines.
* Keep descriptions to one or two short sentences.
* Avoid long paragraphs.
* Avoid repeating the same information across sections.
* Use concise and persuasive copywriting.

2. More Visual Storytelling

* Use large, high-quality wedding photography.
* Create beautiful full-width visual sections.
* Use elegant image compositions.
* Use refined editorial layouts.
* Let photography communicate the emotion and atmosphere.

3. Strong Visual Hierarchy

* Make the hero section visually striking.
* Use large elegant typography.
* Create clear contrasts between headings, images and content.
* Make important features immediately recognisable.
* Avoid making every section look identical.

4. Premium Layout

* Use generous whitespace.
* Avoid excessive cards and boxes.
* Avoid overcrowded layouts.
* Avoid too many icons competing for attention.
* Keep the overall interface clean and sophisticated.

5. Interactive Visual Elements

* Use subtle image hover effects.
* Use smooth scrolling transitions.
* Add refined reveal animations.
* Use elegant image galleries and visual previews where appropriate.
* Keep animations smooth and tasteful.

6. Homepage Experience

The homepage should feel like a luxury wedding editorial.

When visitors first open the website, they should immediately see:

* A beautiful hero image.
* A powerful headline.
* A clear call-to-action.
* A premium visual identity.

Do not put too much information above the fold.

Every section should have a clear purpose. If a section does not add visual value or help the user understand the product, simplify or remove it.

7. Functional Pages

The customer dashboard and planning tools must remain practical and easy to use.

Do not sacrifice usability for aesthetics.

Use concise labels, clear data visualisations, intuitive navigation and well-organised information.

Final Creative Direction

Think of a luxury wedding editorial combined with a beautifully designed digital wedding planning experience.

The website should make visitors feel something before they start reading.

Make it visually impressive, emotionally engaging and effortlessly elegant. Less text. More beauty. More impact.
