# Quotie Marketing Website

SEO-optimized Next.js marketing site for Quotie — a done-for-you (DFY) B2B SaaS quoting platform for trades businesses.

## Business Model — IMPORTANT

Quotie is **done-for-you**, not self-serve. This is critical for all copy:

- **Admins (Quotie team) build and manage templates** for each company. Users don't build their own templates.
- The quote form + template + pricing engine is the hardest part of setup — Quotie handles it all during onboarding.
- After setup, companies can edit their own **prices and products** in the pricing catalog (draft → review → publish). Anything that changes pricing logic, form questions, or quote wording/data still needs the Quotie team — say so plainly in copy.
- The setup fee ($5,880-$6,840 incl. GST) covers template building, pricing logic configuration, branding, and training.
- Users just fill in the form and hit generate — the system does the rest.

**Copy implications:**
- Don't say "build your own templates" — say "we build your pricing system for you"
- Don't say "set up in minutes" — say "we handle the setup, you start quoting"
- Don't position it as DIY software — position it as a managed service with powerful software
- Emphasise that onboarding includes template builds, pricing logic, and training

## Git Workflow — IMPORTANT

Three people share this repo with full write access: **Buzz** (BuzzBrady), **Benji** (benjiboys127) and **Locky** (Boizy99). Benji and Locky are not developers — their AI assistant does the git work for them. Everyone commits straight to `main`. No feature branches or PRs are required.

Because three people push to the same branch, **the number one rule is: always be in sync.** Vercel deploys `main` to production on every push.

### Automatic sync (Claude Code hooks)

`.claude/settings.json` (committed) runs `scripts/git-sync.sh` at three points. Its output appears in your context as `GIT SYNC:` lines — **act on them immediately**:

| When | What it does |
|------|--------------|
| Session start | `git fetch`; if the tree is clean and behind, `git pull --rebase` and list the teammates' new commits. Reports leftover uncommitted/unpushed work. |
| Every prompt | Same check (fetch throttled to once per 2 min). Silent when in sync. If teammates pushed and you have uncommitted edits, it tells you to commit then pull **before editing anything else**. |
| When you try to stop | If there is uncommitted or unpushed work, it blocks the stop once and tells you to build (if code changed), commit, `pull --rebase`, push, then report. |

If the pull hits a conflict the script aborts the rebase and tells you to resolve it by hand. Explain the conflict to the user in plain language, keep both sides where they don't overlap, and prefer the teammate's version if unsure.

To turn the hooks off for yourself only (Buzz): add `"env": { "QUOTIE_GIT_AUTOSYNC": "0" }` to `.claude/settings.local.json`.

### Rules for every assistant (Claude Code or otherwise)

- **Start of session:** `git pull --rebase origin main` before touching files.
- **End of every task:** commit with a plain-English message, `git pull --rebase origin main`, `git push origin main`. Never leave work sitting uncommitted — the other two can't see it and will collide with it.
- **Run `npx next build` before pushing** if anything under `src/`, `public/`, or config files changed. A broken build on `main` is a broken production deploy.
- **NEVER commit secrets** — API keys, `.env*` files, service role keys. Reference them via `process.env.*` and add the value in Vercel (Project → Settings → Environment Variables). Tell the others in Slack when you add a new one.
- **Prod infra is shared:** Vercel env vars are fine to add. Give Buzz a heads-up before changing Supabase schema or DNS — those are shared with the Quotie app.
- Keep commits small and frequent. A week of local work landing at once is how conflicts happen.

## Quick Start

```bash
cd ~/Desktop/quotie-website
npm run dev -- --port 3001   # Dev server (3000 is the app)
npx next build               # Production build
```

## Architecture

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (CSS-based config via `@theme inline` in globals.css)
- **Animations:** framer-motion (fade-in, orbital, tabbed transitions)
- **Blog:** MDX files in `src/content/blog/` via next-mdx-remote + gray-matter
- **Lead capture:** Supabase `leads` table (same prod instance as the app). `/opt-in` and `/apply` also write Close CRM + Quotie `crm_leads`.
- **Hosting:** Vercel, Sydney region (`syd1`)
- **Repo:** github.com/BuzzBrady/quotie-website

## Relationship to the App

| | Marketing Site | Quotie App |
|--|--|--|
| **Repo** | `quotie-website` | `quote-pro-working` |
| **Stack** | Next.js (SSG) | Vite + React (SPA) |
| **Domain** | `quotie.au` (planned) | `app.quotie.au` (planned) |
| **Purpose** | SEO, lead capture, content | Product (quoting, CRM, jobs) |
| **Supabase** | Writes to `leads` table only | Full access |

The marketing site does NOT share components with the app. Design language is aligned (same brand colors, fonts, tone) but the codebases are independent.

## Domain & Deployment (TODO)

- `quotie.au` -> Vercel project for this repo
- `app.quotie.au` -> Vercel project for quote-pro-working
- Environment variables needed in Vercel:
  - `NEXT_PUBLIC_SUPABASE_URL` -- `https://ucmgleztmtyoptcflsia.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` -- the prod anon key (in `.env.local`)
  - `CLOSE_API_KEY` -- Close CRM (opt-in + apply dialling). Buzz adds this in prod.
  - `CLOSE_LEAD_STATUS_ID` -- `stat_8H8vIOVxnikZ3hELnpGPyups32JAfXwk7DjAvuvh3tn` (New Lead - AUS) — `/opt-in` only
  - `CLOSE_APPLICATION_STATUS_ID` -- `stat_iyBTeZLAXJfJChUwEZhjHRbXUwRF2OyRWTCn9ksjEhz` (New Lead + Application - AUS) — `/apply` only
  - `SUPABASE_SERVICE_ROLE_KEY` -- required for Quotie app `/leads` and `/crm/pipeline` inserts (RLS blocks anon)
  - `INGEST_LEAD_WEBHOOK_SECRET` -- optional; official `ingest-lead` function

## Meta ads opt-in (`/opt-in`)

Isolated conversion page for paid traffic. No header/footer/nav. White page at `quotie.au/opt-in`. Full reference: **`OPT-IN-REFERENCE.md`**.

- Form: name, email, phone → `/api/leads` with source `meta_opt_in`
- Close CRM lead in **New Lead - AUS** (replaces Instant Form + Make for this URL)
- After submit: Pixel `Lead`, then redirect to `/apply` with name/email/phone. `/opt-in/thanks` still exists but is not the live post-submit URL.
- `noindex`; robots disallow `/opt-in`; `/opt-in/white` 308s to `/opt-in`

## Meta ads application (`/apply`)

Isolated higher-intent application for paid traffic. Same chrome as `/opt-in` (no header/footer/nav). White page at `quotie.au/apply`. Full reference: **`APPLY-REFERENCE.md`**.

- `/apply` VSL lander → `/apply/form` (7 questions) → `/apply/book` (qualified) → `/apply/thanks` (post-booking pre-call page)
- Not in a position to invest: `/apply/received`
- Form answers + name/email/phone → `/api/leads` with source `meta_apply`
- Close CRM lead in **New Lead + Application - AUS** via `CLOSE_APPLICATION_STATUS_ID` (do not reuse the opt-in status)
- Pixel `Lead` on apply submit. Pixel `Schedule` when a session is booked.
- `noindex`; robots disallow `/apply`; `/application` 308s to `/apply`

## Brand

### Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `brand-blue` | `#1f61aa` | Gradient start, primary accent |
| `brand-cyan` | `#39b9e5` | Gradient end, secondary accent |
| `brand-dark` | `#08080c` | Dark section backgrounds |
| `brand-text` | `#e8e8ed` | Light text on dark backgrounds |
| `brand-muted` | `rgba(232,232,237,0.5)` | Subdued text |

### Fonts
- **Headings:** Plus Jakarta Sans (600/700/800) -- `var(--font-jakarta)`
- **Body:** DM Sans (400/500/600/700) -- `var(--font-dm)`
- Both loaded via `next/font/google` with `display: swap`

### Gradient
The brand gradient is `from-brand-blue to-brand-cyan` (or `from-[#1f61aa] to-[#39b9e5]`). Used on logo text, headline accent words, CTA buttons, accent elements.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (fonts, SiteChrome, pixel)
│   ├── page.tsx                # Homepage
│   ├── not-found.tsx           # 404
│   ├── sitemap.ts              # Dynamic sitemap
│   ├── robots.ts               # robots.txt
│   ├── og/route.tsx            # Dynamic OG image generation (edge runtime)
│   ├── api/leads/route.ts      # Lead capture (Supabase + Close + CRM)
│   ├── opt-in/                 # Meta ads landing page (no site chrome)
│   ├── apply/                  # Meta ads application (no site chrome)
│   ├── features/               # Features deep-dive page
│   ├── pricing/                # Pricing page (PricingClient.tsx)
│   ├── industries/             # Industry hub + 9 dynamic pages
│   │   ├── _data/industries.ts # Industry data (typed)
│   │   └── [slug]/page.tsx     # Dynamic industry pages
│   ├── blog/                   # Blog listing + posts + categories
│   │   ├── [slug]/page.tsx
│   │   └── category/[category]/page.tsx
│   ├── about/                  # About page (founders, story, values)
│   ├── contact/                # Contact form
│   ├── demo/                   # Demo request (high-intent conversion)
│   ├── changelog/              # Product updates timeline
│   ├── privacy/                # Privacy policy
│   └── terms/                  # Terms of service
├── components/
│   ├── layout/                 # Header, Footer, SiteChrome
│   ├── sections/               # Homepage sections (Hero, Features, etc.)
│   ├── lead-capture/           # LeadCaptureForm, LeadModalProvider
│   ├── opt-in/                 # Isolated ads landing (form, quotes, thanks)
│   ├── apply/                  # Isolated ads application (form, thanks)
│   ├── blog/                   # BlogCard, MDXComponents
│   ├── seo/                    # JsonLd structured data
│   └── ui/                     # Container, SectionHeader
├── content/blog/               # MDX blog posts
└── lib/                        # constants, metadata, supabase, mdx, blogConstants
```

## Key Patterns

### Client pages with metadata
If a page needs `"use client"`, metadata goes in a sibling `layout.tsx`:
```
src/app/features/
├── layout.tsx    # export const metadata = createMetadata(...)
└── page.tsx      # "use client" -- interactive page
```

### Lead capture
All CTAs use two mechanisms:
1. **LeadCaptureModal** -- `useLeadModal()` context hook with a `source` tag
2. **LeadCaptureForm** -- inline form (CTA section, demo page, contact page)

Both write to Supabase `leads` table with UTM params, referrer, and page URL. Source tags: `hero_schedule_demo`, `nav_get_started`, `pricing_team`, `demo_page`, `industry_{slug}`, `meta_opt_in`, `meta_apply`, etc.

`/opt-in` and `/apply` also create a Close CRM lead and a Quotie `crm_leads` row. See `OPT-IN-REFERENCE.md` and `APPLY-REFERENCE.md`.

### Lead gating (`/api/leads`)
Server-side junk/bot filter in `src/lib/leadGate.ts`, applied before anything is written:
- **Origin check** (same host only), **source whitelist**, **rate limit** (10 per IP per 10 min, in-memory per instance — a Vercel WAF rule on `/api/leads` is the durable version)
- **Honeypot** (`company_website`, constant in `leadGateFields.ts`) + **time-to-submit** (min 3s from form mount via `form_started_at`; required for opt-in/apply sources). Bots get a fake `201` so they learn nothing.
- **Phone**: must parse as a valid AU or NZ number (libphonenumber-js), no keyboard-mash patterns (0400000000, 0412345678). Required for ads sources. Stored as typed, not E.164.
- **Email**: strict regex, disposable/placeholder domain blocklist, junk local parts (`test@`, `asdf@`), MX lookup (fails open on resolver errors).
- **Dedupe**: same email + same source within 24h is skipped (funnel progression opt-in → apply still passes).
- Rejections return `400` with a user-facing message; the opt-in and apply forms display it. Meta CAPI only fires for leads that pass.
- Vercel's `x-vercel-ip-country` is stamped into the Close note (SOURCE → Country) for eyeballing offshore junk. Funnel hackers are deliberately not blocked — they have real details.

### SEO
- Every page uses `createMetadata()` from `src/lib/metadata.ts`
- Dynamic OG images at `/og?title=&subtitle=&tag=`
- JSON-LD schemas: `SoftwareApplicationSchema`, `OrganizationSchema`, `FAQSchema`
- Sitemap includes all static routes + dynamic industry/blog slugs

### Blog posts
MDX files in `src/content/blog/` with frontmatter:
```yaml
---
title: "Post Title"
description: "SEO description"
date: "2026-05-07"
author: "Buzz Brady"
authorRole: "Founder, Quotie"
category: "quoting-tips"
tags: ["quoting", "productivity"]
featured: false
---
```
Categories: quoting-tips, sales, industry-insights, product-updates, business-growth

## Pricing (from Locky)

| Plan | Setup | Monthly | Users |
|------|-------|---------|-------|
| 1 Man Band | $5,880 | $495/mo | 1 |
| Small Team | $6,840 | $750/mo | 2-5 |
| 6+ Users | Contact us | Contact us | 6+ |

All prices incl. GST.

## Real Customers (ONLY use these for testimonials)

| Name | Role | Company | Industry |
|------|------|---------|----------|
| Jed Bolton | Director | Bolton EC | Solar & Electrical |
| Cooper Kelly | Director | Coastal Cleans Co | Cleaning |
| Benjamin Hughes | Director | Hughes Electrical Group | Solar & Electrical |

Do NOT invent testimonials. Do NOT use fake names.

**"Trusted by" slideshow** (`src/components/sections/SocialProof.tsx`, under the hero) lists customers by name and logo only, no quotes: the three above plus EnergyFlo Renewables, TR Trade Group (NZ) and HDK Long Run Roofing (NZ), as named by Buzz on 8 Dec 2026. Each slide links to the customer's own website. Logos live in `public/customers/`. Testimonials and quoted results stay limited to the three in the table.

**Virtue Roofing (Jake Ruwhiu) is an archived customer no longer with Quotie — do NOT reference them anywhere** (testimonials, showcase, industry pages, stats like "10x more professional"). Removed 2026-08-16.

## Founders

- **Lachlan Boys** ("Locky") -- Co-founder. Professional estimator. Built the original quoting system from trades experience.
- **Buzz Brady** -- Co-founder & Developer. Rebuilt the platform from scratch with modern tech.
- Both from the **Central Coast, NSW**, Australia.

## Feature Accuracy

### Real features (safe to claim):
- Quote template builder (conditional fields, matrix pricing, calculations)
- Instant PDF generation (HTML templates, branded, server-side)
- Multi-option proposals (up to 4 options per quote group)
- **Shared quote links** — public hosted branded quote pages (`/q/:token`), clients view online without downloading
- **Accept & Sign** — clients digitally sign quotes online (signature pad), signed certificate stamped into the PDF, decline-with-reason handling
- **Quote view & download tracking** — know when a client opens or downloads a quote on its hosted page (NOT email open tracking)
- Email sending via Gmail/Outlook (native, from user's own address)
- Reply tracking (client replies appear in Quotie)
- Unified Emails page — full two-way inbox sync for contact emails, threaded reply composer, CC/BCC + attachments
- Customisable email templates with merge variables
- Follow-up dashboard (urgency sorting, hot leads, reschedule tracking, notes)
- Callback leads — pre-quote lead pipeline (GHL webhook ingestion, call attempt tracking, timed callback reminders)
- Site visits / road day planning (GHL calendar scan, drag-to-order visits, travel-time routing, booking summaries)
- Pipeline tracking (status: draft, sent, won, lost)
- Won revenue, conversion rate, pipeline value metrics
- Profit tracking — per-company profit formulas, margin trends, profit-by-rep, per-deal breakdowns
- Lead attribution (lead owner + lead source tracked through the pipeline)
- Contact management (multi-address, quote history)
- GoHighLevel two-way sync (contacts + opportunities + calendar scan + automation actions: notes, tags, opportunity updates)
- ServiceM8 integration (contact search)
- Automation workflows v2 — triggers on quote events (sent, viewed, signed, declined, won) AND job events; multi-trigger, AND/OR condition groups, wait + filter steps; actions: send email, webhooks, GHL updates, notifications
- Job handoff (quote to job, configurable pipeline, Playbooks — formerly "SOPs" — with step-by-step checklists, task tracking, job files from Drive/Dropbox)
- Calendar (day/week/month views, quotes + jobs + site visits, drag-and-drop)
- Notifications (bell icon, real-time, daily digest)
- **Pricing catalog** (app nav: "Pricing") — customers edit prices and add/deactivate products themselves via draft → review & publish; in-use products can only be switched off. Business logic, form and wording changes are done by the Quotie team. (Per-company module `catalog_editing` — Buzz confirmed OK to market, Nov 2026.)
- Sales pipelines — drag opportunities between stages; custom stages (announced to customers in the app's September 2026 updates deck)
- Automatic pipeline moves — a new lead, a booked site visit, a sent quote, a signature, won and lost each move the card on the default pipeline (live on prod 20 Nov 2026)
- **Job scheduling** ("Jobs & Scheduling") — crew on jobs and a schedule board: days split into morning / midday / afternoon, time off and events, double-booking warnings, print. Click to edit, no drag and drop. Opt-in per company (module `scheduling`, off until the Quotie team switches it on; live on prod 17 Nov 2026 — Buzz OK'd marketing it, Nov 2026). Signing a quote does NOT create a job: the job is created when the quote is marked won (create-job prompt, with crew picker when scheduling is on).
- Tasks tab in Follow-Ups, What's Next on the dashboard, nightly road-day itinerary email, multiple quote templates per company, profit breakdown on Review & Send
- Multi-tenant with row-level security

### NOT features (do NOT claim):
- Open/read tracking on **emails** (quote *view* tracking on hosted share pages IS real — don't confuse the two)
- Online payment collection / deposits
- SMS sending
- Invoicing
- Google Calendar sync
- API access (planned, not shipped)
- SSO / SAML
- Revenue forecasting
- Export/report generation
- AI call-transcript → draft quote (EXISTS but internal-only/beta for 3 Quotie execs — do NOT market as available)

## Showcase Images

PDF page screenshots in `public/showcase/`:
| ID | Industry | Pages | Padded |
|----|----------|-------|--------|
| `solar` | Hughes Electrical | 12 | Yes (01-12) |
| `solar2` | Bolton EC | 17 | Yes (01-17) |
| `roofing2` | HDK Long Run Roofing | 3 | No (1-3) |
| `cleaning` | Coastal Cleans | 9 | No (1-9) |

(`roofing` — Virtue Roofing, 18pg — removed 2026-08-16: archived customer.)

Images are WebP, 1200px wide, `blur-[6px]` applied via CSS.

## Design Guidelines

### Paper system (redesign, Nov 2026)
The site reads like a quote document: cool paper, ink text, hairline rules. Tokens live in `src/app/globals.css` (`@theme inline`).

| Token | Hex | Usage |
|-------|-----|-------|
| `paper` | `#f3f5f9` | Default page background |
| `sheet` | `#ffffff` | Cards / alternate sections (`.sheet` adds edge + shadow) |
| `ink` / `ink-soft` / `ink-faint` | `#0b1626` / `#46546a` / `#66758b` | Headings / body / labels |
| `rule` / `rule-strong` | `#dde3ec` / `#c3ccd9` | Hairlines, input borders |
| `deep` | `#081120` | Dark sections — reserved for app/engine moments and the footer |

- **Cyan highlighter (`.mark-live`) means "the engine changed/customised this."** Use it for accent phrases in headings and changed quote lines. No gradient text.
- **Dotted leaders (`.leader`)** between a label and its figure, like a quote line item. Figures and eyebrows use `font-mono` (DM Mono) with `.tnum`.
- Primitives in `src/components/ui/`: `Container`, `SectionHeader` (light by default; `dark` for `bg-deep` sections), `Eyebrow`, `Reveal`, `Button`/`ButtonLink`.
- No glow orbs, glass cards, purple gradients or pill badges. Small radii (`rounded-lg`), rules over boxes.
- Product visuals are coded mockups of real app screens (`src/components/sections/platform/AppMocks.tsx`) — labels/colours mirror `quote-pro-working`. Sample data only. Update them when the app UI changes.
- The hero (`sections/hero/HeroStage.tsx`) autoplays form → generate → engine run → quote → sent → viewed → signed, using the same demo data as the interactive demo. The form is a phone mockup of the app's mobile quote-creation screen (`sections/hero/PhoneForm.tsx`, mirrors `quote-pro-working/src/components/quote-creation` mobile layout: header row, section tab strip, flat sections, sticky Create Quote bar) — update it when that screen changes.
- `/opt-in` and `/apply` are NOT part of this system — leave their styling alone.

### Explainer video (coded, Nov 2026)
"Watch the explainer" in the hero plays a video built in code, not an mp4. Everything is in `src/components/vsl/`.

- `script.ts` is the single source of truth: one entry per voiceover line with its length in seconds. Scene timing, subtitles and the player's duration all derive from it. To retime, change `dur` there.
- Scenes (`scenes/*.tsx`) are pure functions of time `t` — no timers, no CSS transitions, no framer-motion — so the video can be scrubbed and exported frame by frame. Keep it that way.
- The picture is the route `/explainer-frame` (noindex, no site chrome, no Meta pixel, `X-Frame-Options: SAMEORIGIN` in `next.config.ts`). `VslPlayer.tsx` embeds it in a 1280×720 iframe so the app mockups always lay out at desktop width, and owns the clock, controls and subtitles. `/explainer-frame?t=42` shows one frame; `?play=1` plays it.
- Voiceover: Buzz's own recorded voice, one clip per script line, with a music bed. Raw takes go in `recordings/` (gitignored). `node scripts/import-voiceover.mjs transcribe <take>` gets word timings (needs `ELEVENLABS_API_KEY` in `.env.local`), `src/components/vsl/voiceover/cuts.json` says which stretch of which take is each line, and `node scripts/import-voiceover.mjs cut src/components/vsl/voiceover/cuts.json` writes `public/vsl/vo/*.m4a` and `src/components/vsl/voiceover.json` (levelled clips, subtitles timed to the spoken words). The video retimes itself to the clips; scene visuals are then timed to the words by hand in `scenes/*.tsx`. `scripts/generate-voiceover.mjs` (ElevenLabs text-to-speech) is kept as a fallback only.
- It reuses the site's mockups (`PhoneForm` pieces, `AppMocks`, `CatalogMock`) plus video-only ones in `vsl/VslMocks.tsx` (pipeline, create-job dialog, schedule board, site visits, calendar). All the positioning rules below apply: nothing quote-like appears before Create Quote is pressed and the engine has run, and the example is labelled as an example.

### Animation philosophy
- Simple fade-ins on scroll (`Reveal`)
- No scroll hijacking, no sticky stacking, no scroll-driven transforms
- Timed (not scroll-driven) product animations are fine; always honour `prefers-reduced-motion`
- Interactive elements (tabbed content, orbital hover, accordion)
- If an effect doesn't serve comprehension, remove it

### Positioning: an engine, not AI — and quotes are NOT live (Nov 2026)
- A quote is **not a live preview**. The form is submitted to the company's engine, which does three jobs — **calculations, text building (scope of works etc.), dynamic page rendering** — and hands back a finished document. Never write or animate the quote updating as answers are typed ("live quote", "updates as you type", "the quote writes itself").
- The hero (`HeroStage`) and the interactive demo (`live-demo/LiveDemo.tsx`) both wait for Generate and show the engine run (`sections/EngineRun.tsx`) before the quote appears. Keep it that way.
- Quotie is **not an AI quoting tool**. The engine is rules-based and deterministic: same answers, same quote. Say so directly (`sections/Engine.tsx`, FAQ). The AI call-transcript feature stays unmarketed.

### Positioning: Quotie is the CRM (Nov 2026)
- Quotie is a **standalone CRM** — contacts, pipeline, follow-ups, callback leads, site visits, jobs, calendar, inbox. The one gap is **calling and texting**; say that plainly rather than hiding it.
- Do **not** lead feature copy with GoHighLevel/"GHL". GHL and ServiceM8 are listed as optional integrations only (pricing plan list, integrations FAQ, changelog history, old blog posts).

### Keeping the site in step with the app
The app (`quote-pro-working`) moves faster than this site. The customer-facing source of truth for what has shipped is the in-app updates deck: `quote-pro-working/src/components/app-updates/slides.tsx`. When it gets a new release, mirror it in `src/app/changelog/page.tsx` and check the feature copy. Commits marked "dev only" (e.g. Stripe deposit payments) are NOT shipped — don't market them.

### Copy tone
- Direct, confident, business-owner-to-business-owner
- Not trades-specific in positioning -- works for any service business
- Speed claim: "under 30 seconds" (reflects real performance)
- No buzzwords, no fluff. Say what it does, show proof.
