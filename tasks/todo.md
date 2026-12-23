# Todo

Plans go here as checkable items before any work starts. Each phase in BUILD_PROMPT.md gets its own section. Add a review at the end of each phase: what was built, what was checked, what is left.

## Open questions for Joel

- [ ] Confirm group email: awssbgucc@gmail.com or awsbuildergroup.ucc@gmail.com
- [ ] Check the Box Leader's Library: brand kit hex values, logo files, Amazon Ember files and any web-use notes
- [ ] Ask the program team whether SBG sites may use "aws" in the domain
- [ ] Choose and buy a domain
- [ ] WhatsApp community link, LinkedIn, Instagram, X links
- [ ] Team photos, programmes and levels
- [ ] CANSSAG full name and logo, CITSA and AmaliTech Coding Club logos
- [ ] Exact dates, venues, Meetup links and attendance for past events
- [ ] Written approval from UCC to use the pixel crest (show them assets/pixel-art/ucc-crest-preview.png)
- [ ] Members count and departments count for the stats row
- [ ] Confirm every member benefit against the current program terms
- [ ] Event summaries and body text for all six seeded events (see C3)

## Phase 0: read and plan

- [x] Read CLAUDE.md, docs/, tasks/
- [x] Write the Phase 1 plan here
- [x] List contradictions, TODO(joel) items and disagreements
- [x] Check in with Joel (31 Oct 2026: all five decisions below approved as recommended)

Also checked: all three grids match their declared sizes, the Cape Coast cell is land with 5 land neighbours, `check:copy` passes on the starter files, and token contrast was calculated. No project code was written.

## Decisions needed before Phase 1

Only these block Phase 1. Everything else below can wait for its own phase.

- [x] **Next.js version.** I recommend pinning Next.js 15 (see W1), which departs from "current stable" in CLAUDE.md.
- [x] **Tokens.** May I add `--color-white`, `--color-danger` (#f87171) and `--color-logo-purple` (#a95df3)? Components may not use raw hex, but the docs need all three (C7).
- [x] **Contrast.** How do we fix the failing purple and faint text (C8)? I recommend using faint for non-text only, and a lighter purple for text once the brand kit hex values are confirmed. Until you decide, Phase 1 uses the tokens as written and the styleguide shows the failures.
- [x] **Map label.** May the label stay under the map until the two-column layout starts, instead of only under 480px (C10)? I recommend yes.
- [x] **Git.** This folder is not a git repository. May I run `git init` and add a `.gitignore`? I recommend yes, with commits only when you ask.

## Phase 1: scaffold and design system

### Scaffold

- [x] Run `git init` and add a `.gitignore` covering `.env*`, `.next`, `node_modules` and test output (if approved)
- [x] Generate the scaffold in a temporary folder and move it in, so README.md and the other starter files are not overwritten
- [x] Next.js App Router with `src/`, TypeScript `strict`, Tailwind v4, ESLint, pnpm
- [x] Add Vitest and Playwright with Chromium, and a test config for 375px and 1280px
- [x] Add package scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `test:e2e`, `check:copy`
- [x] Make `pnpm lint` run ESLint and then `check:copy`
- [x] Add `src/lib/copy-rules.ts` with types, re-exporting `scripts/copy-rules.mjs`

### Tokens and fonts

- [x] Add the DESIGN.md tokens to `src/styles/globals.css` under `@theme`, plus any approved additions
- [x] Define `--grad-brand`, and limit it to the second hero line
- [x] Load Geist Mono and Geist through `next/font/google`, exposed as `--font-mono-face` and `--font-sans-face`
- [x] Put the font classes on `<html>`, so the `@theme` font variables resolve at `:root`
- [x] Set the global focus ring (cyan, 2px, 2px offset) and base reduced-motion rules
- [x] Make the hero headline shrink below about 360px wide, so it cannot overflow (C11)

### Primitives (`src/components/ui/`)

- [x] Button: primary, secondary, text; 44px minimum height; link and button forms
- [x] Tag: the five event tags, with colours from the accent table
- [x] Card, Container, Section (alternating background), Eyebrow

### Pixel grids

- [x] Pure helpers in `src/lib/pixel/`: parse a grid, seeded hash for the 1 in 9 texture, row colour mix, land-only halo cells
- [x] Vitest tests: declared sizes match the JSON, the hash is stable and close to 1 in 9, halo cells are never sea, the marker is in the expected cell
- [x] `<PixelGrid />`: server-rendered inline SVG with `role="img"` and `aria-label`
- [x] Draw one path per row and opacity, rather than one node per cell. The map has 592 land cells and the crest has 1151, so this keeps the DOM small and makes the row-by-row fade simple
- [x] Set map row colours with CSS `color-mix` on the tokens, so no hex is duplicated in components
- [x] Set the gap in `viewBox` units. It is about 2px at desktop size and scales down on phones, as `ghana-preview-small.png` shows (C9)
- [x] `<PixelMap />`: gradient fill, 70% and 50% opacity, lime cell, land-only halo, pulse ring, leader line and label
- [x] Map motion in CSS only: north to south fade, one marker flash, then the pulse. Under reduced motion: no fade or pulse, and a static 5 by 5 ring at 70%
- [x] Reserve the map's aspect ratio, so nothing shifts on load
- [x] Render the crest and chip from their own JSON palettes, with no recolouring. The chip stays static
- [x] Add the crest's one-time fade on first view with the smallest possible client script, since it sits below the fold

### Styleguide and verification

- [x] `/styleguide`: every primitive and all three grids; returns 404 in production
- [x] Playwright smoke test: `/styleguide` loads in dev, and returns 404 on a production build
- [x] Compare the map side by side with `ghana-preview.png` and `ghana-preview-small.png`
- [x] Check reduced motion, keyboard focus and horizontal scroll at 320px, 375px, 768px and 1280px
- [x] Run `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm check:copy`
- [x] Capture screenshots at 375px and 1280px, write the review here, then stop for Joel

### Phase 1 review (31 Oct 2026)

Built: the Next.js 15.5.28 scaffold, tokens, Geist fonts, the six primitives, `<PixelGrid />`, `<PixelMap />`, the crest and chip renders, and `/styleguide`.

Checked:

- `pnpm typecheck`, `pnpm lint`, `pnpm test` (12 tests) and `pnpm check:copy` pass
- Playwright: the styleguide renders all three grids at 375px and 1280px, and returns 404 on a production build
- No horizontal scroll at 320px, 375px, 768px, 1024px and 1280px, and no console errors
- Pulse ring sampled over time: 3 by 3 to 5 by 5, fading out, repeating every 3s
- Reduced motion: no animations, static 5 by 5 ring at 70%
- The crest fade waits until it is scrolled into view
- Tab focus: cyan 2px ring with a 2px offset, and 44px button height
- Map compared by eye with `ghana-preview.png`

Changes from the plan or the docs:

- The two-column hero and the map's side label start at 1280px, the desktop size in DESIGN.md. At 1024px the 80px headline wrapped and the map was too small
- TypeScript stays on 5 and ESLint on 9, because `eslint-config-next` 15 requires ESLint 9 or lower. pnpm reports ESLint 9.39.5 as no longer supported, so this goes away only when we can move to Next.js 16
- `lucide-react` is pinned to 1.64.0, because pnpm's release age policy rejected 1.65.0 as too new. The `unrs-resolver` install script is denied
- Playwright uses ports 3210 and 3211, because 3100 is used by another local project

Left:

- `/` returns 404 until Phase 2, and there is no favicon yet
- The purple and faint contrast failures remain until the brand kit colours are confirmed
- Committed as 58ad68f

## Phase 2: public pages with static data

Decisions from Joel, 31 Oct 2026: events are added from the dashboard later, so none are seeded. Everything else follows the recommendations in this file.

- [x] Typed content in `src/lib/content/static.ts`, shaped like the models in docs/ADMIN.md, with tested selectors
- [x] Home, events list, event detail, team, partners, blog list, post detail, 404, nav, mobile menu and footer
- [x] Metadata, Open Graph image, sitemap, robots and a favicon
- [x] Copy updated in docs: hero name (C18), `Work with us` (C17), muted eyebrows (W6)
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm check:copy`
- [x] Screenshots of every page at 375px
- [ ] Lighthouse mobile 90+ on the default settings: not met on this laptop, see the review

### Phase 2 review (31 Oct 2026)

Checked:

- `pnpm typecheck`, `pnpm lint`, `pnpm test` (23 tests) and `pnpm check:copy` pass
- Playwright: 18 dev tests at 375px and 1280px, and 3 production tests pass
- No horizontal scroll or console errors on any page at 375px and 1280px
- Event and post layouts checked with sample records at `/styleguide/preview`, which returns 404 in production

Lighthouse on the home page, production build, this laptop (Ryzen 3 2200U):

| Setting | Performance | Accessibility | Best practices |
|---|---|---|---|
| Default, 4x CPU slowdown, 3 runs | 76 to 85 | 96 | 100 |
| 2x CPU slowdown, my estimate of a typical phone on this CPU, 5 runs | 90 to 94 | 96 | 100 |

For comparison, the near-empty `/blog` scores 85 to 90 on the default setting, so most of the gap comes from this CPU and the framework. The home page costs about 8 more points, from hydrating the map SVG and its animation. `will-change` and inlined CSS did not help, so both were reverted. Run PageSpeed Insights on the deployed site in Phase 7 for the real figure.

Accessibility is 96 because of the Bootcamp tag's purple contrast (C8).

Choices made to avoid inventing content:

- The bootcamp card leaves out the voucher sentence and has no schedule yet (C19)
- The nav and footer use text until the official logo file is in `public/brand/`
- The 404 page leaves out the pixel chip until the program contact confirms it (W7)
- The closing section drops its WhatsApp sentence until the link exists (C21)
- Partner tiles show names until logos arrive
- The blog shows only its headline and intro while it has no posts, and the Past tab appears once a past event exists
- `/scd` and the Community Day card stay off (C29). The "Live now" dot is dropped (C30)
- The favicon is a lime square on the background colour, our own mark and not the logo. Say if you want something else

Left:

- Committed as 3c38419

## Phase 3: database

Decisions from Joel, 31 Oct 2026: a 60-second refresh timer (W2), remove `Event.featured` (C4), seed the team inactive (C2).

- [x] Prisma 7.10.1 schema from docs/ADMIN.md, without `featured`
- [x] First migration, seed from `prisma/seed-data.ts`, and query functions that read published and active records only
- [x] Public pages static, with a 60-second refresh
- [x] Verified on a throwaway local Postgres
- [ ] Run the migration and seed on Neon: needs Joel's connection strings
- [ ] Confirm the refresh timer on Amplify Hosting: needs a deploy, in Phase 7

### Phase 3 review (31 Oct 2026)

Checked on a throwaway local Postgres, not on Neon:

- A fresh database migrates and seeds without errors, and seeding again changes nothing
- Seeded site: published partners show. CANSSAG, the inactive team and the gated content do not
- With test rows on a production build: a new published event, an activated team member and a settings change all appeared after the 60-second timer, with no rebuild
- A draft event that was sooner than the published one never appeared, and draft event and post pages returned 404
- After a rebuild, the sitemap listed the published event and no drafts. The test rows were then removed
- `pnpm typecheck`, `pnpm lint`, `pnpm test` (25 tests) and `pnpm check:copy` pass. Playwright: 18 dev and 3 production tests pass

Changes from the plan or the docs:

- Uses `@prisma/adapter-pg`, not the Neon adapter, because it works with both Neon and local Postgres. Neon's docs show the Neon adapter, so check this on the first connection
- Prisma's `latest` tag on npm is a version 8 release candidate, so Prisma is pinned to stable 7.10.1
- The install scripts for `@prisma/engines`, `prisma` and `esbuild` are denied, and migrate, generate and seed still work
- `pnpm build` and the Playwright tests now need `DATABASE_URL`. Amplify needs it at build time and at run time
- The first visitor after 60 seconds still gets the old page and triggers the refresh, so changes show after about a minute, on the next visit
- BUILD_PROMPT.md Phase 4 still mentions revalidating on save. That is not needed with the timer, apart from the admin's own screens

Left:

- Committed as b3468ec

## Phase 4: admin auth and content management

Decisions from Joel, 31 Oct 2026: Better Auth (W3), move buttons instead of drag (W8), and admin saves reject only dashes and emojis (C23).

- [x] Better Auth with Google, an `AdminUser` allowlist on sign-up and sign-in, and `requireRole()` in every page and action
- [x] Screens for overview, events, team, partners, posts, settings and users
- [x] Copy rules on save, publish rules, slugs, draft previews and `updatedBy`
- [x] Unit tests and the unauthenticated redirect test
- [ ] Real Google sign-in: needs Joel's OAuth client ID and secret
- [ ] Choose the real database and run the migrations on it

### Phase 4 review (31 Oct 2026)

Checked on a throwaway local Postgres, with signed sessions created directly in the database, because no Google credentials exist yet:

- Better Auth's real hooks: an outsider is rejected with no row created, a removed admin cannot start a session, and a listed admin can
- A valid session for an email not on the allowlist sees only "This account does not have access"
- Every flow in a browser: create, edit, publish, preview, reorder, activate, delete, settings, and adding and removing users
- A draft is 404 publicly, and its preview needs sign in. An edit reaches the public page
- An editor has no settings or users links and is sent away from those pages. A removed editor loses access at once
- The only admin cannot remove or demote themselves
- No horizontal page scroll at 375px. Tables scroll inside their own box

Not checked: the Google redirect itself, and the server actions called directly by an editor, which rely on the same `requireRole('ADMIN')` line as the pages.

Changes from the plan or the docs:

- Added `updatedBy` to `TeamMember` and `Partner`, because ADMIN.md says every write sets it and these two models had no field for it
- No `revalidatePath` on public pages, because the 60-second timer replaces it (W2)
- No SCD switch in settings (C29), no pixel chip on sign-in (W7), and no middleware, because Amplify does not support edge middleware
- Partners use a publish switch, not an active switch (C1)

Database decision for Joel: the AWS account is on a paid plan with no credits. RDS db.t4g.micro in eu-west-1 costs about $18.60 a month ($12.41 instance, $2.54 for 20 GB, about $3.65 public IPv4). Neon's free tier costs nothing. Recommendation: Neon.

Left:

- Committed as dc33361

## Phase 5: uploads

### Decisions needed before I start

Joel, 4 Nov 2026: all seven approved as recommended. Use the CLI for the AWS setup. The `default` profile's keys were invalid, so Joel chose the `Builder-challenges` profile (account 694069618970).

- [x] **D1. Credentials (W4).** No AWS keys in environment variables. Amplify rejects variable names that start with `AWS`, so the two in CLAUDE.md cannot be set there. On Amplify: an SSR Compute role with the one-bucket policy. Locally: an IAM user with the same policy, used through a named profile (`AWS_PROFILE=sbg-ucc`), which the SDK picks up by itself. CLAUDE.md and `.env.example` change to match.
- [x] **D2. No SVG in v1 (W4).** The browser uploads straight to S3, so the server never sees the bytes and cannot sanitise them without a second step that downloads and rewrites every SVG. `next/image` also refuses SVG unless `dangerouslyAllowSVG` is on. Logos become transparent PNG or WebP. ADMIN.md lines 147 and 149 change to match.
- [x] **D3. Partner logos: PNG or WebP only.** The partner tile turns logos into white shapes (`brightness-0 invert`), so a JPEG logo on a white background shows as a white box. Photos and covers take JPEG, PNG or WebP.
- [x] **D4. Uploads on the edit screen only.** Keys contain the record id (`team/<memberId>/...`), and a new record has no id until it is saved. The new form says "Save first, then add a photo." The alternative is to make the id when the new form opens, which leaves files behind when a form is abandoned.
- [x] **D5. Event gallery waits.** ADMIN.md lists gallery uploads, but DESIGN.md and CONTENT.md never say where the gallery shows. Proposal: this phase does team photos, partner logos, and event and post covers. The gallery comes back when it has a design, so we do not store photos that show nowhere.
- [x] **D6. The bucket.** eu-west-1 (af-south-1 is an opt-in region and costs more). Objects are public to read through a bucket policy, because `next/image` fetches them by URL. At our size it costs cents a month. Either I create the bucket, CORS rule, policies and IAM user with your `default` AWS CLI profile, or you create them by following DEPLOY.md. I need one or the other to meet the "done when" check.
- [x] **D7. Commit Phase 4 first**, as its own commit, so the two phases stay separate in the history.

### Plan

- [x] Add `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`
- [x] `src/lib/uploads/rules.ts`, pure and unit tested: allowed types for each kind, the 5 MB limit, the key builder `<folder>/<recordId>/<random>.<ext>`, and a check that a URL is in our bucket under the right record
- [x] `src/lib/uploads/s3.ts`: the S3 client, a presigned PUT that signs the content type and exact size so S3 refuses any other file, valid for 5 minutes, and a delete helper
- [x] The `/api/uploads` route (CLAUDE.md puts the presign under `api/`), which checks the signed-in admin, the record, type and size, and returns the upload URL and the public URL
- [x] On save, zod accepts only a URL from our bucket under that record. After a save replaces or removes an image, and after a record is deleted, the old file is deleted from S3
- [x] `ImageField` in `src/components/admin/`: file picker, preview, status text, remove button. It checks type and size first for a quick message; the server checks again
- [x] Add the field to the team, partner, event and post forms, their schemas and actions
- [x] `images.remotePatterns` in `next.config.ts`, built from `S3_PUBLIC_BASE_URL`
- [x] `.env.example`: `S3_BUCKET`, `S3_REGION`, `S3_PUBLIC_BASE_URL`, and a note on `AWS_PROFILE`
- [x] `docs/DEPLOY.md`: bucket settings, Block Public Access, the public read bucket policy, CORS for the site and `localhost:3000`, the IAM policy JSON (`s3:PutObject` and `s3:DeleteObject` on `arn:aws:s3:::<bucket>/*` only), the Amplify Compute role and the local profile
- [x] Update ADMIN.md and CLAUDE.md for D1 to D3
- [x] Tests: unit tests for the rules, and a Playwright check that a signed-out request for an upload URL is refused
- [x] Verify on the real bucket: upload a team photo and a partner logo, then see both on the public site at 375px and 1280px. Try a 6 MB file, a GIF, an SVG, and a PUT with a different size from the signed one, and confirm each is refused

Known gap: a file uploaded and then never saved stays in the bucket. A lifecycle rule cannot tell those apart from used files, so v1 accepts a few orphans.

### Phase 5 review (4 Nov 2026)

Created with the `Builder-challenges` profile, all tagged `project=sbg-ucc`: the bucket `sbg-ucc-uploads` in eu-west-1, its public read policy for the four folders, CORS for `localhost:3000`, the IAM policy `sbg-ucc-uploads` and the IAM user `sbg-ucc-uploads-dev`. The user's key is in the local `sbg-ucc` profile and was never printed. `.env` now has the S3 values and `AWS_PROFILE=sbg-ucc`.

Checked on a throwaway local Postgres, the real bucket and a dev server on port 3001 (port 3000 was taken by another dev server for this project, which I left running). CORS allowed 3001 during the test and is back to 3000 only:

- A team photo and a partner logo uploaded through the dashboard, saved, and showed on `/team` and `/partners` at 375px and 1280px, with alt text and no horizontal scroll
- Refused in the browser: GIF, SVG, a 6 MB file, a JPEG logo, an SVG logo
- Refused by the route: 6 MB, SVG logo, GIF photo, an unknown record, an unknown folder, a path in the record id, and a signed-out request (401, also a Playwright test)
- Refused by S3: a PUT with a different size, a different type, or no type
- Refused on save: a URL on another host, a URL under another record, and a nested path
- Replacing an image deletes the old file, removing it saves null and deletes the file, and deleting a member deletes its photo
- New forms show "Save first, then add an image."
- The bucket was empty after the test
- `pnpm typecheck`, `pnpm lint`, `pnpm test` (61 tests) and `pnpm check:copy` pass. Playwright: 34 dev tests pass

Not checked: `pnpm build` and the production Playwright tests, because `next build` would overwrite the `.next` folder that the running dev server on port 3000 uses. Run them once that server is stopped. Event and post cover uploads use the same field and checks as team and partners but were not clicked through.

Changes from the plan or the docs:

- The SDK leaves `content-type` out of a presigned PUT's signature unless it is named, so S3 accepted a GIF on a PNG URL in the first test. The presign now signs it, and S3 refuses a wrong type
- After the security review, sign-in now also needs a Google-verified email, in both Better Auth hooks and in `requireRole()`
- ADMIN.md, DESIGN.md (logo formats) and CLAUDE.md (environment variables) updated for D1 to D3. New: docs/DEPLOY.md
- The Amplify SSR Compute role is written up in DEPLOY.md but not created, because it needs the Amplify app (Phase 7)

Left:

- Phase 5 is not committed
- Joel's own check: upload a real team photo and a partner logo, and see both on the public site

## Product direction review (5 Nov 2026)

Research only. No application code, schema, dependencies or authoritative docs were changed. Read `docs/REFERENCE_AUDIT_GEU.md` first, then `docs/PRODUCT_REDESIGN_PROPOSAL.md`.

### Done

- [x] Read CLAUDE.md, BUILD_PROMPT.md, every file in docs/, tasks/lessons.md and tasks/todo.md
- [x] Inspected the repo: schema, tokens, home page, auth, routes, components
- [x] Ran the current site against Neon and looked at home, events, team, blog and admin at 1366px and 375px
- [x] Inspected 17 public GEU routes and the 4 portal routes reachable while signed out. No account created, nothing submitted
- [x] Wrote `docs/REFERENCE_AUDIT_GEU.md` and `docs/PRODUCT_REDESIGN_PROPOSAL.md`
- [x] Saved screenshots in `docs/research/geu/` and `docs/research/ucc-current/`

### Not done, and why

- [ ] Signed-in portal features: they need an account, and I will not create one. Joel's screenshots did not reach this environment
- [ ] True phone testing: the browser window would not resize, so phone width was checked in a 390px frame (GEU) and a 375px frame (ours)

### For Joel to decide (proposal section 14)

- [ ] Q1 Add the builder portal as a third surface, staged
- [ ] Q2 Sign-up open to any verified Google account, or a UCC student domain only
- [ ] Q3 Check-in method: venue code plus editor corrections, Meetup list, or both
- [ ] Q4 Public member profiles: allowed, opt-in only
- [ ] Q5 Sequence: deploy the current site first (possibly before Sat 14 Nov 2026), or the design revision first
- [ ] Q6 Typography role change, editorial home, participation grid
- [ ] Q7 Curated `/projects` page before member submissions
- [ ] Q8 Check-in count replaces hand-entered attendance where check-in was used
- [ ] Q9 One dark theme across all three surfaces in v1
- [ ] Q10 Named owners for member data requests and submission reviews
- [ ] Q11 Ask UCC about Data Protection Act registration and members under 18 before Phase 8
- [ ] Q12 Keep `docs/research/` out of git, or delete it after review
- [ ] Q13 Consented photos from the August to October sessions
- [ ] Q14 Share the portal screenshots as files if the audit should cover signed-in features

### After approval, before any code

- [ ] Update CLAUDE.md, DESIGN.md, CONTENT.md, ADMIN.md and BUILD_PROMPT.md as listed in proposal section 13, one file at a time, each shown to Joel
- [ ] Write the plan for the first approved phase here as checkable items, then stop for Joel

## Full platform build (5 Nov 2026)

Joel, 5 Nov 2026: build the complete platform now (public site, builder portal, admin, redesign), working through milestones without stopping. No commit, push, deploy or paid resources without approval. Phase 5 work stays as it is.

Development and tests run on a throwaway local Postgres (PGlite on port 5433, data in the session scratchpad). Both `.env` and `.env.local` point at the Neon `main` branch, which holds real data, so no fixture ever goes there. The new migration is not applied to Neon.

- [x] M1 Foundations: schema and migration, platform services (ledger, awards, achievements, levels, streaks, check-in, rate limits, audit, notifications), member auth beside the unchanged admin allowlist, unit tests
- [x] M2 Design system: typography roles, form primitives, empty states, badges, progress, portal shell with sidebar and mobile bar
- [x] M3 Builder portal: sign-in, onboarding, dashboard, sessions and check-in, challenges and submissions, projects, progress, rewards and customisation, profile and privacy, community, notifications
- [x] M4 Admin: members, attendance and QR, resources and photos, challenges and reviews, projects, achievements, award rules, rewards and redemptions, announcements, reports, audit log, privacy requests
- [x] M5 Public site: editorial home, events with recaps, galleries and resources, projects, programmes, member profiles, contact, privacy, code of conduct, Community Day
- [x] M6 Verification on the local database and a production build (5 Nov 2026, see the final verification below and docs/FINAL_VERIFICATION.md). Live integrations are still open

### Platform build review (5 Nov 2026)

Passed:

- `pnpm typecheck`, `pnpm lint` (ESLint and check:copy, 0 warnings), `pnpm test` (195 unit tests, including `src/lib/admin/guards.test.ts`, which fails if any admin or portal action skips its guard)
- `pnpm test:int` on the local database: 9 engine tests (concurrent check-ins pay once, two redemptions at once cannot spend the same credits, refunds, stock and per-member limits, achievements once, review approval once, score limits, editor add and remove with audit)
- Every portal route 200 with a member session; signed out, the portal redirects to /sign-in
- Every admin route 200 with an admin session; a member session is redirected to /admin/sign-in?error=NO_ACCESS on all 24 admin routes
- Check-in in the browser: wrong code refused, right code gave +50 XP, +10 credits and the First session achievement
- Headless screenshots of 20 pages at 375, 768, 1280 and 1440: no horizontal scroll, after fixing /builder/progress at 375
- Cape Coast marker above the fold at 1366 by 577 and at 375 by 812

Not done:

- [x] (done 5 Nov 2026, final verification) Playwright dev suite: the run was stopped when the machine ran low on memory. Workers exited (0xC0000142) and the first tests timed out while routes compiled. 3 passed before it stopped; the end-to-end flow tests (onboarding, check-in, review, redemption, privacy, event creation, phone navigation) never ran. Timeout raised to 120s and one worker. Rerun with the local database up
- [x] (done 5 Nov 2026, final verification) Production build and the production checks
- [ ] A hydration attribute warning appeared on some pages during the first cold compile in dev and did not reproduce on a warm server. Check on the production build
- [ ] Real Google sign-in for a member: needs the OAuth consent screen published
- [ ] Member project image uploads: code done, not exercised against S3; the bucket policy needs `projects/*` (docs/DEPLOY.md)
- [ ] Migration and seed on Neon: not applied (docs/DEPLOY.md)

For Joel:

- [ ] Review the XP and credit values in `prisma/seed-data.ts`, the privacy notice and the code of conduct (both TODO(joel))
- [ ] Decide whether member sign-up is open to any Google account or limited to a domain (Site settings)
- [ ] Data Protection Act check before the portal opens
- [ ] New dependency: `qrcode` 1.5.4 (and `@types/qrcode`), for the venue QR code

### Final verification (5 Nov 2026)

Full report: `docs/FINAL_VERIFICATION.md`. Screenshots: `review/screenshots/` (git-ignored).

Done:

- [x] Typecheck, lint and check:copy, 195 unit tests, 9 database tests: all pass
- [x] Production build passes (55 static pages)
- [x] Playwright on the production build: 62 passed, 0 failed, 14 skipped by design (one-viewport tests). Production checks 4 of 4. Dev-only styleguide tests 4 of 4 on next dev
- [x] New end-to-end tests in `e2e/dev/boundaries.spec.ts` (rejection, own records only, check-in limit, suspension, refund, export and deletion) and the admin phone menu
- [x] Screenshots of 28 pages at 375, 768, 1280 and 1440, with console, overflow, heading and label checks: clean
- [x] Fixed: project images left in S3 after account deletion; refund without confirmation; admin nav on phones; no current page in admin nav; sign-in button below the fold on phones; focus ring on the onboarding heading; no h1 on public profiles; privacy notice wording on what deletion keeps
- [x] Local database: PGlite needs `--max-connections=100` for `next build`, and stops on a dropped client connection (docs/DEPLOY.md updated)

Not done:

- [ ] Real Google sign-in for a member and an admin (consent screen, redirect URIs)
- [ ] Real S3 project upload (bucket policy `projects/*` read, CORS production origin)
- [ ] Neon backup branch, migration and seed
- [ ] Amplify deploy
- [ ] Hydration attribute warning: seen once on a fresh `next dev` (profile, event edit), not reproduced in three more tries or on the production build. Capture the full console message if it appears again
- [ ] Lighthouse, screen reader and real phone testing
- [ ] Browser tests for project review, referrals, announcements, reports, privacy request handling and the editor role

For Joel (also in the report, section 12):

- [ ] Sign-up domain, draft project images public by URL, reviewer emails in exports, editors deleting events
- [ ] Data Protection Act review, retention period, members under 18, code of conduct review
- [ ] XP, credit and reward values

## Contradictions in the docs

Each item ends with what I propose. Items marked "blocks Phase N" need an answer before that phase.

### Data and content

- **C1. Partner `active` does not exist.** ADMIN.md scope and screens give partners a deactivate action and an active switch, and CONTENT.md counts "active partners". The model only has `status`. Proposal: treat active as PUBLISHED and use a publish switch on that screen. Blocks Phase 3.
- **C2. Team members cannot be drafts.** CONTENT.md seeds every record as Draft unless marked Published, but `TeamMember` has no status and `active` defaults to true, so unreviewed team records would go live. Proposal: seed them with `active` false, and you switch them on after review. Blocks Phase 3.
- **C3. Seeded events cannot satisfy the model.** `startsAt`, `endsAt`, `summary` and `body` are required. Three events have no exact date, four have no end time, and none has a summary or body. The rules forbid inventing them. Proposal: make these four fields optional in the database and required only for publishing. This is a data model change, so it needs your approval. Blocks Phase 2 and Phase 3.
- **C4. `featured` is unused.** The model has `Event.featured`, but CONTENT.md picks the soonest upcoming event. Proposal: remove the field. Blocks Phase 3.
- **C5. "Open role" cards have no data.** DESIGN.md wants them, but `TeamMember.name` is required and no open roles are listed. Proposal: leave them out of v1. Blocks Phase 2.
- **C6. Initials or no placeholder avatars.** DESIGN.md bans placeholder avatars, and CONTENT.md shows initials until a photo is uploaded. Proposal: follow CONTENT.md, because initials do not pretend to be a person. Blocks Phase 2.

### Design

- **C7. Raw hex is banned, but the docs require it.** The destructive red, the chip's `#a95df3` (not the same as `--color-purple`, `#b460ef`), and the white used by primary buttons have no tokens. Proposal: add the three tokens listed above. Crest colours stay in its JSON. Blocks Phase 1.
- **C8. Tokens fail the 4.5:1 rule in DESIGN.md.** `--color-text-faint` fails on every surface (3.68 on bg, 3.48 on bg-alt, 3.32 on card, 2.98 on card-raised). `--color-purple` passes only on bg (4.73) and fails on bg-alt (4.47), card (4.27) and card-raised (3.84). That covers the Group Leader label and the Bootcamp tag. Blocks Phase 1.
- **C9. A fixed 2px gap cannot scale with the container.** DESIGN.md asks for a 2px gap, a cell size set by container width, and server-rendered SVG with no client JS. The server does not know the width. Proposal: use a proportional gap, which matches the previews. Blocks Phase 1.
- **C10. The map label does not fit just above 480px.** At 480px the map is 80% of 432px, which leaves at most 86px beside it. The coordinate line needs about 120px. At 768px, an 80% wide map would also be about 840px tall. Proposal: keep the label under the map until two columns start, and cap the map's width. Blocks Phase 1.
- **C11. The 44px hero overflows at 320px.** "Cape Coast." is about 281px wide in Geist Mono, with 272px available, which breaks the no horizontal scroll rule. Proposal: shrink the type below 360px only.
- **C12. What accents are for.** "Color means something" and "never decorate" conflict with lime on every eyebrow and the accent markers on the About points. Lime also already marks the live state, the Cape Coast pixel, events roles and the Networking tag. Proposal: see W6. Blocks Phase 2.
- **C13. One idea per section, or more.** The principle says one paragraph and one action, while the hero has three actions and About has two paragraphs and three points. Proposal: CONTENT.md wins, and the principle is a guide.
- **C14. Chip placement.** CLAUDE.md says each grid appears in one place only, while DESIGN.md and COMPLIANCE.md give the chip two pages. The dev-only styleguide adds a third, and shows the crest with its gate off. Proposal: the specific docs win, and the styleguide is exempt because it returns 404 in production.
- **C15. Ember is not one monospace face.** The docs ask for a monospace display face, but option 1 names Ember Display and Ember Mono without saying which fills `--font-mono-face` or what the body uses. Proposal: stay on Geist (see W5).
- **C16. Coordinates round inconsistently.** The JSON has lat 5.1053 and lon -1.2466. The label's `5.10 N  1.25 W` truncates one and rounds the other. Proposal: keep the label as written, since it is the approved copy and also matches the preview. Say if you prefer 5.11.

### Copy against the rules

- **C17. A question as a heading.** CLAUDE.md bans rhetorical question headings, and CONTENT.md has `Want to work with us?`. Proposal: `Work with us`, if you agree. Blocks Phase 2.
- **C18. Name variant in the hero.** COMPLIANCE rule 7 bans other name variants, and rule 6 bans implying the university runs the group. The hero says `UCC's AWS Student Builder Group`. Proposal: `We are the AWS Student Builder Group at University of Cape Coast.` Blocks Phase 2.
- **C19. Bootcamp card against rule 21.** Public bootcamp copy should state the schedule and goal only. The card adds voucher terms and gives no schedule. Proposal: you check the voucher line against the program terms, and supply the schedule to add. Blocks Phase 2.
- **C20. Community Day short name.** Rule 8 requires the full name at first mention, but the home card uses only the short form. Proposal: use the full name on the card. It stays hidden until the page is on.
- **C21. WhatsApp copy with no link.** The closing paragraph mentions the WhatsApp community, but the button disappears while the link is a TODO. Proposal: send me the link before launch, or I add a Meetup-only version of that line. Blocks launch.
- **C22. Number ranges.** CLAUDE.md allows a hyphen for number ranges, and in the same sentence says to write them with "to". Proposal: always use "to".

### Code and scope

- **C23. Admin copy rule scope.** ADMIN.md rejects dashes and emojis with one specific message, but `isCleanCopy` also fails on banned phrases. A post containing a banned word would be told to remove a dash that is not there. Proposal: add a check for characters and emojis only, and use it for admin saves. Blocks Phase 4.
- **C24. Helper name.** CLAUDE.md says `requireAdmin()`, while ADMIN.md and BUILD_PROMPT.md say `requireRole()`. Proposal: `requireRole()`.
- **C25. Where presigning lives.** CLAUDE.md puts it under `api/`, while ADMIN.md uses a server action. Proposal: server action.
- **C26. SVG sanitising cannot happen with a direct upload.** ADMIN.md sanitises SVGs before saving, but also says the server never handles file bytes. A presigned PUT also does not enforce the 5 MB limit by itself. Proposal: see W4. Blocks Phase 5.
- **C27. Logo normalising.** DESIGN.md says partner uploads are normalised to SVG or transparent PNG. ADMIN.md describes no such step, and allows JPEG and WebP. Proposal: restrict the logo field to SVG and PNG, with no conversion. Blocks Phase 5.
- **C28. Pixel logo lockup.** The "Later" list in BUILD_PROMPT.md suggests a pixel version of the group logo lockup, which COMPLIANCE rules 1 and 4 forbid. It also puts a landmark in About, where the crest sits. Proposal: remove the lockup idea.
- **C29. `/scd` in v1.** CLAUDE.md lists the route and ADMIN.md has the switch, but its content models are a later phase, and Phase 2 omits the page. Switching it on would show an empty page. Proposal: no route or switch in v1; keep the field for later.
- **C30. Unspecified features.** The announcement bar is in the schema with no design or copy, and the "Live now" dot has no data or location. Proposal: build the bar in Phase 2 to the existing tokens, and drop the dot.
- **C31. Phase count.** README.md says seven phases, and BUILD_PROMPT.md has eight, counting Phase 0. Proposal: correct the README.

## TODO(joel) by file

Line numbers are from the files as they stand today.

### docs/DESIGN.md

- Line 48: confirm the accent hex values against the Box brand kit
- Line 92: check Box for licence or usage notes on embedding Amazon Ember on the web

### docs/COMPLIANCE.md

- Line 24: ask UCC in writing for approval of the pixel crest, and show them the preview
- Line 48: ask the program team about "aws" in the domain before buying anything

### docs/CONTENT.md

- Line 13: confirm the group email
- Line 15: WhatsApp community link
- Line 17: LinkedIn link
- Line 18: Instagram link
- Line 19: X link
- Line 45: members on Meetup
- Line 47: departments represented
- Line 104: confirm every benefit against the program terms
- Line 167: team photos, programmes and levels
- Line 186: CANSSAG full name and logo
- Line 190: verify every event title, date and venue; attendance must come from the records
- Line 194: exact date of the group launch session
- Line 195: exact date of the certifications talk
- Line 196: exact date and venue of the first in-person build session
- Line 201: Meetup URL for every event

Not marked, but also missing: a start time for the Freshers Onboarding event on line 197.

### Other files

CLAUDE.md:92, BUILD_PROMPT.md:14, 45 and 59, CONTENT.md:3 and lessons.md:21 mention TODO(joel) only as a rule. They are not open items. Nothing is marked in README.md, scripts/ or assets/.

## Decisions I think are wrong

### W1. "Next.js current stable" on Amplify Hosting. Blocks Phase 1.

Current stable appears to be 16.x. The latest result I found was 16.2.10 from July, so I will confirm with the registry at scaffold time. AWS documents Amplify compute for Next.js 12 through 15. Proposal: pin the latest 15.x, which still received patches as of July, and move to 16 when AWS documents support. The alternative is to change host, which conflicts with the reason for choosing Amplify.

### W2. `revalidatePath` on Amplify Hosting. Decide before Phase 3.

ADMIN.md relies on it to show changes within seconds, but the AWS page lists on-demand ISR as unsupported, along with streaming and edge middleware. Proposal: use time-based ISR for public pages, at 60 seconds, which is on the supported list. Deploy a small test to Amplify before Phase 3 to confirm how it behaves.

Time-based ISR also fixes a separate flaw. With only on-save revalidation, a finished event stays in "Next event" and "Upcoming", and "Events run" stays low, until someone happens to save something.

### W3. Auth.js v5. Decide before Phase 4.

It is still in beta on npm after about four years. The Better Auth team took it over in September 2025, it is in security-patch mode, and they point new projects to Better Auth. A July 2026 advisory included a critical authentication bypass that affected only the v5 beta. That risk matters on a site whose only login guards the admin dashboard. Proposal: use Better Auth with Google and the same allowlist. It stores its data in the database, so it adds tables, and it needs your approval as a stack change. Check the role in the database on each action, so removing an admin takes effect immediately.

### W4. Long-lived AWS keys and direct SVG uploads. Decide before Phase 5.

Amplify does not allow environment variable names with an `AWS` prefix, so `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in CLAUDE.md cannot be set there. Proposal: use an Amplify SSR Compute role with the same one-bucket permissions, so there are no stored keys, and use the normal key only in local development under a different profile.

For uploads, use a presigned POST with a size limit for raster images. SVGs carry a stored script risk and `next/image` blocks them by default, so I would drop SVG uploads in v1 and accept transparent PNG for logos.

### W5. Amazon Ember as the first font choice. Decide before Phase 6.

COMPLIANCE rule 10 cites the trademark guidelines against imitating AWS fonts, even though the Playbook names Ember. Ember is also not a monospace family for body and display together, and it depends on a licence we have not seen. Proposal: make Geist the final choice, unless the Box notes clearly allow web use and you prefer Ember.

The same rule is why the brand kit check matters for colours. DESIGN.md took its accents from other groups' sites and names AWS Builder Center as a reference.

### W6. Lime on every eyebrow. Decide before Phase 2.

It weakens the one thing lime should do: draw the eye to Cape Coast. Proposal: use `--color-text-muted` for eyebrows and neutral markers on the About points. Keep lime for the marker, the live state and its table roles.

### W7. The pixel chip as a logo trace. Decide before Phase 2.

The Playbook says logos must not be recoloured or stretched, and the exception in COMPLIANCE rule 4 is ours, not the program's. The chip's source note also shows it is a redraw of the logo. Proposal: ask the program contact when you ask about the domain. If the answer is no or unclear, use the official logo file on those two pages. Your call, since COMPLIANCE.md needs your sign-off.

### W8. Drag to reorder. Decide before Phase 4.

It needs a new library or fragile native dragging, and it works poorly by keyboard and on phones. DESIGN.md requires keyboard access. Proposal: move up and move down buttons.

### W9. No content on the public site at launch. Decide before Phase 2.

Every event is a Draft and publishing needs a Meetup URL, so events, the next event card and "Events run" are all empty until the links are in. The blog has no seed posts or empty state text. The From Code to Cloud session is on Sat 14 Nov 2026, two weeks from today, so it is the first one to publish. Proposal: send me its Meetup link first. Hide "Events run" at zero, and give me one line of empty state copy for the blog.

### For later phases: not wrong, but the docs are out of date

- Phase 3: Prisma 7 moved connection URLs to `prisma.config.ts`, removed `directUrl` and requires a driver adapter. I will follow the current Prisma and Neon docs for the `DATABASE_URL` and `DIRECT_URL` split.
- Phase 7: AWS advises against keeping secrets in Amplify environment variables, so DEPLOY.md needs a proper home for the database, auth and OAuth secrets.

## Sources checked on 31 Oct 2026

- Amplify support for Next.js: https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html
- Amplify environment variables: https://docs.aws.amazon.com/amplify/latest/userguide/environment-variables.html
- Amplify SSR Compute role: https://docs.aws.amazon.com/amplify/latest/userguide/amplify-SSR-compute-role.html
- Auth.js joining Better Auth: https://github.com/nextauthjs/next-auth/discussions/13252
- Auth.js v5 beta status: https://github.com/nextauthjs/next-auth/discussions/13382
- July 2026 security update: https://better-auth.com/blog/security-update-july-2026
- Prisma config reference: https://www.prisma.io/docs/orm/reference/prisma-config-reference
- Next.js versions: https://versionlog.com/nextjs/


## Public redesign, 10 Nov 2026

Authorised by Joel's complete redesign request. Preserve existing uncommitted work, application models, auth and production data. No commit, push or deployment.

- [x] Read project guidance and inspect current implementation in Chromium
- [x] Inventory five flyers, 24 photographs and 341 archive entries
- [x] Reconcile announcements and current indexed Meetup listings
- [x] Document provenance, publication gaps and visual direction
- [x] Implement photographic local preview and approved-media fallback
- [x] Prepare create-only local content import and admin publishing handoff
- [x] Redesign homepage, event listing and detail pages
- [x] Redesign remaining public pages and navigation
- [x] Verify four viewport widths, portal and admin regressions
- [x] Run TypeScript, lint, copy rules, unit, database, browser and build checks
- [x] Capture final full-page screenshots and record remaining release gates

Review: publication permission for every supplied bootcamp photograph was confirmed in chat. Four optimised derivatives are used, with no event/date attribution inferred. All original image hashes are unchanged. Final checks: 197 unit tests, 9 local database tests, 72 selected browser tests passed with 14 intentional viewport skips; TypeScript, ESLint, copy checks and production build passed. Two historical-title copy warnings remain. Sixteen public pages and nine authenticated routes were captured at four widths. The mobile focus-wrap defect found during testing is fixed.

No production writes, commit, push or deployment. Career artwork remains local-only; other flyers and official archive assets are withheld for the reasons in docs/ASSET_CONTENT_INVENTORY.md. The 14 Nov flyer conflicts with indexed Meetup time/room details; exact room requires organiser reconfirmation. Content import and publication instructions, evidence and integration limits are recorded in docs/PUBLIC_REDESIGN.md. Community Day remains disabled.

## Creative redesign, 11 Nov 2026

Authorised by Joel's complete creative redesign request (work through without stopping for a proposal). No commit, push, deploy or production write. Reference date for upcoming and past: 11 Nov 2026.

Findings before work:

- Events page empty: `prisma/seed.ts` creates no events, the review import only writes to a loopback database, and the dev server on :3000 reads `.env`, which points at Neon. Neon therefore has no published events unless someone added them in the admin. A read-only Neon query was blocked by the permission system and was not retried.
- Official kit: wordmark (Ember Mono outlines on Grey 850 #161D26), chip programme icon, 11 pixel icons, virtual backgrounds and a slide template. They show one system: hairline grid, filled cells stepping upward, chip beside wordmark. Palette from SVG fills: Grey 850 #161D26, Purple #AD5CFF, Mint #00E582, Blue #42B4FF, Magenta #FF57E9, Amber #FF9900, White.
- Photos: the 31 Oct files show a Kahoot titled "AWS Cloud Computing & Security Basics" and prize handovers, matching the Week 3 bootcamp recap.

Plan:

- [x] docs/research/COMMUNITY_SOURCE_ARCHIVE.md: verbatim source text, URLs, attribution
- [x] docs/research/COMMUNITY_CONTENT_INVENTORY.md: structured facts with source and state
- [x] docs/research/ASSET_INVENTORY.md: brand kit, flyers, photos, usage and conflicts, contact sheets
- [x] docs/research/DESIGN_REFERENCES.md and CREATIVE_DIRECTIONS.md: three directions, choice and reasons
- [x] Optimised, metadata-free derivatives: flyers in public/media/events, photos in public/media/community, brand in public/brand
- [x] Content pipeline: review states in content/community-history.json, import with explicit local preview publishing, documented production path (drafts only, run by Joel)
- [x] Tokens: official SBG palette added; shared Logo uses the official wordmark and chip
- [x] Motion: CSS and one small IntersectionObserver helper, no new library; reduced motion respected
- [x] Homepage rebuilt; events list and detail; projects list, detail, empty state; about; team; partners; blog; contact; nav, footer, mobile menu
- [x] Builder portal and admin sign-in branding aligned
- [x] Update public e2e tests; typecheck, lint, check:copy, unit, build, Playwright with one worker
- [x] Screenshots at 375, 768, 1280, 1440; visual review doc; report

Review, 11 Nov 2026: full report in `docs/research/REDESIGN_REVIEW.md`.

- Verified: typecheck, lint and copy (0 errors), 206 unit tests, production build, 76 browser tests on the production build (0 failed, 14 skipped by design), 4 production checks, 4 dev-only styleguide tests, axe 0 violations on 18 routes at 375 and 1440, visual sweep at 375, 768, 1280 and 1440, throttled phone measurements.
- Not done: Lighthouse, real phones, screen reader, Safari and Firefox; nothing written to Neon; nothing committed.
- Open for Joel: the 11 items under "Waiting on Joel" in the review, and running the drafts-only Neon import (`docs/research/CONTENT_PIPELINE.md`).
- Note: a build or dev run with `NEXT_DIST_DIR` makes Next rewrite `tsconfig.json`; restore it with `git show HEAD:tsconfig.json > tsconfig.json`.

Follow-up, 11 Nov 2026 (Joel's decisions): From Code to Cloud set to 9:30 AM to 1:00 PM, Computer Lab, New Science Annex; bootcamp shown as a 12-week programme with voucher terms and its flyer, kickoff event record removed; Freshers and Zero to Cloud flyers published; wordmark trim approved; decisions noted in COMPLIANCE.md rules 1, 2 and 21. Admin team test added and passing. Fixed: initials tiles lost their role colour. Rechecked: 206 unit tests, typecheck, lint, production build, 77 browser tests passed (15 skipped by design), axe 0 violations. Joel to update the From Code to Cloud Meetup listing and run the drafts-only Neon import.

## Motion and interaction, 13 Nov 2026

Authorised by Joel's motion brief (work through without stopping for routine creative decisions). No commit, push, deploy, Neon write or AWS change. Preserve the 11 Nov redesign.

- [x] Record Updata One, Heapcon (home, 2026, 2025, 2024, 2023, 2022) and GEU in Chromium: desktop, phone, reduced motion
- [x] docs/research/MOTION_REFERENCE_AUDIT.md: observed versus inferred, pattern table, fit for UCC
- [x] Baseline: production build sizes and throttled phone vitals before any change
- [x] Three hero concepts tried in the hero slot (dev-only route), recorded, one chosen
- [x] docs/MOTION_SYSTEM.md: identity, timing tokens, signatures, per-effect spec, reduced motion, budgets
- [x] Hero: pixel to picture reveal, pointer build field, cursor block
- [x] Scroll: staircase climb, section entrances by kind, scroll-linked photo reel
- [x] Technology board with traces to real sessions and stories, phone and keyboard usable
- [x] Events: animated tab and filter changes, flyer hover preview, list to detail transition, gallery viewer
- [x] Special event editions: theme config and components, Community Day page on it, still gated
- [x] Navigation: route transitions, sliding nav marker, mobile menu, portal hand-off feedback
- [x] Projects: filter transitions, card interaction, empty state
- [x] Portal: check-in success after server confirmation, progress and achievement reveals
- [x] Verify: typecheck, lint, copy, unit, browser (one worker), build; 375, 768, 1280, 1440; reduced motion; recordings; vitals after

Review, 13 Nov 2026: full report in `docs/research/MOTION_REVIEW.md`; system in `docs/MOTION_SYSTEM.md`.

- Verified on the final production build: typecheck; lint and copy (0 errors, 6 known title warnings); 214 unit tests; browser suite 92 passed, 16 skipped by design, 2 dev-only failures that pass on next dev (4 dev-only tests passed); axe 0 violations on 9 pages at 375 and 1440, plus viewer and board states; captures at 375, 768, 1280 and 1440 with no errors; 12 recordings with no page or hydration errors; throttled phone vitals against a baseline rebuilt from the last commit (LCP 1.1 to 1.7 s, CLS at most 0.0015, tap INP proxy 96 to 176 ms).
- Cost: home first load JS 114 to 120 kB, motion.css 4.7 kB gzipped, no new dependencies; home main-thread time on a slow phone roughly doubles (about 400 to about 750 ms).
- Not done: real phones, Safari and Firefox, Lighthouse, field INP; Community Day checked only with labelled samples on /styleguide/motion; no approved projects to exercise project cards.
- Follow-up: the old .explorer-tab rules in public.css are now unused and can be deleted in a later tidy-up.
- Nothing committed, pushed, deployed or written to Neon or AWS.

Final review, 13 Nov 2026 (Joel's pre-commit pass): flyer preview and filter view transitions removed after recordings showed overlap; hero tap limited to the open grid; transition timer fixed; dev-only tests moved to e2e/dev-only; production config now runs e2e/prod plus the shared flows; event caching confirmed as the agreed 60-second timer (W2), with a new unpublish-and-delete regression test passing on the production build; research stills kept local. Dev config could not finish its admin, boundary and journey groups under next dev on this laptop's memory; those flows passed on the production build. Details in docs/research/MOTION_REVIEW.md. Nothing committed.

## Editorial review, 15 Nov 2026

Authorised by Joel's editorial brief (audit and implement, no stopping for a proposal). Copy only: no layout, motion, schema or auth changes. No commit, push, deploy or Neon write.

Findings before work:

- Internal rules leak into public copy in at least ten places: RSVP versus attendance, photo permission, project review and consent, "from our Meetup listings", "every approved photo", "told from the group's recap", team profile approval, blog review, attendance "taken on the day"
- From Code to Cloud (Sat 14 Nov 2026) still reads as upcoming in its body, and the AI board area still says "On the calendar"
- No recap text or photographs from From Code to Cloud exist in the repo, IMG/, Event-banners/ or the media manifest; the page can only describe the published plan
- Bootcamp weeks have no Meetup listings, so they cannot be event records (COMPLIANCE rule 17, Joel 11 Nov 2026); they stay in the programme band, which gains the dated weeks we have evidence for
- The import script only creates, so improved copy never reaches a database that already holds the old records

Plan:

- [x] Audit every public string: home, about, events, event detail, projects, team, partners, blog, contact, footer, nav, 404, sign-in, metadata
- [x] Rewrite or remove copy in components and page files; keep legal lines (footer compliance line, AWS Event Terms, privacy, achievements disclaimer)
- [x] Rewrite event and post records in content/community-history.json from the sources; From Code to Cloud in the past tense, plan only, no outcomes
- [x] Discipline board: AI status after 14 Nov, wording of each area
- [x] Import script: `--refresh` updates the text of records the import still owns (updatedBy "content import"), never status, never admin-edited records
- [x] Apply to the local database and check the pages at 375 and 1280
- [x] docs/EDITORIAL_REVIEW.md, docs/CONTENT_VOICE_GUIDE.md, CONTENT.md pointer, lessons.md
- [x] typecheck, lint, check:copy, unit tests (one worker)
- [ ] Public browser tests: stopped by the system on low memory, see the review

Review, 15 Nov 2026: full write-up in `docs/EDITORIAL_REVIEW.md`; guide in `docs/CONTENT_VOICE_GUIDE.md`.

- Verified: typecheck; lint and check:copy (0 errors, 11 warnings, all the launch event's real title); 215 unit tests, including a new one that keeps review and consent wording out of event and post text; `--refresh` on a local database (dry run, apply, second run changes nothing, an admin-edited record is left alone); 13 public routes read and checked for horizontal overflow in a 375 px frame, event pages at 1280.
- Not verified: the public Playwright run (site, redesign, motion) against the local server. 20 passed, 10 failed on timeouts and one 500 on an unchanged page as memory ran out, 33 never ran, then the system stopped the server, database and run. None of the failures was a copy assertion. Rerun with nothing else on the machine: `pnpm test:e2e`.
- Joel's dev server on :3000 (reads `.env`, so Neon) was left running and untouched. Nothing written to Neon, nothing committed.

## From Code to Cloud photographs, 16 Nov 2026

Authorised by Joel's brief: finish the event page and use the approved photos on the home page. No commit, push, deploy or Neon write.

- [x] Extract `IMG/aws_FCC-5.zip` to `IMG/fcc-originals/` without overwriting; 77 files, 75 unique
- [x] Contact sheets from reduced decodes; select 21 (cover, 20-photo gallery, home picks); record the selection and the venue discrepancy in `docs/ASSET_CONTENT_INVENTORY.md`
- [x] Web copies through `scripts/prepare-media.py event-photos`: WebP, sRGB, no metadata; pixel previews for the hero
- [x] Event record: past-tense recap from the photos only, photo list, notes; source S17
- [x] Event page: cover photo after the event, flyer in the side column, gallery that keeps upright photos whole, per-photo alt text in the viewer
- [x] Home: hero photos, build day section with three photos
- [x] Import: create and `--refresh` event photos; local test of create, rerun, refresh and an admin-edited record
- [x] Tests: photo files, sizes, metadata, event ownership, gallery limit; e2e hero selectors moved to the new photo
- [x] typecheck, lint, check:copy, unit tests; Playwright one worker, one spec at a time
- [x] Look at the event page and home at 1280 and 375

Review, 16 Nov 2026:

- Verified: typecheck; lint and check:copy (0 errors, 11 warnings, the launch title); 217 unit tests; import on a disposable local database (create, rerun changes nothing, refresh adds photos, an admin-edited record is skipped); event page, home, events and the launch page checked in a browser at 1280 and in a 375 px frame (no horizontal page scroll); photo viewer opens, steps and closes.
- Playwright against a local review server, one worker: site, motion, redesign, boundaries, admin and styleguide pass on desktop and mobile; three mobile and desktop tests that failed once passed on a single rerun. Not passing: three desktop admin journeys (create event, add team member, review submission). The server returns the 303 redirect, but on this laptop in 5.2 to 6.5 s, past the test's 5 s wait. Unrelated to this change; rerun on a quieter machine.
- Fixed on the way: mask reveals that start below the fold never showed in Chrome (clip moved to the children).
- The review server hit its own 1.5 GB heap cap once during the admin journeys; restarted once at 2 GB. Server and database stopped afterwards; `.next-fcc`, the temporary Playwright config and test results removed; tsconfig restored. Joel's :3000 server untouched. Nothing written to Neon, nothing committed.

Follow-up, 16 Nov 2026 (Joel's facts: 76 check-ins, the run sheet, closed at 2:00 PM after getting into the lab at 10:00 AM, the Patron did not come):

- [x] Event record: 10:00 AM to 2:00 PM, attendance 76, "What we did" from the run sheet without the Patron's slot or the listing's AI demonstration; source S18
- [x] Import `--refresh` now also carries times and attendance on records the import still owns (never status or links); tested locally: dry run, apply, rerun changes nothing
- [x] Technology board: compute and security covered by Lab 2 and the bucket policy exercise; AI no longer points at From Code to Cloud; motion test now checks the Data tab, which is still open
- [x] Checked: typecheck, lint and check:copy (0 errors), 217 unit tests, site, motion and redesign specs on desktop and mobile (62 passed), event page text rendered from the local database
- [x] Kelvin's full name: Kelvin Opoku Boateng; Meetup listing left as it is, the event is over (Joel, 16 Nov 2026)

## Content on Neon, 16 Nov 2026

Joel saw no From Code to Cloud page and no build day photos on :3000. Cause: :3000 reads Neon, and Neon has no published events (home shows the "next date goes up on Meetup" fallback, /events/from-code-to-cloud is 404). The code and the 21 photos are in place; the records were only ever loaded into local databases. A read-only dry run against Neon was blocked by the permission system.

- [x] Neon backup branch `backup-before-content-import-2026-11-16`, then the import with `--apply --refresh --remote-drafts`: Neon held none of the 7 records; all 7 created (Joel: "run them and get it done")
- [x] Published the 4 events and 3 posts by status only (updatedBy stays "content import", so `--refresh` can still update their text). Post dates stay empty, as in the JSON
- [x] Checked against Neon at 1280 in Chrome: event page (cover, What we did, flyer, gallery), home (most recent session card, build day photos), /events lists all 4
- [ ] 375 against Neon: not done; the Chrome extension disconnected and Joel's :3000 dev server stopped responding (about 1 GB, no reply in 100 s). Same code was checked at 375 on a local database on 16 Nov

## Every From Code to Cloud photo, 17 Nov 2026

Joel: every photo in the ZIP goes in the event gallery, and From Code to Cloud gets the same scroll-driven strip as the bootcamp photos on the home page.

- [x] 54 more web copies (75 unique, 7.7 MB), alt text written from contact sheets; manifest and event list in camera order, group photo first
- [x] `MAX_EVENT_PHOTOS` 24 to 80
- [x] `PhotoReel` takes a label; home build day section uses it with 12 photos in the order of the day
- [x] Neon: `--refresh` updated the event's photo list only (dry run, apply, rerun clean)
- [x] typecheck, lint, check:copy, 217 unit tests; motion e2e now checks both strips (not run)
- [x] Checked against Neon on a local server at 1280 and 375: event gallery 74 plus cover, no horizontal scroll; home strip drifts at 1280 and scrolls by swipe at 375

## Light and dark appearance, 17 Nov 2026

Joel's brief: add a designed light theme, keep the approved dark theme exactly as it is, and let visitors choose System, Light or Dark. No commit, push, deploy, schema, auth, copy or Neon change. Waiting for Joel's approval before any code.

### What the audit found

- Tokens live in `@theme` in `globals.css` (dark values). Utilities read them through `var()`, so one `[data-theme='light']` block can redefine them without touching components.
- `--color-white` does two jobs: literal white, and "strongest text" (`text-white` 65 times in TSX, `var(--color-white)` 63 times in CSS), plus the primary button fill (`bg-white`, 11 times). In light mode those need dark ink, so they need their own semantic tokens.
- Official fills and accent text share tokens. `--color-sbg-mint` is used as text 6 times in CSS and `text-sbg-*` 6 times in TSX; `--color-lime` is used as a fill (`bg-lime`, the check-in cell, the live dot). On a light surface the official fills fail even 3:1 (mint 1.5, blue 2.0, magenta 2.4, purple 3.3), so text and fills must split.
- 20 raw `rgb()` literals in public.css and motion.css: Grey 850 at 85 to 97% (nav, captions, photo viewer), white at 2.5 to 16% (hovers, grid lines), black backdrops. `--ink: var(--color-bg)` is the text on brand blocks, which must stay Grey 850 in both themes.
- Logo: the only wordmark on the site is white. The brand kit ships the same wordmark with Grey 850 lettering (the Brandmark Blue, Purple and Grey 850 SVGs, fill #161D26). The chip is purple and works on both.
- Hardcoded elsewhere: `themeColor` in the root layout, the QR code colours (must stay dark on white for scanning), the OG image (stays dark).
- No CSP, so an inline script in `<head>` can set the theme before first paint.

### Approach

- **Dark stays as it is.** Every dark token keeps its value. Every change to a component swaps one token for another with the same dark value (for example `text-white` to `text-strong`, both #ffffff in dark), so dark output cannot move. A computed-style and pixel diff against the baseline proves it.
- **Two tiers of colour.**
  - Brand fills (`--color-sbg-*`): identical in both themes. Blocks, cells, swatches, pixel icons, the map, the stripe, the Cape Coast marker.
  - Accent text and lines (`--color-lime`, `purple`, `lavender`, `sky`, `cyan`, plus new `blue` and `magenta`): today's values in dark; deeper AA values in light. Text and 1px lines use these, fills use the first tier.
- **New semantic tokens** (dark value in brackets, so dark is unchanged): `text-strong` (#ffffff), `primary` and `on-primary` (#ffffff, #161d26), `grey-850` fixed (#161d26, block text and photo scrims), `blue` (#42b4ff), `magenta` (#ff57e9), `focus` (cyan), `nav-bg`, `overlay`, `scrim`, `hover-tint`, `grid-line`, `input-bg`, `input-border`, `shadow`, `success`, `warning`, `danger`.
- **Mechanism.** `<html data-theme="dark|light" data-theme-pref="system|light|dark">`. A small inline script in `<head>` reads `localStorage['sbg-theme']` and `prefers-color-scheme`, then sets both attributes and `color-scheme` before paint. `suppressHydrationWarning` on `<html>` only. A `matchMedia` listener follows OS changes while System is chosen. No cookie, no database, no dependency. Without JavaScript the site shows dark, today's approved look.
- **Selector.** One `ThemeSelector` client component: three icon buttons (Monitor, Sun, Moon) in a radiogroup, arrow keys move, 44px targets, a label per option, the active option shown by fill and `aria-checked`, not colour alone. Placed in the public header (desktop), the mobile sheet, the portal rail and phone top bar, the admin sidebar, and the sign-in pages.
- **Switching.** A 150ms colour transition on `body`, the header and cards, only while switching (a class held for one frame), off under reduced motion. No `transition: all`.

### Light palette (proposal, contrast measured)

Warm paper with Grey 850 ink, the inverse of the official kit's two panel colours. Hairlines in Grey 850 alpha, not grey hex, so they sit in the paper. Shadows only on overlays (menu sheet, dialogs, dropdowns), never on cards, as in dark.

| Token | Light | Note |
|---|---|---|
| bg | #f4f2ed | Paper |
| bg-alt | #ebe8e1 | Alternating bands |
| card | #fbfaf7 | |
| card-raised | #ffffff | The only pure white surface |
| border / border-strong | Grey 850 at 10% / 20% | |
| text / text-strong | #1f2731 / #161d26 | 13.5:1 and 15.2:1 on bg |
| text-muted | #525c69 | 5.6:1 on bg-alt, the worst case |
| text-faint | #7d8591 | Non-text only, as in dark |
| primary / on-primary | #161d26 / #ffffff | Grey 850 button, the inverse of the dark theme's white button |
| lime (mint text) | #00774a | 4.6 to 5.6:1 |
| purple / lavender / sky | #7b33d1 / #5f45b8 / #2b5fae | 5.1:1 or better |
| blue / cyan / magenta | #0a6aa8 / #00728a / #a81690 | 4.55:1 or better |
| danger | #b42318 | 5.4:1 or better |
| focus | #00728a | 2px ring, about 5:1 against paper |

### Decisions for Joel

1. **Dark wordmark.** Make `public/brand/sbg-wordmark-grey850.svg` from the kit's Grey 850 lettering, trimmed exactly like the approved white one (panel dropped, outlines copied byte for byte), shown only in light mode. COMPLIANCE rule 1 forbids recolouring; this is the kit's own variant, not a recolour. I recommend yes.
2. **New tokens and the palette above.** CLAUDE.md asks before changing brand tokens. Dark values do not change; the brand fills do not change in either theme.
3. **Surfaces that stay dark in both themes:** the photo viewer, text scrims on photographs, the QR code panel (white behind dark modules), the projector check-in view, and the OG image. Reason: photographs and scanning, not style. I recommend yes.
4. **Cape Coast marker in light.** Official mint on paper is 1.5:1. Keep the mint cell and add a 1px Grey 850 outline around the lit cell and its pulse ring in light mode only, so it reads at 3:1 or better. The "CAPE COAST" label already carries the meaning in text.
5. **DESIGN.md** says "No light theme in v1" and "Dark first". This work replaces those lines with the appearance rules.

### Plan (after approval)

Baseline

- [x] Start a local PGlite database and `next start` on its own port from HEAD 610bf67 (working tree clean); never Neon
- [x] Dark baseline: full-page screenshots at 375, 768, 1280 and 1440 of home, events, an event page, projects, a project, team, partners, blog, a post, the 404, sign-in, the portal (dashboard, sessions, check-in, challenges, rewards, profile, settings) and admin (dashboard, events, event editor, attendance, members, audit, settings); plus computed colours of about 40 key elements. Saved under `review/theme/baseline/`, not committed

Tokens and mechanism

- [x] Add the new semantic tokens to `@theme` with today's dark values; add the `[data-theme='light']` block
- [x] Theme script in the root layout `<head>`, `suppressHydrationWarning`, `themeColor` per scheme
- [x] `src/lib/theme.ts` (storage key, resolve, apply) with Vitest tests
- [x] `ThemeSelector` component

Semantic swaps (no change in dark, file by file)

- [x] `text-white` and `var(--color-white)` used as strongest text to `text-strong`; literal white on photos and QR stays white
- [x] `bg-white text-bg` buttons to `bg-primary text-on-primary` (Button, portal, admin)
- [x] Fills from `lime` to `sbg-mint`; text from `sbg-*` to the accent text tokens
- [x] The 20 raw `rgb()` literals to tokens (`nav-bg`, `scrim`, `overlay`, `hover-tint`, `grid-line`); `--ink` to `grey-850`
- [x] Wordmark: both files in the markup, one hidden per theme by CSS, so there is no flash and no client logic (if decision 1 is approved)
- [x] Banners, the hero grid, the board, the staircase, the reel, the gallery, editions and the portal feedback cells checked for alpha-white lines

Light design pass

- [x] Public: header and mobile sheet, hero (photo mosaic, build field colours, cursor), staircase, board, map section, events, flyers, galleries, projects, team, partners, blog, footer, empty and error states, 404
- [x] Portal: shell, onboarding, dashboard, sessions, check-in and QR, materials, challenges, submissions, leaderboard, projects, progress, participation grid, calendar, achievements, rewards, profile banners, directory, notifications, settings, export and deletion
- [x] Admin: sidebar, tables, forms, status pills, confirm steps, toasts, dropdowns, attendance, reports, audit, settings
- [x] Map marker outline in light (decision 4)

Verify (one process at a time, one Playwright worker)

- [x] Dark: pixel diff against the baseline at all four widths; fix any change before going on
- [x] Contrast enforced in theme.test.ts; axe (WCAG 2.2 AA) on 33 routes in both themes at 375 and 1280, plus menu, selector hover and focus, and the open viewer
- [x] New e2e spec `theme.spec.ts`: system dark, system light, manual light and dark, back to System, OS change while System, survives refresh and navigation, public to portal, public to admin, no hydration warning, first-paint background matches the theme, mobile menu, photo viewer, reduced motion
- [x] typecheck, lint, check:copy, unit tests (253), production build
- [x] Screenshots of both themes at 375, 768, 1280 and 1440; a side-by-side review page for Joel
- [x] DESIGN.md appearance section; MOTION_SYSTEM.md note on theme switching

Risks to the dark theme

- A swap where the old and new dark values differ. Guard: every new token's dark value is the old one, and the pixel diff catches the rest.
- Tailwind opacity modifiers (`bg-lime/8`) on a changed token change hue in light only; dark is unaffected.
- `suppressHydrationWarning` hides only attribute warnings on `<html>`; the e2e test checks the console for any others.
- Memory: baseline and after captures run against one `next start` at a time.

Progress, 17 Nov 2026

- Dark verified against the baseline (HEAD 610bf67, 209 full-page captures at 375, 768, 1280 and 1440, local database):
  - 132 captures pixel-identical. The other 77 differ only where the selector was added: the header from 1280px, the portal rail, the sign-in corners, onboarding, the mobile menu and the More sheet.
  - The photo viewer, which the first baseline never opened, is pixel-identical to a build of the untouched commit.
  - Computed colour, border, type, spacing, opacity and shadow are identical on all 204 pages; the animation lists are identical on all 204.
  - Box differences are the selector rows, or the scroll-linked header and footer strip, which also varied between two baseline runs.
- Fixed on the way, after the first comparison:
  - The header selector had pushed the nav links 45px left; it is now positioned outside the flex layout.
  - The member sign-in selector had wrapped the campus name at 375; it now sits in the corner of the sign-in column.
  - The onboarding and dashboard sign-in selectors had moved centred content; now positioned.
- Note: when the system stops a background `next start` on low memory, the Node server can keep running. Check port 3211 before rebuilding, or it serves a replaced build and caches stale pages.

Review, 17 Nov 2026

- Light: 210 full-page captures at 375, 768, 1280 and 1440 with no console or hydration errors. The QR code and projector views were also captured in both themes, using a local fixture session with check-in open. Side by side with dark in `review/theme/review.html` (local, not committed).
- Accessibility: axe found no contrast, focus or name problems from the themes; the results are identical in dark and light. Four findings predated this work. Joel asked for them to be fixed (17 Nov 2026):
  - the project links now follow the facts list instead of sitting inside it;
  - the portal phone header's avatar link is named "Your profile" plus the initials it shows;
  - the progress calendar takes keyboard focus, named by its caption;
  - the Markdown preview in the forms is a named region.

  After the fixes, axe reports 0 violations on all 70 checks per theme. The affected pages are pixel-identical in dark at 375, 768, 1280 and 1440. Unit tests (253) and the site, theme and journeys specs (64) pass.
- End to end, production build, one worker. Every spec passed, with skips by design:

  | Spec | Passed |
  |---|---|
  | theme | 18 |
  | site, redesign and theme together | 58 |
  | motion | 22 |
  | admin and boundaries | 22 |
  | journeys | 16 |
  | production-only | 10 |

- Fixed after the e2e run: the phone menu's focus trap counted the unchosen appearance radios (tabindex -1) as its last stop, so Tab could leave the sheet. They are now skipped.
- The boundaries spec first failed on a damaged local database file, after the system stopped the database mid-write. It passed on a fresh local database.
- Pre-existing, not changed: the projector view's code is wider than a 375px screen. It overflows in dark too, so the fix belongs to its own task.
- No dependencies added. Shared first-load JS is unchanged at 102 kB; CSS grew by about 6 KB.
- Nothing committed, pushed or deployed. Nothing written to Neon or AWS. The temporary worktree of the untouched commit has been removed.

## Full audit, 20 Nov 2026

Joel asked for a full review of the site, with category A fixes made in small commits and everything else written up. Findings, evidence and status: `tasks/WEBSITE_FULL_AUDIT.md`. Local PGlite database and `next start` only; nothing written to Neon, S3 or Google; nothing pushed or deployed.

Batch 1: security

- [x] S1 `next` and `eslint-config-next` to 15.5.29
- [x] S2 security headers, `poweredByHeader: false`
- [x] S3 sign-in error lookup by own key only, with tests
- [x] S4 upload route: 403 for a signed-in caller without permission
- [x] S5 check bound enum arguments in `setUserRole` and `setMemberStatus`
- Checked: typecheck, lint, 257 unit tests, production build; headers on `/` and `/admin/sign-in`; `?error=__proto__` and `?error=constructor` now 200; upload 403 signed in, 401 signed out; events page in Chrome with no console errors

Batch 2: data integrity

- [x] D1 removing an admin keeps their member account; audit role changes and removals
- [x] D2 lock the rate limit row; `records.int.test.ts`
- [x] D6 5,000 character limit on a member project write-up
- Checked: typecheck, lint, 259 unit tests, 11 integration tests (PGlite), production build; boundaries and admin specs on `next start` (15 passed). The new D1 spec failed on the old code (member profile deleted) and passes now. D2's race cannot be shown on PGlite (audit D3)
- The upload boundary spec now expects 403 for a signed-in member, following S4

Batch 3: reliability and accessibility

- [x] F1 error pages for the public site, portal, dashboard and root
- [ ] F2 loading states for the portal and dashboard: built, then reverted. A route `loading.tsx` made `notFound()` answer 200 and stopped pages refreshing after some actions (4 e2e failures). See the audit
- [x] F3 pending state on confirmations and Google sign-in
- [x] U1 unique field IDs per form; U2 help text announced; U3 focus ring token; U4 dashboard skip link

Verify each batch: typecheck, lint, unit tests, integration tests (local), production build, browser at 375 and 1280.

- Batch 3 checked: typecheck, lint (0 errors, the same 11 doc warnings), 259 unit tests, 11 integration tests, production build (shared JS 102 kB, home 120 kB, unchanged)
- 17 portal and dashboard forms: 139 fields, all labelled, no duplicate IDs, help text announced; dashboard skip link present
- Error pages exercised in Chrome: the dashboard one through a real race (a row removed while the list was open), with the reference matching the server log and Try again recovering; the portal one by saving the profile with the database stopped; the root one by loading a portal page with the database stopped. During the outage, cached public pages kept serving
- Full e2e suite on `next start`, one worker, local database with the reviewed content imported: 129 passed, 0 failed, 27 skipped by design. The first full run failed 16: 6 dev-only styleguide specs my run config did not exclude, 4 missing local content (fixed by importing it), and 6 caused by F2, which is reverted

## Hardening and launch readiness, 22 Nov 2026

Joel asked for a second phase after the audit: real concurrency tests, Google token storage, the Better Auth update, a Content Security Policy, CI, monitoring and the portal launch checklist. Findings and evidence go in `tasks/WEBSITE_FULL_AUDIT.md`, section 9. Local databases only (a throwaway PostgreSQL 17.7 on 127.0.0.1:5434, from the official portable binaries, with Joel's approval); nothing written to Neon, S3 or Google; nothing pushed or deployed.

Batch 1: races on real PostgreSQL (main)

- [x] Race tests that skip on PGlite: rate limit burst, two redemptions, last item in stock, double cancel, double approval, code and editor check-in at once, first session twice, monthly referral cap, two admins demoting each other
- [x] Each test fails when its protection is removed (seven mutations, all caught; the old rate limiter let up to 15 of 15 through a limit of 5)
- [x] D5 fixed: the referrer's row is locked before the monthly cap is counted (12 awards against a cap of 10 before)
- [x] D4 fixed: admin role changes and removals lock the admin rows in one transaction (both demotions went through before)

Batch 2: CI (main)

- [x] GitHub Actions: typecheck, lint, unit tests, database tests and a schema drift check on a Postgres service container, production build and the production e2e suite, on push to main and on pull requests (86dc93f)
- [x] Replayed locally on fresh databases with the same placeholder environment: database job 21 passed; e2e job 129 passed, 0 failed, 27 skipped, 10.5 min. Not run on GitHub yet: needs the push

Batch 3: monitoring (main)

- [x] `onRequestError` in `src/instrumentation.ts`: one JSON line per server error, no query strings, no secrets (cbfd227)
- [x] `/api/health`, checked hourly at most so it does not keep Neon awake (free plan: 100 CU-hours a month)
- [x] Monitoring plan in docs/DEPLOY.md: Amplify 5xx alarm, log metric filter and alarm, free uptime check
- [x] Checked on a production build with the database stopped: health 503, request_error lines with digest and no query string, home page kept serving, health back to 200 after

Each on its own branch, for Joel's approval before merging:

- [x] Google tokens: stop storing them (branch `auth/discard-google-tokens`, 776ddd5). Database test through Better Auth's own adapter; fails without the hook
- [x] Better Auth 1.7.14 to 1.7.26 (branch `deps/better-auth-1.7.26`, 1fae7bb). Unit, database and e2e suites pass (129); auth probe on a production build
- [x] Content Security Policy (branch `security/csp`, dc17b22). e2e 132 passed with the new CSP spec; the spec fails with the theme hash removed; next dev checked
- [x] The three branches merge cleanly with each other
- [x] Joel approved all three (22 Nov). Rebased onto `main` and merged: ac1b317, cf9bc7d, f435521
- [x] Merged code: typecheck, lint, copy check, 268 unit tests, 13 database tests (races skip on PGlite), production e2e 132 passed, 0 failed, 30 skipped
- [x] Pushed to GitHub with Joel's approval; CI runs the race tests on PostgreSQL there
- [x] First CI run on GitHub (run 45007769451, 0ca67d2): all three jobs passed. Database tests 22 passed on PostgreSQL 17, none skipped, so the race tests ran; production e2e 132 passed, 30 skipped
- [x] Automated security review after the push: the CSP report route read chunked bodies in full. Fixed (19e43a1), with a test that fails on the old read. Waiting for Joel to approve the push

Then

- [x] Launch checklist split into Joel's steps and done steps (audit 9.7)
- [x] Audit section 9
- [x] Throwaway PostgreSQL stopped and deleted after the run

## Content and presentation pass, 24 Nov 2026

Joel asked for an editorial and presentation pass over the public site: less repetition, clearer page purposes, scannable facts, no redesign. Local database only for checks; nothing written to Neon; nothing committed, pushed or deployed.

Audit (what repeats or reads weak)

- "Our events so far" staircase appears on home and About, and the Events archive uses the same heading
- The bootcamp is explained in full three times (home, Events, FAQ). On Events the voucher terms sit inside a paragraph
- "Student-led community at UCC, part of the program" is said three times on About and twice in the footer
- About "How to get involved" repeats the FAQ (join, cost, Meetup, portal); About never says how members learn or what they explore
- Home partner call says "tell us how you would like to work together" twice, with two buttons to the same page
- Hero lead and closing are long and repeat "no experience needed"
- Articles: the banned travel metaphor, endings that restate the opening, paragraphs that make one point twice
- Projects empty state lists the submission items in the paragraph and again in the slots

Plan

- [x] Home: shorter hero lead; bootcamp intro without the voucher detail (lives on Events), honest beat captions, link to the bootcamp details; tighter explore, partner call (drop duplicate footer), newsletter and closing copy
- [x] About: intro says why the group exists; new "How we learn and build" (talks, bootcamp, build sessions, projects) in place of the join steps the FAQ covers; areas explored, grouped by what we have covered; a milestones list (events plus bootcamp start and week 3) in place of the repeated staircase; shorter programme note
- [x] Events: archive heading "All events"; bootcamp band as a fact list (duration, schedule, location, partner, focus) with a separate voucher eligibility box, anchored at #bootcamp
- [x] Projects: five submission items; copy that separates member submissions from session exercises
- [x] Team, Writing, Resources: tighten intros only
- [x] Footer brand line no longer repeats the compliance line
- [x] Articles in content/community-history.json: tighten the three posts, keep every fact; Neon needs the import with --refresh
- [x] Verify: typecheck, lint, test, check:copy, build; browser at 375 and 1280, dark and light, local database

Checked, 24 Nov 2026

- typecheck; lint with copy check (0 errors, 11 warnings, all in docs and the launch event's real title); 333 unit tests; production build
- Local PGlite database with the reviewed content imported (--apply --preview), production server: 10 public routes at 375 and 1280, dark and light, all 200, no console errors. Only overflow: the home staircase at 375, an existing horizontal scroller
- In Chrome at 1366: About sections, /events#bootcamp anchor, projects empty state
- Not run: the Playwright e2e suites
- Neon not touched. The article text reaches Neon only through the import with --refresh, for records nobody has saved in the admin

## Follow-up from Joel, 24 Nov 2026

- [x] Restore the bootcamp steps on the home page to describe every session, not week 3
- [x] Broaden copy that limited the group to cloud: hero, footer, closing, Events intro, About formats, intro and why
- [x] Hero: group photo (fcc-everyone) first; the lab bench photo moves to the laptop cell
- [x] Phones and tablets: staircase becomes a column of rows, every event visible, steps build on scroll
- [x] Phones: photo strips drift as the page scrolls, as on desktop

Checked: typecheck, lint (0 errors, 11 existing warnings), 333 unit tests, production build on the local database, home captures at 375 and 1280 with motion on (step sizes measured, reel transform changes with scroll), 10 routes at 375 and 1280 in dark and light with no overflow or console errors. Not run: e2e.

## New SBG identity, 10 Dec 2026

AWS rolled out a new Student Builder Groups identity. Joel supplied the interim kit (`brand-kit/`, from Brand Asset Generator exports) and asked for the site, portal and dashboard to follow it in both appearances. Joel, 10 Dec 2026: apply the kit fully; where COMPLIANCE.md disagrees with the kit, the kit wins.

Final in the kit: the standalone 5x5 pixel mark, the profile picture, the favicons, the palette. Interim: the aws + pixel mark + "Builder Groups" lockup (raster), the 12 glyph tiles, the fonts. Interim pieces sit behind one swap point (`src/lib/brand.ts`).

- [x] Tokens: pure black dark baseline with neutral steps, neutral light counterpart, the five kit accents as brand fills (exact) and role colours (legible variants), black ink on every fill, square corners
- [x] Keep the role token names (`lime`, `cyan`, `sky`, `lavender` are stored member accent keys); repoint their values to kit hues; add orange
- [x] Brand components: `PixelMark`, `SbgLockup`, `Chip`, `GlyphTile`, all reading `src/lib/brand.ts`
- [x] Header and footer: lockup plus the campus as a separate green chip beside it; `-on-black` lockup on light
- [x] Portal, dashboard and sign-in marks; pixel mark on the 404, admin sign-in and About
- [x] Favicons from the kit; OG image in the new identity
- [x] Glyph tiles for event types, the hero frame and the footer edge; five-colour portal stripe
- [x] Theme tests, e2e lockup check, styleguide, BuilderPass colours
- [x] DESIGN.md section and COMPLIANCE.md updated to match
- [ ] typecheck, lint, test, check:copy; browser check at 375 and 1280 in both themes

## Identity motion and interaction pass, 10 Dec 2026

Joel, 10 Dec 2026: the first pass placed the assets but has no motion or memorable moments. Improve the UX drastically with the new assets, design the page loading, keep only the SBG mark in the header on phones, take cues from builder.aws.com (code-style mono headline, solid active states, skeleton loading, mono labels, the mark filling a header cell).

Decision on the UCC logo in place of "Builder Groups": no. The lockup is one piece in the kit and nothing may be swapped into it; the crest does not read at header size and clashes with the square-cell system; and it is the university's mark (the pixel crest is already gated on their approval). The campus stays a chip; the crest can take a cell in About or the footer once approved.

- [x] Header: pixel mark plus a "UCC" chip below 640px; the mark's cells ripple on hover
- [x] First-visit intro: the pixel mark assembles cell by cell on black, then five colour columns wipe up to reveal the page. Once per session, CSS only so it plays before hydration, skipped under reduced motion
- [x] Route pending: the brand strip fills across the top while a route loads (no route `loading.tsx`, per tasks/lessons.md)
- [x] Route transitions: stepped row wipe instead of a plain fade; reading progress strip under the header
- [x] Hero: code-style mono kicker that types in; glyph column that drops in and flips tiles on a slow cycle; pointer-lit grid back on in the kit colours
- [x] Glyph ticker band under the hero: the five event types as tiles and mono labels, pausing on hover
- [x] Wayfinding rows in the closing section: large mono label, arrow, 1px rule; hover fills the row in its colour in pixel steps
- [x] Buttons: stepped (pixel) fill on hover instead of a smooth wipe
- [ ] Checks, and the browser at 375 and 1280 in both themes

## Home page restructure, 13 Dec 2026

Joel, 13 Dec 2026: the home page spends too much space on one programme (the CITSA bootcamp story) and one event (the From Code to Cloud photo reel), which belong on their own pages, and it does not say why the group exists. Reviewed against awssbggeu.com and awssbgunilorin.com. Approved: mission, What we run, trimmed events, blog, portal, FAQ, and a host institution block like GEU's. Not now: the numbers strip (no verified numbers yet). Unchanged: team (waits for the dashboard team update), partners (none yet), newsletter and closing.

New order: hero, glyph ticker, who we are, what we run, events, from the blog, member projects, builder portal, team, partners, FAQ, newsletter, closing.

- [x] Who we are: mission statement, the four builder pillars, and a University of Cape Coast block (campus, where we meet from published event venues, run by students). TODO(joel): confirm mission wording, faculty advisor, any UCC facts to add
- [x] What we run: Zero to Cloud Practitioner as the featured programme (with CITSA, Saturdays 4:30 to 6:00 PM, LT5, 12 weeks, link to /events#bootcamp and the week 3 recap), then online talks, build sessions and Student Community Day (only when the SCD page is on)
- [x] Remove the bootcamp story and the From Code to Cloud reel from home (both stay on /events and the event page)
- [x] Events: next event featured, then the three most recent past events, with All events
- [x] From the blog: the latest three posts
- [x] Builder portal: what members do there, with Open the Builder Portal
- [x] FAQ: the first six public questions, linking to the full list on About
- [x] typecheck, lint, test, check:copy; browser at 375 and 1280 (dev server, local database with the imported community history; light and dark at 1280)

### Rework of the top of the home page, 13 Dec 2026

Joel, 13 Dec 2026: everything from Events down stays. The who we are block was weak: bring back the earlier "What you build here" section (it talked about the group), add a proper mission and vision like awssbgunilorin.com, and give the University of Cape Coast its own section like GEU's host institution block, leading with UCC being the top-ranked university in Ghana. The bootcamp card in What we run shows the published flyer, not a photo. No "where we meet" room list.

New order: hero, glyph ticker, what you build here, mission and vision, what we run, events, from the blog, University of Cape Coast, then member projects onwards as before (Joel moved UCC below the blog).

- [x] Restore "What you build here" (label, title, intro, four pillars) exactly as committed
- [x] Mission and vision section: mission, vision and three ways we work, in Joel's wording (13 Dec 2026)
- [x] What we run: bootcamp card shows the Zero to Cloud flyer with the facts under it
- [x] University of Cape Coast section: first in Ghana in the THE World University Rankings 2027 (THE profile, checked 13 Dec 2026), established 1962, full university since 1971, motto Veritas Nobis Lumen, Cape Coast in the Central Region; source link; crest only when uccCrestApproved
- [x] Remove WhoWeAre and its CSS
- [x] typecheck, lint, test, check:copy; browser at 375 and 1280

## Student Community Day page, 14 Dec 2026

Joel, 14 Dec 2026: build the Student Community Day page, researched against other flagship community events. Supplied: the SCD Cape Coast 2027 sponsorship deck (18 pages), the SBG designer kit (same identity as 10 Dec, nothing new to apply), the "Anticipate" announcement artwork and ten From Code to Cloud photos (already on the site). Confirmed by Joel: the deck's date, venue and time are final; registration is not open yet (main action is the Meetup group until a register link is set); sponsorship goes on its own page, `/scd/sponsor`.

Research (14 Dec 2026): PyCon Ghana 2026, AWS Community Day CEE 2026, AWS SBG GEU, AWS Builder Center SCD directory, Luma SCD listings, and our GEU audit (docs/REFERENCE_AUDIT_GEU.md 4.8). Shared patterns: a hero with name, date, venue and one action plus a schedule link; a countdown with add to calendar; an event sub-navigation; a numbers row; a schedule preview grouped by track; a speaker grid; tiered sponsors and a separate sponsor page with a prospectus download and contact; a short practical FAQ; a closing pair of actions (attend, sponsor). Avoid: very long pages, "to be announced" dates on past events, countdowns left at zero.

Decisions:

- Deck facts live in `src/lib/content/scd.ts` with a comment naming the deck page; no new tables (data model unchanged). Settings still win where they exist (date, venue, map, register link), so the dashboard can correct them.
- Sponsors from the dashboard stay a flat row: Partner has no tier field, and adding one is a data model change.
- Empty dashboard sections (agenda, speakers, sponsors, FAQ) still render nothing. The deck's programme outline shows until timed sessions exist.

### /scd

- [x] Event sub-navigation, sticky under the header: Overview, Programme, Hackathon, Speakers (only with speakers), Venue and FAQ, Sponsor
- [x] Hero: official artwork, full name, facts (date, time, venue), countdown that hides at the start, add to calendar (Google link and an .ics file), Join us on Meetup plus "Registration opens soon" until scdRegisterUrl is set, Become a sponsor
- [x] Numbers row from the deck: 300+ students expected, 3 focus sessions, 5 finalist teams, 1 day
- [x] What a Student Community Day is (deck p2 to p3) and who it is for (deck p7)
- [x] Programme: deck outline (p10) until timed sessions exist, then the existing agenda
- [x] Hackathon: online 11 to 24 Jan 2027, five finalist teams present on the day (p10, p15); sign-ups open soon
- [x] Speakers and sponsors from the dashboard, unchanged; a Become a sponsor band (sponsors stay a flat row: Partner has no tier field)
- [x] From our events: five From Code to Cloud photos (whole rows at every width) linking to the full set on the recap
- [x] Venue and FAQ; closing actions
- [x] Past tense after the day: countdown gone, hero says it took place

### /scd/sponsor

- [x] Gated by the same switch; own hero with the deck download (public/media/scd)
- [x] Why sponsor (p8), audience (p7), where support goes as a bar list (p11, labelled preliminary), packages with GH₵ prices (p12 to p14), Hackathon Partner (p15), in-kind support (p16), contact (p18), the speaking-slot note

### Checks

- [x] Unit tests for the countdown and calendar helpers
- [x] typecheck, lint, test, check:copy
- [x] Both pages at 375 and 1280, dark and light, against a local database with scdPageEnabled on
- [x] Neon steps for Joel (in the review below)

### Review, 14 Dec 2026

Built: `/scd` rebuilt on the edition skeleton with the official artwork, countdown, add to calendar (Google link and `/scd/calendar.ics`), sticky event menu with the section in view marked, numbers row, about and audience, programme outline (the dashboard agenda replaces it once sessions exist), hackathon, photos, sponsor band, venue and FAQ, closing actions; `/scd/sponsor` mirroring the deck with the PDF download. Facts in `src/lib/content/scd.ts`; date helpers in `src/lib/scd-calendar.ts` with tests. The deck PDF and the artwork are in `public/media/scd/`.

Checked:

- `pnpm typecheck`, `pnpm lint` (0 errors; the 11 warnings were already there), `pnpm test` (372 passed, 5 new) and `pnpm check:copy`
- Both pages in the browser on a fresh local PGlite database with the switch on: 375 and 1280, light and dark; no horizontal overflow at 375; no console errors; countdown ticks; menu marks the section in view and clears between listed sections; budget bars drawn
- Production build (`pnpm build` then `pnpm start`) on both pages at 375 in dark: motion settles, block colours correct, no overflow
- `/scd`, `/scd/sponsor` and `/scd/calendar.ics` answer 404 with the switch off; the .ics file is valid and in UTC; the deck downloads as application/pdf

Fixed during the check: gap grids flashed grey while their cells faded in (now revealed as one piece); the hero buttons sat below the fold on phones (now above the countdown); one photo sat alone on a third row (now five); section heads squeezed in split layouts; the hero facts box flashed grey on load in every edition hero (now rises as one piece, `src/styles/motion.css`).

Left for Joel:

- TODO(joel): cost to attend, food and what to bring, for the FAQ (add them in Admin, Community Day; dashboard questions replace the four built-in ones)
- Registration link when it opens: Admin, Site settings, Registration link turns the main button into Register
- Hackathon sign-up link: there is no setting for it (a new field is a data model change), so it goes into `src/lib/content/scd.ts` when Joel sends it
- Map link for SGS Auditorium (Admin, Site settings, Map link)
- To go live on Neon: Admin, Site settings, tick the Community Day page switch. Date and venue fall back to the deck, so nothing else is required. This also adds Community Day to the menu, footer, sitemap and the home page card

## Student Community Day redesign, 15 Dec 2026

Joel: the 14 Dec page is lazy. It reads like a template, puts a flyer the team does not like in the hero and copies the deck. Rebuild it as a flagship page with its own identity, writing and structure.

### What the references do

- Tech Wrap Up 2.0: a named theme ("The Next Wave") with an edition marker and hashtag, a big custom wordmark, a ticker strip, the theme split into four verbs, and "why come" in three short reasons. Programme cards lead with the question each session answers. Sponsor slots show "your brand here", and the copy is plain and specific.
- DevCon26: warm and editorial, with two-beat headlines ("Come for the ideas. Stay for your people."), the audience shown as a big word list, a photo-led story, a schedule with room filters and the ticket drawn as a badge.
- PyCon Ghana 2026: the identity is local (kente pattern, flag colours, the Independence Arch in the logo, "Akwaaba"), with the ticket drawn as a code card.
- Hack the North: one metaphor (an illustrated countryside) that the whole page scrolls through.
- AWS SCD Pune 2026: the whole site is a pixel game world, with pixel clouds, characters and game dialogs.
- GitHub Universe: a full-bleed wordmark, a visible ruled grid and mono labels.
- Common to all of them: the event has its own name and look inside the parent brand; the hero carries the name, the theme, the date and venue, one main action and a countdown; reasons to come come before the programme; the sponsor ask is a confident band with tiers; good to know and FAQ sit at the end.

### Direction (concept in tasks/scd-concept/index.html)

- Identity: a pixel coast at dawn, drawn in SBG cells. A banded pixel sun rises over the sea as the day gets closer (its height is the countdown), and painted canoes in the five SBG colours sit on the water. Fante fishing canoes are painted in bright stripes, so the palette has a real local source. We do not use Cape Coast Castle as a motif.
- Theme: chosen by the team and unveiled later (15 Dec 2026). The repository is public, so the theme's name stays out of code, commits and this file until the unveiling. It fits the dawn scene: the sunrise is the start of the day the theme names.
- Before the unveiling the hero reads "Cape Coast, 6 Feb 2027." with a theme row of cycling cells marked "Unveiled soon", and the countdown reads "days until the sun is up". On the unveiling the cells settle, the headline types in the theme, and the ticker and countdown label switch to it.
- The theme comes from the dashboard, so nothing reaches the page early: a `scdTheme` field on SiteSettings, empty until the unveiling (a data model change, needs Joel's yes). Without it the unveiling is a one-line code change and a deploy.
- Voice: our own words, short and concrete. The deck supplies facts only.
- No flyer anywhere on the page.

### /scd structure

1. Hero: the full event name as the edition marker (AWS format: AWS Student Builder Groups Student Community Day, then the city), the place and date as a huge mono headline (the theme after the unveiling), the theme row, a lede, the attend and sponsor buttons, a facts box, then the coast scene with the sun countdown
2. Ticker: date, venue, theme, 300 builders, five finalists, one stage, Oguaa
3. Why come: three numbered reasons (people doing the work, skills, the final)
4. The day: running order with coloured cells per block, times added when confirmed
5. Hackathon: full green band, three stages (build, five finalists, stage)
6. Speakers: only once confirmed, as big name rows
7. Who it is for: the audience as a big word list
8. The group behind it: From Code to Cloud photos and real numbers
9. Back the builders: tier list with Open slots, then partner logos as they sign
10. Good to know: venue, map, FAQ, add to calendar, then join the Meetup group

### More references (15 Dec 2026)

- AWS Community Day Accra 2026: a small event site rather than one page, with Agenda, Speakers, Sponsors and Volunteer pages, plus About and FAQ on the home page.
  - The home page shows a status chip ("Akwaaba, 1st Edition, Registration open"), a countdown with a stats line (12+ sessions, 300 builders, 3 tracks, 1 day), a topic ticker, "How the day is structured" in three numbered blocks, "Worth your Saturday", the run of show, a call for speakers, partners, "Organised by", "Help make it happen", FAQ and a closing call to register.
  - The agenda page gives each session a time, a title, the speaker and a coloured tag for its type (opening, keynote, sponsor, breakout, panel, networking).
  - The speakers page puts the keynote first with a large photo and a bio. Each panel follows under its title, with a moderator chip and photo cards for the panellists, then the session speakers.
  - The volunteer page opens with "~25 volunteers across eight teams". Each team shows its headcount and duties, then come the perks (T-shirt, meals, certificate, priority access), a preview of the application questions in five groups, the dates and the apply button. The footer carries a code of conduct.
- SCD Sanjivani 2026: a "the people behind it" section (organisers, operations leads, core committee) and an after-event state ("Mission accomplished", a thank-you, a gallery button).
- SCD Pune 2026: the speakers, badge and sponsor sections all live inside the pixel game world.
- Recaps: Mega Manila credits its student volunteers by job (registration, photobooth, media, venue, speaker hospitality); Santa Cruz published 24 speakers, 18 organisers and 45 volunteers.

### The event site

/scd becomes a small site with one menu (the sticky event bar): Overview, Programme, Speakers, Hackathon, Volunteer, Sponsor, Good to know. Every page uses the coast identity: a thin pixel horizon band under each page title, cells in the session colours, mono headings.

### /scd/speakers

1. Title band: "Speakers", the count once there are any, and the horizon strip
2. Keynote first: a large photo in a pixel frame, the name, role, organisation, the talk title and the bio
3. Focus sessions: a card for each speaker with photo, name, role, the session title and its colour cell
4. Industry panel: the panel title, a moderator chip, then the panellists
5. Hackathon judges, then the host for the day
6. Before anyone is confirmed: the slots render as open frames ("Keynote speaker: announced soon") so the page has its shape from the start
7. Closing: see the programme, join us on Meetup

Needs: ScdSpeaker gains photoUrl, bio, kind (keynote, session, panellist, moderator, judge, host) and sessionTitle, edited in the dashboard with photo upload through the existing S3 presign. Data model change, needs Joel's yes.

### /scd/volunteers

1. Title band: "Run the day with us" and the size of the crew (the plan says about 30 in eight teams, publish once confirmed)
2. Teams: one card for each team, with its headcount and what the team does on the day, plus an Apply button
3. What you get: the perks Joel confirms (the budget has volunteer T-shirts; certificates are digital)
4. What we ask: a preview of the form fields so people know what to prepare
5. Key dates: applications open and close, the briefing, the day
6. The application form: the existing on-site form and /api/volunteer-teams/apply, so applications land in the dashboard's volunteer queue
7. The people behind it: the core team from the Team table, with their Student Community Day lanes
8. After the event: a thank-you wall with the crew's names, only for those who consent

Needs: VolunteerTeam gains a scope (GROUP or SCD) so day-of teams stay off /team, and a headcount. Data model change, needs Joel's yes. Content from Joel: the team list and duties, perks, dates.

### Taken from Accra for /scd

- A status chip in the facts: "Registration opens soon", then "Registration open", then "Happening now", then "Thank you" after the day
- A stats line under the countdown: 300 builders, 3 focus sessions, 5 finalists, 1 day
- A coloured tag for each session type in the running order, and a full run of show (/scd/agenda) once times are set
- A "Help run the day" band linking to /scd/volunteers
- A code of conduct link in Good to know and the event footer
- An after-event state for every page: a thank-you, photos and the recap

### /scd/sponsor

Same identity. Rewrite every line in our own voice; keep the deck's prices, benefits and budget split as facts.

### Build checklist (after Joel approves)

- [x] Joel approves the `scdTheme` setting (15 Dec 2026: "Yes, build them"). Hashtag still open
- [x] Plan facts: the 33 line and the hackathon rule are off the page; volunteers get a T-shirt and a certificate (Joel, 15 Dec 2026)
- [ ] Sponsor prices from the deck (Headline 10,000, Hackathon partner 7,000, Gold 6,000, Silver 3,000, Supporter 1,000); the 24 Nov plan's tier prices were placeholders
- [x] Coast scene component (canvas, stepped motion, reduced-motion still frame, sun tied to the countdown)
- [x] Rebuild /scd sections in the order above, light and dark
- [x] Rewrite /scd/sponsor
- [x] Build /scd/speakers and its dashboard fields
- [x] Build /scd/volunteers on the existing application flow
- [x] Remove the flyer from the page and the OG image
- [ ] Draw an OG image from the scene
- [x] Checks: typecheck, lint, test, check:copy; browser at 375 and 1280; production build

### Review, 15 Dec 2026

Built after Joel's yes ("Yes, build them"):

- Data model: `SiteSettings.scdTheme`; `ScdSpeaker` gains kind, session title, bio and photo; `VolunteerTeam` gains scope (GROUP or SCD) and headcount. Migration `20261215120000_add_scd_site`, additive. The old local PGlite folder was damaged ("could not open file base/5/2693"), so the checks ran on a fresh local database with the seed and fixtures.
- Dashboard: Theme field in Site settings; speakers can be edited after saving, with a photo upload to the new `speakers/` folder; volunteer teams can be marked Community Day with a headcount.
- Pages: one layout for all four pages with the event menu, the switch and an event footer; /scd rebuilt in the coast identity; /scd/speakers with open frames until speakers are published; /scd/volunteers on the existing application form; /scd/sponsor rewritten. The flyer file and every reference to it are gone. The sitemap lists the new pages.
- Embargo: the theme exists only in the database. Searched every file git can see: no mention.
- Checks: typecheck passed; lint 0 errors (11 old warnings); tests 372 of 372 (one upload test failed once and passed on two reruns); browser at 1280 in both themes and at 375 on all four pages with no sideways overflow; filled state checked with test speakers and teams, then removed; a placeholder theme checked the unveiled state, then removed; with the switch off all four pages and the calendar answer 404. Production build passed from a clean `.next` (a build cut off by a timeout left `.next` half written and the next build failed on /_not-found until it was cleared).
- Not done: the dashboard forms were not opened in a browser (they need a Google sign-in); a session type field for coloured agenda tags (another data model change); volunteer perks, dates and briefing (TODO(joel)); the plan facts above still need Joel's confirmation; an OG image.

### Rework after Joel's review, 15 Dec 2026

Joel: a double nav, labels unreadable on hover, overlapping text, copy written for the wrong people, a childish canoe scene, and a hero that said little. He asked whether I had looked at the site myself. I had only scrolled screenshots.

- Header: one header. On /scd pages the site nav swaps to the event menu (Community Day, Programme, Hackathon, Speakers, Volunteer, Sponsor, FAQ) with one attend button; the phone menu does the same, with a link back to the group site. The separate event bar and event footer are gone.
- Hover: the button label used to swap colour about 240ms after the fill started, so for a moment it matched the fill. Labels no longer change colour: the green button fills white with a black edge; the solid button fills green on dark and deep green on light, and is black on the green band. The icon inside every button now takes the label colour (it took the page text colour, so in dark mode it disappeared on a white fill). This is site-wide.
- Overlap: heading line heights raised from about 0.9 to 1.0 or more; the black box behind "One stage." removed; the facts bar keeps the time on one line.
- Copy: written for the builders, developers and tech enthusiasts of Cape Coast. Department, "worth the trip" and edition lines removed. The hero says what the day is: headline, lede naming the keynote, sessions, panel and hackathon, a photo and number grid, then date, time, venue and countdown. "What it is" uses the AWS definition: planned, sourced and run by the group, three or more topics, the capstone of a leader's time.
- Removed: the coast scene, the ticker, the edition chip.
- Checked in the browser as a visitor: every section of /scd at 1280 in dark and light and at 375; every button hovered and captured mid-fill in both themes; the phone menu opened and its links followed (menu closes, section lands under the header); header marks the section in view; the three inner pages at 1280 and 375 with no sideways overflow; the unveiled-theme state with a placeholder, then cleared.
- Checks: typecheck passed; lint 0 errors (11 old warnings); tests 372 of 372.
- Follow-up (Joel, 15 Dec 2026): removed "33 of them around the world in 2025" and the hackathon rule; added "Every volunteer gets a T-shirt for the day and a certificate of volunteering." to the volunteers page head, the volunteer band and the FAQ on /scd. Still open: cost, food and what to bring for the FAQ.
- Volunteer applications close Sat 2 Jan 2027 (Joel, 15 Dec 2026): shown in the volunteers page head, in its dates block and in the FAQ answer, and only until the end of that day. Closing the teams on the dashboard is what stops applications. Briefings go to volunteers directly, so the site lists none.


## Student Community Day identity on the site (plan, 15 Dec 2026)

Joel shared the designer's kit for the day (two fonts, the mark in four files, three patterns, nine symbols and an arrow) and two flyers as reference only: the flyers do not go on the page. He wants the pages to match the identity, sleek and not patched together.

Direction: the four /scd pages wear the Community Day identity; the rest of the site stays SBG. A small SBG pixel mark in the header and the SBG footer keep it clear who runs the day. A mockup of the hero, the symbol row, the programme and the volunteer panel was built from the kit's own files and checked at 1280 and 375 in both themes before any code changed.

What the kit gives and how it is used:

- **Mark:** the horizontal logo in the /scd header (white file on dark, black file on light), the stacked logo on the share image. Never recoloured, stretched or cropped. "Logo 1.svg" is a byte-for-byte copy of the black primary, so it is dropped.
- **Type:** Antonio for display (headlines, big numbers), uppercase and tight; DM Sans for everything else. Both are SIL OFL. Self-hosted and loaded only by the /scd layout, so no other page downloads them. Still two families per surface.
- **Colour:** orange #ff9900, green #00e582, blue #42b4ff, purple #ad5dfe, pink #ff57e9, ink #161d26, as `--scd-*` tokens scoped to the /scd wrapper. Dark surface #0a0e13, light surface #eef4f9. Blue leads. On light pages the accent text is a deeper blue (#0b6fb8) because the kit's blue is under 3:1 as text there; the fills keep the kit's blue.
- **Shape:** the petal. Three round corners and one tip, taken from the mark: buttons, panels, the hero tiles and speaker frames. The four hero tiles point their tips at the centre, the way the mark's petals do.
- **Symbols carry meaning:** keynote sunrise, focus sessions waves, panel butterfly, hackathon flower, networking palm, reused wherever that part of the day appears. The full row of nine sits under the hero, as the flyer sets it. On a colour panel they turn ink, as the kit's white pattern shows.
- **Arrow:** the kit's arrow replaces the icon in buttons on /scd.

Build steps (after Joel's yes):

- [x] Assets: logos, symbols, arrow and pattern into `public/brand/scd/` with clean names, listed in `src/lib/brand.ts`; check each SVG has no script or outside reference first. Fonts and their OFL files self-hosted.
- [x] Tokens and the /scd wrapper in `scd.css`, both themes.
- [x] Header and phone menu on /scd: SBG pixel mark (home), the Community Day mark (/scd), event nav, petal attend button.
- [x] /scd sections: hero, symbol row, about and audience, programme, hackathon band, speakers, volunteer panel, partners and tiers, FAQ, closing.
- [x] Inner pages: page head with the Antonio title and the page's symbol; speakers, volunteers and sponsor bodies.
- [x] Motion, soft rather than stepped: the hero tiles open from the centre in the mark's order, the symbol row appears one by one, programme symbols turn on hover, button arrows nudge. Nothing moves under reduced motion.
- [ ] Share image for /scd from the stacked mark, the symbol row, date and venue.
- [x] Docs: a Community Day identity section in `docs/DESIGN.md`; the mark added to the logo rules in `docs/COMPLIANCE.md` (needs Joel's sign-off).
- [x] Checks: typecheck, lint, test, check:copy; browser at 375 and 1280 in both themes, every hover, the unveiled state with the placeholder, no sideways overflow; the theme in no tracked file.

Flags for Joel:

- The mark reads "AWS Student Community Day Cape Coast 2027". Rule 8 in COMPLIANCE.md asks for "AWS Student Builder Groups Student Community Day Cape Coast" in text; running text keeps the full name.
- The flyers print www.awssbgucc.com. Rule 14 in COMPLIANCE.md still has the open question about an AWS mark in the domain.
- The Playbook names Amazon Ember as the primary font. The designer chose Antonio and DM Sans, which are open licensed and safe on the web.

Joel's corrections on the mockup (15 Dec 2026), built in:

- The headline is the event's name in three lines (AWS Student Builder Groups / Student Community Day / Cape Coast), not "The builders of Cape Coast". Under it: Joel's subheadline, the theme state, then date, time and venue, the attend button and the programme link.
- The countdown is its own band straight after the hero: the date and start time as the heading, the venue, Google Calendar and .ics buttons, and four petal tiles in the mark's order and colours. It reads "Today" during the day and is gone after it.
- From the other reviewer's notes: "300+ attendees expected", "5 hackathon finalist teams", "Theme announcement coming soon", the three focus sessions named, no Kahoot, "Be part of the team behind the day.", "Every volunteer receives an event T-shirt and a certificate of volunteering.", a clear "Volunteer applications close Sat 2 Jan 2027", and the From Code to Cloud line under the hero photo with the recorded 76 check-ins (not 75+). Its advice to reveal the theme was not taken.
- "Builders" is out of all event copy, including the sponsor page ("Sponsor the day.", "About 300 students and developers").

Review, 15 Dec 2026:

- Checks: typecheck, lint, 373 unit tests (one new: the intro never plays on /scd), check:copy 0 errors. The theme is in no tracked or untracked file; it was tested with placeholder words in the local database and cleared.
- Browser, with Playwright at true widths: /scd at 375, 768 and 1280, and the speakers, volunteers and sponsor pages at 375 and 1280, all in dark and light. No sideways overflow, no console errors. Phone menu opened in both themes. The countdown ticks each second and its screen reader line reads "52 days and 22 hours to go."
- Fixed during the review: the header's reading strip still showed the group's colours (now the event's five); the keynote heading on the speakers page sat on its frame; the phone menu's group link carried button padding and its current-page marker was the group's square; "Builders learning cloud" in the sponsor reasons.
- Not done: the /scd share image (the site's own share image still serves). Open for Joel: the mark's wording against rule 8, and the www.awssbgucc.com line on the flyers.

Joel's corrections after the identity build (15 Dec 2026), built in:

- Type: Mona Sans in place of Antonio and DM Sans. Headings, session titles and numbers are expanded and heavy, in sentence case; body text is the normal width. Picked from samples of the real headings (Hubot Sans and Funnel Display were the runners-up).
- Hero centred, "Builder Groups" gone: "AWS Student Community Day" with "Cape Coast" under it. "AWS" stays text, because neither kit has a standalone AWS logo and rule 2 forbids one on its own (flagged in COMPLIANCE.md).
- "What it is" is Joel's copy word for word, with "the University of Cape Coast" written out.
- The From Code to Cloud photo and its caption are gone; five photos from past events sit under the hero as petals in the kit's colours.
- Inner page heads centred with the page's symbol. The speakers page is only "Speakers will be announced soon." until a speaker is published; the overview's speakers section says the same.
- The name is "AWS Student Community Day (Cape Coast)" everywhere a visitor reads it: titles, nav, footer, event tags and filters, the calendar file. COMPLIANCE.md rule 8 now says so.

Joel's second round on the hero (15 Dec 2026), built in:

- The name is three lines: Joel's AWS logo file, "Student Community Day", "Cape Coast". The heading reads "AWS Student Community Day Cape Coast" to screen readers (the logo's alt is "AWS"). On dark the logo has white lettering, made from his file. COMPLIANCE.md rule 2 records the decision. TODO(joel): confirm with the program team that the logo may appear on the event page, and ask for their official on-dark file.
- The status chip ("Registration opens soon") above the name is gone.
- Cape Coast in outline behind the hero (ScdSkyline): the castle, Fort William's lighthouse, palms, birds and the sea, as on the flyers.
- The gallery's middle stays the group photo; the four side cards rotate through the 22 photos Joel sent (ScdGallery), never one photo on two cards. Ten of them were new and are now in the media manifest (fcc-phones-in-hand, fcc-three-at-the-bench, fcc-reading-from-phone, fcc-two-at-desktops, fcc-striped-polo-smile, fcc-braids-smile, fcc-looking-at-screen, fcc-friends-smiling, fcc-speaker-by-wall, fcc-speaker-gesturing); the other twelve were already published. Two of the attachments were sent twice (the three at the screen, the title slide).

Joel's third round (16 Dec 2026), built in:

- The day moves to Sat 13 Feb 2027, same time and venue (src/lib/content/scd.ts, metadata, tests). TODO(joel): change the Community Day date in the dashboard's Settings on the live site too; it overrides the code.
- The hero is the first screen on laptops: it fills the window under the header and sizes by the window's height, so name, facts, buttons and skyline all show on a short screen. The skyline gained clouds, more birds and the lighthouse's light.
- Inner page heads: no trail, the skyline behind, a ruled facts row and the buttons.
- Speakers: before names are published, the four parts of the day with speakers as cards, "Announced soon".
- Volunteers: the seven teams from Joel's list (30 people) are seeded (prisma/seed-data.ts, scope Community Day) and shown as kit-coloured cards with the headcount large. TODO(joel): run pnpm db:seed against Neon after deploy, or add the teams on the dashboard's Team page.
- Sponsor: facts row in the head; the six reasons to partner as numbered cards.

Joel's fourth round (17 Dec 2026), done:

- Live database (Neon): the Community Day date moved from 6 to 13 Feb, the seven teams added, the six core team members switched on. Until this work is deployed, the live /team page (committed code, no scope filter) also lists the seven Community Day teams; applications from there land in the same queue.
- Hero facts row readable: raised surface, kit-colour strips and labels, larger values.
- Volunteer head: "Join the crew for 13 Feb.", Joel's intro, the four perks as tiles.
- Copy from the sponsor and overview reviews: sponsor hero, why-partner intro and cards 02, 04, 06, the packages intro; overview "What it is" (Joel's version), speakers block, volunteer and partner previews.

Joel's fifth round (17 Dec 2026): the new 20-page deck and the volunteer application form.

- Deck: the site keeps Sat 13 Feb 2027 (Joel); the new deck still says 6 Feb and is on the sponsor page as is (5.7 MB, 20 pages). Packages follow it: Platinum Partner replaces Headline, each card has the deck's one-line description, its places (2, 4, 5, Open) and how the partner is credited ("Co-presented by", "Sponsored by", "Supported by", "Special thanks"), with the deck's benefits. Hackathon Partner is 1 place with the deck's benefits. Why-partner card 01 follows the deck's wording. The site keeps the hackathon's online dates (11 to 24 Jan 2027), which the new deck leaves out.
- [x] Volunteer application at /scd/volunteers/apply, screen by screen: introduction, six sections, review, confirmation (docs/CONTENT.md has the content, docs/DESIGN.md the look)
- [x] Same rules in the browser and on the server (src/lib/validation/scd-volunteer.ts, with tests): Ghana WhatsApp numbers saved as +233, LinkedIn links cleaned to www.linkedin.com/in/, None of these yet stands alone, conditional questions required only when shown
- [x] New table ScdVolunteerApplication (one per email; the browser's key stops double submissions) and two Site settings: the form switch (off by default) and an optional deadline that replaces 3 Jan 2027
- [x] Dashboard: /admin/scd/volunteers (search, filters, team counts, CSV export) and one page per application (review, placed team, Meetup verification, private notes, delete for admins); changes, exports and deletions are in the audit log
- [x] Teams described as in the form; names are Joel's list (Media, Registration, Ushering, Hospitality, Protocol, Event Management, Technical), so the form's Programme & Activities stays Event Management
- [x] Privacy notice: phone numbers are now collected for volunteer applications, and a section says what the application stores and who sees it
- [x] Live (17 Dec 2026, Joel): migration applied to Neon, the seven team descriptions updated there, the form switched on (deadline left at the default, end of Sun 3 Jan 2027)
- TODO(joel): there is no separate volunteer code of conduct, so the form links the group's code.
- [x] Browser test on a local build (375 by 812, 1366 by 625, light and dark): every screen, errors, Back, Edit, reload, submit, the Meetup branches, duplicate email (409), a repeated submit (saved once), the spam traps, then the dashboard list, search, filters, detail, review, CSV export and sign-in checks. Fixed on the way: /scd/volunteers broke when the form was open (a function passed to a client component), dashboard changes left the public /scd pages stale until their cache ran out (revalidatePath needs the route group), ticked answers kept the order they were ticked in, focus on the first wrong answer, spacing under group questions, Yes and No side by side on phones, "Export these 1"
- Found, not changed: on dashboard and portal pages the CSP blocks the intro script (only the theme script's hash is allowed). Harmless there, as the intro never shows on those pages, but it logs an error on each one


Fix CI (17 Dec 2026, Joel): every job on main had failed for weeks.

- [x] Database job: the schema now declares the default the add_volunteer_teams migration gave VolunteerTeam.updatedAt and VolunteerApplication.updatedAt, so the drift check passes with no change to the live database
- [x] Strict policy (dashboard, portal, sign-in): allows the intro script by its hash beside the theme script's (next.config.ts, src/lib/csp.ts, src/middleware.ts, the unit test and e2e/dev/csp.spec.ts)
- [x] Zod's eval check: z.config({ jitless: true }) in src/instrumentation-client.ts, so the browser reports no violation on pages that load a form's schema
- [x] Stale end-to-end tests: the photo viewer counts the /about photos (15, not 6), the homepage test checks the bootcamp's four session steps, and the home photo strip test is gone with the strip (src/components/site/home/PhotoReel.tsx is no longer used anywhere)
- [x] After the first push the database job passed, race tests included. The policy test then timed out in CI on /about (24 page loads in two minutes; the CI report showed the page, not the request), and its nonce check failed one run in three: it read the live page, where Next adds its error chunk without a nonce, which 'strict-dynamic' allows. Now each page gets 10 seconds to settle and any request still open is printed, the test has five minutes, and the nonce check reads the HTML the server sends. 15 runs in a row pass locally


## Home page section variety and Community menu (18 Dec 2026)

Joel approved the direction from the mockup (review/mockups/home-direction.html). Spec: docs/superpowers/specs/2026-12-18-home-section-variety-design.md.

- [x] Nav data: nav-links.ts describes links and the Community group (Projects, Team, Writing, Resources with tone and line); flatNavLinks() keeps the mobile menu's order; unit test for both
- [x] NavLinks renders the group as a disclosure: click and hover open, Escape, outside click, focus out and route change close; marker on Community when a child page is current
- [x] Who we are: HomeStatement replaces MissionVision on home; MissionVision moves to /about with id="mission"
- [x] What you build here: BuilderPillars as four solid colour tiles with stepped hover
- [x] Photo strip: HomePhotoStrip with twelve From Code to Cloud photos, CSS loop, paused on hover and focus, still under reduced motion
- [x] Programmes: flyer, name, one sentence, three fact cells, steps as one line, formats as a compact row
- [x] Events: NextUp block with HomeCountdown (square tiles), for the earlier of the next event and Community Day while its page is on; nextUp() in lib with tests
- [x] University: facts as solid colour tiles; second paragraph removed
- [x] Builder Portal: example record with participation grid, XP and achievements; cells light in view, all lit under reduced motion
- [x] e2e: update home and nav specs; add Community menu and countdown checks
- [x] Checks: typecheck, lint, unit tests, check:copy; production build at 375, 1280 and 1150 by 530, both themes; read the server log

## Builder portal redesign (18 Dec 2026)

Joel asked for a calmer, more fun portal with fewer things on it, starting from sign-in. Cuts agreed: Cloud lab, study roadmaps, interest picks on home, the getting-started checklist, announcements and recent activity; the member directory stays; onboarding is left for later. Joel chose quests and a monthly board (B) plus the stamp pass (C), with a desktop sidebar. Meetings are about monthly, so challenges and invites carry XP between them. Mockups: review/mockups/portal/d-mix.html and e-pages.html. Spec: docs/superpowers/specs/2026-12-18-builder-portal-redesign-design.md. Plan: docs/superpowers/plans/2026-12-18-builder-portal-redesign.md.

- [x] Pure rules in lib/platform/portal.ts (month bounds, greeting, quests, board ranking, stamp slots) with unit tests
- [x] Reads: currentRecord, monthlyBoard, referralSummary, pastMeetings
- [x] Invites: a friend also counts at their first approved challenge (engine plus a database test); /r/CODE link prefills the code at sign-in and onboarding
- [x] Shell: sidebar with level block at lg, rail at md, top bar and four-tab bar on phones
- [x] Sign-in: typed heading, Google row button, the empty pass assembling
- [x] Home: greeting, quests for this month, monthly board, next meeting ticket with check-in, the stamp pass
- [x] Sessions: ticket for the next meeting, later meetings, past meetings with stamps, rating and materials; session page with stamp, rating, materials and challenge
- [x] Build: Challenges, Projects (yours plus members' with kudos and save) and People tabs; challenge page restyled
- [x] Me: Record (pass, stats, achievements, certifications, history, how XP works), Rewards (balance, invite link and friends, swag goals, pass studio, swag, redemptions), Settings (profile, privacy, appearance, your data)
- [x] Notifications restyled; engine notification links and revalidation moved to the new addresses
- [x] Old addresses redirect in next.config.ts: progress, rewards, profile, challenges, projects, community, lab
- [x] Removed: BuilderPass, XpRing, ActivityCalendar, RoadmapPanel, RewardsStudio, CloudLabClient and three unused reads
- [x] e2e: journeys, boundaries, csp and theme specs moved to the new addresses; tab bar and redirect checks added
- [x] Checks: typecheck, lint, unit tests, database tests, check:copy; every page at 375 and 1280, light spot check
- [x] Phone overflow fix: two-column layouts and form grids get a shrinkable single column below their breakpoint, so a long invite link or name never widens the page (found by the tab bar test with a 16-character code)
- [x] Playwright on a production build (playwright.prod.config.ts, built into .next-review): 138 passed, 0 failed, 32 skipped by design. Under next dev on this laptop the admin journeys, the desktop policy sweep and one theme test run out of time while pages compile (10 to 80 s a page, and pages are dropped after a minute idle); the same tests pass on the build

Still open:

- [ ] Live data: edit the Brought a friend achievement in /admin so its description says a friend counts at a meeting or an approved challenge (the seed only fills an empty database)
- [ ] Swag goals: add REFERRALS achievements in /admin for the swag levels the core team picks (for example 3 friends, sticker pack)
- [ ] Onboarding (/builder/welcome) keeps its old look until Joel wants it redone
- [ ] /builder/check-in keeps its old look; members now check in from the ticket on Home and Sessions
- [ ] The Cloud lab code, the study tracks in roadmaps.ts (COLLAB_TOPICS there is still used) and StudyTrackProgress are no longer shown; delete them in a separate change if Joel agrees

## Sponsorship deck, light version (18 Dec 2026, Joel)

Joel sent the light version of the deck and asked for the tiers and packages to match it, with no place counts on the pages.

- [x] The sponsor page serves the new PDF (6.3 MB, 20 pages); it carries the new date, and nothing under embargo
- [x] Tiers, prices, one-line descriptions, credits and benefits checked against p12 to p17: Supporter now lists a logo and link on the event website, and the sponsor wall and flyers, as two lines
- [x] Place counts removed: no badge on the package cards, no "1 place" on Hackathon Partner, and the intro no longer says places are limited. The speaking-slots line went too, as the deck dropped it
- [x] Contact: the deck's second phone number, 059 189 4386, sits beside the first
- [x] Checks: typecheck, lint, unit tests, check:copy; the sponsor page at 375 and 1280

## Portal on hold, Community Day card, emails and the editor (18 Dec 2026, Joel)

- [x] Commit and push the portal redesign to main (e79a949).
- [x] Portal closed on the live site: /builder, /sign-in and /r/CODE send everyone but admins to /portal, a coming soon page with the newsletter form. `PORTAL_OPEN=true` opens it (src/lib/portal-gate.ts). Local dev and the production test run keep it open.
- [x] Community Day card: six seconds after arriving on any public page, a dialog in the event's identity (ink panel, the event's mark and typeface, petal button, the kit's symbols) invites people to /scd. Bottom sheet on phones. "Not now" keeps it away for three days, a visit to the event pages for a month. Only while the event page is on and the day is ahead.
- [x] Newsletter failure found: no `CONTACT_FROM_EMAIL`, so mail went from onboarding@resend.dev, which Resend only delivers to the account owner. awssbgucc.com is verified, so the sender is now hello@awssbgucc.com. Campaigns go through Resend's batch endpoint (100 per call) instead of five at a time, and the dashboard shows Resend's own reason when it refuses.
- [x] Receipts and team notices: contact form, volunteer team applications and Community Day volunteer applications each send a receipt to the person and a notice to the team inbox, after the response. Newsletter welcome redesigned. Two email identities: the group's and Community Day's (src/lib/email/layout.ts). Newsletter sign-ups send no team notice; the subscriber list is in the dashboard.
- [x] Rich text editor (Tiptap) in place of the Markdown box for posts, newsletters, events, challenges and project write-ups. It still saves Markdown, so pages and emails read old and new texts alike. A "Markdown" view shows the source.
- [ ] Joel: if `CONTACT_FROM_EMAIL` is set in Amplify, change it to an awssbgucc.com address or delete it.
- [x] 19 Dec, Joel: no team email for volunteer applications (both forms); only the applicant gets a receipt. Contact messages still notify the team.
- [x] TikTok (@awssbgucc) in the footer, the contact page and the search profile links. A fixed link in src/lib/site.ts, not a Site settings field, so no migration is needed.
- [x] Blog posts: "Copy link" became a share row: X, LinkedIn, WhatsApp and email with the title and link filled in, copy link, and the phone's own share sheet (reaches Instagram and TikTok, which have no web share link).

## AWS certification practice exams (20 Dec 2026, Joel)

Access granted per certification track (`ExamTrackAccess`), anti-copy and dynamic watermark in both modes, tab-switch and fullscreen tracking with optional strike auto-submit in Exam Mode only, manual editor plus JSON/CSV bulk importer, sample CLF-C02 data in dev fixtures only.

- [x] Schema and migration: `ExamTrack`, `ExamDomain`, `ExamSet`, `ExamQuestion`, `ExamOption`, `ExamTrackAccess`, `ExamAttempt`, `ExamResponse`, `ExamIntegrityEvent` plus enums and `User` relations
- [x] Pure domain logic and tests: AWS exam presets, shuffling and scoring engine (Web Crypto RNG), RFC-4180 CSV/JSON bulk importer, zod validation, server access/grading helpers, 15 unit tests
- [x] Admin dashboard: `/admin/exams` overview, track/domain presets and management, track access management (individual, event check-ins, emails), set editor, question bank editor and bulk importer, cohort/member results and CSV export, attempt integrity audit, member detail section, sidebar link
- [x] Builder portal: conditional Exams nav link, `/builder/exams` hub, server-gated exam runner with anti-copy shield, dynamic watermark, fullscreen/tab-switch tracking, autosave, Practice Mode check-answer, results and domain weakness review, retake reshuffling, member data export summary
- [x] Dev fixtures: sample CLF-C02 track, 4 domains, 10 questions (8 single-choice, 2 multiple-response), access grant for `dev-user-ama` only
- [x] Checks verified: `prisma generate`, `pnpm db:deploy` on Neon (`20261220210000_add_exam_simulator`, 13 migrations up to date), `pnpm build` (93/93 static pages generated), `pnpm typecheck`, `pnpm lint`, `pnpm test` (502 tests across 31 files), and `pnpm check:copy` (0 errors)
- [ ] Not yet run: local `pnpm db:fixtures` (dev fixtures stay local-only, never run on Neon) and live browser walkthrough at 375px and 1280px

## Event registration open across the site (23 Dec 2026, Joel)

Registration for AWS Student Community Day Cape Coast 2027 opened on the event's Meetup page. Every public surface should say so and send people there, until the day ends.

- [x] One link: the dashboard's register link, else the Meetup event page (`scdEvent`, `scdAttend`). After the day, buttons go back to the Meetup group.
- [x] Strip above the header on every public page outside /scd while the day is ahead: the event, the date, days to go, a register link.
- [x] Home: register button in the hero, register on the "Next up" block when it counts down to the day, the Community Day card mentions registration.
- [x] Events page: the day as a featured block with its countdown and register button.
- [x] Community Day card (the six-second dialog): register as its main button.
- [x] /scd: register button in the countdown band, help number under the hero button, the FAQ answer, Event structured data for search with a free offer and the register link, and a description that says it is free.
- [x] Speakers and volunteers pages: register in place of "Join us on Meetup" where the page is only waiting.
- [x] Calendar files carry the register link. Volunteer receipt tells applicants who had not registered how to.
- [x] Dashboard help text says an empty register link uses the Meetup event page. Tests for the link fallback, next up and the receipt.
- [x] Home also shows its Events section when the day is the only thing coming, so the countdown never disappears for want of a group session.
- [x] Checked: typecheck, lint, 530 tests, copy check (0 errors); local preview at 1280 and 375 of home, /events, /about, /scd and the card, no sideways scroll, the strip is two lines on a phone.
