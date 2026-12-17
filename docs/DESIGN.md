# Design system

References: the AWS Student Builder Group at Georgia Tech site (awssbggatech.com) for structure and restraint, and AWS Builder Center for tone. We take their discipline, not their assets. Read `docs/COMPLIANCE.md` before changing anything here.

## Principles

1. **One idea per section.** A headline, one supporting paragraph, one action. If a section needs two ideas, it is two sections.
2. **Color means something.** Accents mark roles, tags, the live state and the Cape Coast pixel. Everything else is slate and white.
3. **Real or nothing.** Real photos of our people and our sessions. No stock images, no illustrations of people, no placeholder avatars. An empty slot shows an honest "Open role" card, not a fake person.
4. **Built, not generated.** Hard edges, a visible grid, monospace headings. It should feel like a terminal that learnt good manners.

## Tokens

Put these in `src/styles/globals.css` inside Tailwind's `@theme` block. Components reference tokens only, never raw hex.

```css
@theme {
  /* Surfaces */
  --color-bg: #161d26;
  --color-bg-alt: #1a222d;
  --color-card: #1d2630;
  --color-card-raised: #232e3c;
  --color-border: rgb(255 255 255 / 0.07);
  --color-border-strong: rgb(255 255 255 / 0.14);

  /* Text */
  --color-text: #e8ecf2;
  --color-text-muted: #9aa5b4;
  --color-text-faint: #6b7685;

  /* Accents */
  --color-purple: #b460ef;
  --color-lavender: #c4b5fd;
  --color-sky: #8ab8f8;
  --color-cyan: #38d9f5;
  --color-lime: #b8ff3e;

  /* Type */
  --font-display: var(--font-mono-face), ui-monospace, monospace;
  --font-sans: var(--font-sans-face), system-ui, sans-serif;

  /* Radius: small, consistent */
  --radius-sm: 4px;
  --radius-md: 8px;
}
```

The accent values follow the AWS Student Builder Groups visual identity as seen on other groups' sites. **TODO(joel):** confirm the exact hex values against the brand kit in the Leader's Library on Box, and replace them here if they differ. The rest of the system does not change.

### Gradient

One gradient, used in one place: the second line of the hero headline. The pixel map has its own fill, described in its section.

```css
--grad-brand: linear-gradient(90deg, var(--color-purple) 0%, var(--color-sky) 55%, var(--color-cyan) 100%);
```

Never on buttons, cards, borders or body text.

### Accent assignments

| Use | Token |
|---|---|
| Group Leader role label | `--color-purple` |
| Technical roles | `--color-cyan` |
| Events and operations roles | `--color-lime` |
| Community and marketing roles | `--color-lavender` |
| Tag: Bootcamp | `--color-purple` |
| Tag: Build session | `--color-cyan` |
| Tag: Talk | `--color-lavender` |
| Tag: Networking | `--color-lime` |
| Tag: Community Day | `--color-sky` |
| Cape Coast pixel, "Live now" dot | `--color-lime` |
| Focus ring | `--color-cyan` at 2px, 2px offset |

## Typography

| Role | Family | Size (mobile / desktop) | Weight | Notes |
|---|---|---|---|---|
| Hero headline | display | 44 / 80px | 500 | Two lines, tight tracking (-0.02em) |
| Section headline | display | 28 / 44px | 500 | |
| Eyebrow | sans | 12px | 600 | Uppercase, 0.12em tracking, `--color-text-muted` |
| Card title | sans | 18px | 600 | |
| Body | sans | 16 / 17px | 400 | Line height 1.6, max width 62ch |
| Small and meta | sans | 14px | 500 | `--color-text-muted` |
| Code and data | display | 14px | 400 | |

### Font faces

Order of preference:

1. **Amazon Ember Display and Amazon Ember Mono**, self-hosted from the files in the Leader's Library on Box. The SCD Playbook states the program's logos and fonts are provided there and that the primary font is Amazon Ember. Use only the files from Box, never a download from a font site. **TODO(joel):** check the Box folder for licence or usage notes on web embedding. If they allow it, load with `next/font/local`.
2. **Fallback if Ember is not cleared for web:** Geist Mono for display and Geist for body, via `next/font/google`. Both are SIL Open Font Licence.

Either way the faces are exposed as `--font-mono-face` and `--font-sans-face`, so switching is a one-line change.

## Layout

- Container: max 1200px, 24px side padding on mobile, 40px on desktop.
- Section rhythm: 96px vertical padding on desktop, 64px on mobile. Alternate `--color-bg` and `--color-bg-alt` between sections.
- Background grid: a faint 32px square grid (`--color-border` lines) behind the hero only. It ties into the pixel map.
- Breakpoints: design at 375px first, then 768px and 1280px. No horizontal scroll at any width.
- Mobile matters most. Most of our members will open the site from a WhatsApp link on a phone.

## Components

### Navigation

- Sticky, `--color-bg` at 85% opacity with a 1px bottom border. Logo lockup on the left: the SBG logo plus "University of Cape Coast" set underneath, as the program's branding guidance asks.
- Links: About, Events, Team, Partners, Blog. "Community Day" appears only when the SCD page is switched on.
- Right side: a solid white "Join on Meetup" button, plus an outlined "WhatsApp" button.
- Mobile: a full-height sheet with the same links stacked, buttons at the bottom.

### Buttons

| Variant | Look | Use |
|---|---|---|
| Primary | White fill, `--color-bg` text, 4px radius, arrow icon right | One per section, the main action |
| Secondary | Transparent, 1px `--color-border-strong`, white text | Second action |
| Text | Underline on hover, `--color-text-muted` | Inline links |

Height 44px minimum (touch target). Hover: primary goes to 90% white; secondary border goes to `--color-text-muted`. No glows, no scale, no gradient.

### Tag pill

Rounded full, 12px text, 1px border in the tag's accent at 40% opacity, text in the accent, background at 8% opacity. Optional 12px icon on the left.

### Event card

`--color-card`, 1px border, 8px radius, 24px padding. Top row: tag pill and date in small meta text. Then title, two-line summary, and a meta line (venue or "Online", time). Past events show attendance ("41 attended") when it is recorded. Hover: border goes to `--color-border-strong`. Nothing else moves.

### Team card

Square photo (1:1, `object-cover`, 8px radius, greyscale at 15% that clears on hover), then the role label in its accent color, name in white, programme and level in muted text. An unfilled role renders as a dashed-border card with a plus icon, the role name and "Open role".

### Stat block

Large display-font number, small muted label under it. Used in a row of three or four on the home page. Only real numbers; if a value is missing, the block does not render.

### Partner logo

Logos sit in a row on `--color-card` tiles, rendered in white at 70% opacity, full color on hover. Each links to the partner. Logos are uploaded as transparent PNG or WebP.

## The pixel map (signature element)

A pixel rendering of Ghana with Cape Coast lit up. The grid is pre-generated in `assets/pixel-map/ghana.json` (24 columns by 35 rows, `#` for land, `.` for empty). `capeCoast` gives the lit cell. Regenerate with `scripts/generate-pixel-map.mjs` if the density changes. `assets/pixel-map/ghana-preview.png` shows the raw output.

### Rendering

- An inline SVG component `<PixelMap />`, server-rendered from the JSON. No canvas, no client JS needed for the static state.
- Each land cell is a square with a 2px gap. Cell size is set by the container width.
- Fill: interpolate per row from `--color-purple` in the north, through `--color-lavender`, to `--color-sky` on the coast. **Not cyan.** Cyan sits too close to lime, and the coast is exactly where the lime marker lives, so the marker disappears against it. There must be no visible banding between rows.
- Land cells render at 70% opacity. Texture: roughly 1 in 9 land cells at 50%, chosen by a fixed seeded hash of the row and column, so it looks the same on every load and on server and client.
- `assets/pixel-map/ghana-preview.png` and `ghana-preview-small.png` show the target look at desktop and mobile size. Match them.

### Cape Coast marker

The marker must be obvious at a glance on a phone. It is built from pixels, not blur, so it stays crisp and fits the style.

1. **The cell:** `--color-lime` at full opacity.
2. **Halo:** the 8 neighbouring cells, land cells only, drawn in `--color-lime` at 40% instead of their gradient colour. Never draw halo cells over the sea.
3. **Pulse ring:** a 2px `--color-lime` square outline centred on the cell. It grows from the 3 by 3 block to the 5 by 5 block while fading from 70% to 0, over 1.8s, repeating every 3s.
4. **Leader line and label:** a 2px lime line from the ring's right edge, out past the map's right edge, to a label in the display font. Line 1 `CAPE COAST` in lime, bold. Line 2 `5.10 N  1.25 W` in `--color-text-muted`. On screens under 480px wide, the label sits under the map, centred, and the leader line is dropped.

### Motion

- On first view, cells fade in row by row from north to south over about 900ms. Then the marker cell flashes once and the pulse ring starts.
- Under `prefers-reduced-motion: reduce`: no fade-in and no pulse. The ring shows static at its 5 by 5 size, 70% opacity.

### Placement

- Hero only: right column on desktop, below the buttons on mobile at 80% width.

## Pixel art: UCC crest and SBG chip

Two more grids share the same renderer (`<PixelGrid />`, the general version of `<PixelMap />`). Both JSON files have a `palette` map from cell letter to colour, and a `grid` of strings.

| Asset | File | Size | Colours |
|---|---|---|---|
| UCC crest | `assets/pixel-art/ucc-crest.json` | 37 by 44 | The crest's own red, blue, yellow and white. Never recolour it into the site palette. |
| SBG chip | `assets/pixel-art/sbg-chip.json` | 9 by 9 | The logo's purple only |

Previews: `ucc-crest-preview.png` and `sbg-chip-preview.png` in the same folder.

### UCC crest

- Placement: the About section, beside the copy, at roughly 240px wide on desktop and 160px on mobile. Caption under it in small muted text: `University of Cape Coast`.
- Motion: cells fade in top to bottom once on first view, like the map. Nothing loops.
- Alt text: "University of Cape Coast crest in pixel art".
- **Gate:** render it only when the `uccCrestApproved` setting is on, which defaults to off. Until then, About shows the copy alone. See `docs/COMPLIANCE.md`.

### SBG chip

Retired on 10 Dec 2026. The 404, the admin sign-in and About now show the standalone pixel mark from the new kit (see New SBG identity below). The grid file stays only as a fixture for `grid.test.ts`.

### Later additions (not in v1)

- A pixel take on a UCC landmark, such as the Sam Jonah Library. Generate it with `scripts/pixelate-image.py` from a photo the group owns, then hand-tidy the grid.

## Motion in general

- Durations: 150ms for hover states, 250ms for reveals.
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Section content may fade up 8px once on first view. No parallax, no scroll-jacking, no marquee text.
- Everything respects `prefers-reduced-motion`.

## Accessibility

- Text contrast at least 4.5:1 against its background. Muted text on `--color-card` must still pass. Check it.
- Every interactive element is reachable by keyboard and shows the cyan focus ring.
- Every pixel grid has `role="img"` and an `aria-label`. The map's label is "Map of Ghana with Cape Coast highlighted".
- Team photos have alt text with the person's name and role.
- Respect `prefers-reduced-motion` everywhere.

## Admin dashboard look

The dashboard uses the same tokens but no signature elements. It is a work tool:

- Left sidebar navigation, content area on `--color-bg-alt`.
- Tables for lists, with status pills (Draft in muted, Published in lime).
- Forms in a single column, 640px max width, labels above fields, help text under them.
- Destructive actions are red text buttons (`#f87171`) behind a confirm step built in the page, never a browser `confirm()` dialog.

## Changes, 5 Nov 2026

Joel asked for the design to go further when the builder portal was added. These override the sections above where they differ.

### Typography roles

| Role | Face | Notes |
|---|---|---|
| Hero headline | Mono | Unchanged, the signature line |
| Section headlines (`.type-section`) | Sans, 600, -0.02em | 28 / 40px. Faster to read than mono at this size |
| Labels, dates, times, venues, counts, codes (`.type-label` and `font-display`) | Mono | Mono now means "a recorded fact" |
| Eyebrows | Mono, uppercase, muted | Via `.type-label` |
| Body | Sans | Unchanged |

### Layout

- Editorial home: hero, next session strip, recorded numbers (only when more than one is real), About on a 5 and 7 split, programmes as rows with their next or latest session, the last session with photos, member projects, team, partners, benefits as a definition list, and a closing block with the portal.
- Lists of dated things are rows with a mono date column (`EventRow`, `DatedRow`), not card grids. Cards are for objects: a project, a reward, a person.
- Every list has an empty state (`EmptyState`): a mono label, one plain line, and the next action.

### The pixel map

- Phones show the southern 16 rows, so the lit Cape Coast cell and its label are on the first screen. From 768px the whole country shows. From 1280px the map's height is capped by the viewport height, so the marker stays above the fold on short laptop screens.

### The portal

- Same tokens and type as the public site, in both appearances (see Appearance, 17 Nov 2026).
- Desktop: a 256px left sidebar grouped Build, Record, Community, with the member's initials and handle at the bottom. Phones: a top bar and a five-item bottom bar (Home, Sessions, Check in, Challenges, More), with More opening a full sheet.
- Profile customisation is built from tokens only: banners (`.banner-*` in globals.css), accent colours, frames and titles. No photos of members.
- Motion: a 250ms fade-up on each portal view, a single lime flash on a successful check-in, nothing under reduced motion.

### New components

`EmptyState`, `Badge` and `StatusBadge`, `Progress`, `Avatar`, `Stat`, `ParticipationGrid`, `ActivityCalendar` in `src/components/ui/`; `EventRow`, `EventBrowser`, `ProjectCard`, `ProjectBrowser`, `Gallery` in `src/components/site/`; the portal shell and `Panel`, `PageTitle`, `DatedRow` in `src/components/builder/`.


## Public editorial revision, 10 Nov 2026

The complete redesign request supersedes earlier public composition restrictions. The hero is photographic with large sans type. The Ghana map supports the About section. Programmes use a large bootcamp panel and smaller build-session and talk treatments. Community photography uses a static staggered grid. Event artwork is contained to preserve text. Public layout rules are scoped in public.css, preserving portal and admin density. Existing brand tokens remain unchanged.

Geist Sans and Mono are self-hosted using the unmodified Latin WOFF2 files bundled with Next.js 15.5.28, with the upstream SIL OFL licence retained in public/fonts. This removes the build-time Google Fonts dependency. The archive's Amazon Ember binaries are not used.

## Build grid redesign, 11 Nov 2026

Supersedes the 10 Nov editorial revision for the public site. Reasons and the two rejected directions are in `docs/research/CREATIVE_DIRECTION.md`. Assets and conflicts are in `docs/research/ASSET_INVENTORY.md`.

- **System.** The official SBG grid: hairline cells on Grey 850, solid blocks in the programme palette, stepped like the official virtual backgrounds. The Ghana map is the same grid at a smaller scale.
- **Tokens.** Added `--color-sbg-purple` #ad5cff, `--color-sbg-mint` #00e582, `--color-sbg-blue` #42b4ff, `--color-sbg-magenta` #ff57e9 from the brand kit SVG fills. `--color-purple` and `--color-logo-purple` now equal official Purple; `--color-lime` now carries official Mint, so live and next states (map marker, check-in, current page) use the brand colour across site, portal and admin. Amber is not a token (COMPLIANCE rule 10).
- **Colour meanings.** Mint: now or next. Purple: the programme, bootcamp. Blue: talks and learning. Magenta: build sessions and projects. Blocks carry Grey 850 text.
- **Logo.** Official chip (Purple) and white wordmark from `public/brand/`, with "University of Cape Coast" in Geist Mono beneath. The pixel chip trace is no longer used.
- **Type.** Geist Mono for headings and facts, Geist for reading. Headlines are large and tight (-0.045em to -0.065em).
- **Icons.** The 11 official pixel icons, drawn from `assets/pixel-art/sbg-icons.json` by `SbgIcon`, in palette colours only. lucide-react stays for interface arrows and controls.
- **Motion.**
  - Hero lines rise and the hero grid builds cell by cell in steps.
  - Scroll reveals come in three kinds: rise, a stepped mask for images, and staggered children.
  - Staircase blocks grow in steps.
  - Bootcamp story panels widen on hover.
  - The explorer's panel and icon rebuild when its tab changes.
  - The mobile menu opens and closes in steps.
  - The header compacts on scroll, where scroll-driven animation is supported.
  - The map ring pulses three times, then stops.
  - Everything is CSS plus `RevealObserver`, one IntersectionObserver; no animation library. Under reduced motion nothing is hidden or moving.
  - Superseded on 13 Nov 2026 by `docs/MOTION_SYSTEM.md`: still no animation library, now with view transitions, scroll-driven CSS and one canvas. Read that file before adding motion.
- **Rules kept.** No glow, gradients on text, floating blobs or lift-on-hover. Cards respond with a border change, an image scale or a growing corner block, never a shadow.

## Appearance, 17 Nov 2026

Supersedes "Dark first" and "No light theme" above. The site has two appearances: **dark**, the approved baseline, and **light**, designed to sit beside it as the same identity on paper. Joel approved the plan, the palette, the Grey 850 wordmark and the surfaces that stay dark (`tasks/todo.md`, Light and dark appearance).

### How a visitor chooses

- Three options: **System** (the default on a first visit), **Light** and **Dark**.
- System follows the device's `prefers-color-scheme` and updates live when the device switches.
- Light and Dark are kept in `localStorage['sbg-theme']` in that browser only; choosing System removes the key. Never stored in the database.
- The choice holds across the public site, the Builder Portal and the dashboard, across refreshes and later visits, and across tabs.
- Without JavaScript the light values still apply through a `prefers-color-scheme: light` media rule; with no device preference the site is dark.

### How it works

- `src/lib/theme.ts` holds a small script that the root layout inlines in `<head>`. Before the first paint it sets `<html data-theme="dark|light">` (what shows) and `data-theme-pref="system|light|dark"` (what was chosen). Only `<html>` carries `suppressHydrationWarning`.
- The CSS reads only those attributes. No component checks the theme.
- `src/styles/globals.css` keeps the dark values in `@theme`, exactly as before. One block, `:root[data-theme='light']`, redefines the tokens for light; a copy of it sits in the no-JavaScript media rule. `src/lib/theme.test.ts` fails if the two copies differ, if a light token has no dark value, or if a light value drops below the contrast targets.
- Switching eases colour, background, border, fill and stroke for 150ms, only while `data-theme-switching` is on `<html>` (200ms), and not at all under reduced motion. Nothing else animates.
- Browser chrome: one `theme-color` per `prefers-color-scheme`.

### Token roles

Every role below has the old dark value in dark, so the dark theme renders as before.

| Role | Token | Dark | Light |
|---|---|---|---|
| Page | `--color-bg` | #161d26 | #f4f2ed paper |
| Alternate band, admin and portal content | `--color-bg-alt` | #1a222d | #ebe8e1 |
| Card | `--color-card` | #1d2630 | #fbfaf7 |
| Raised surface | `--color-card-raised` | #232e3c | #ffffff, the only pure white surface |
| Hairline / strong border | `--color-border` / `--color-border-strong` | white at 7% / 14% | Grey 850 at 11% / 22% |
| Body text | `--color-text` | #e8ecf2 | #1f2731 |
| Headings and strongest text | `--color-text-strong` | #ffffff | #161d26 |
| Secondary text | `--color-text-muted` | #9aa5b4 | #525c69 |
| Non-text only | `--color-text-faint` | #6b7685 | #7d8591 |
| Primary button and its text | `--color-primary` / `--color-on-primary` | white / Grey 850 | Grey 850 / white |
| Focus ring | `--color-focus` | #38d9f5 | #00657a |
| Inputs | `--color-input` / `--color-input-border` | #161d26 / white at 14% | #ffffff / #7d8591 |
| Header | `--color-nav` | Grey 850 at 94% | paper at 94% |
| Hairline grid, hover, press, pending tints | `--color-grid-line`, `--color-hover-tint`, `--color-press-tint`, `--color-pending-tint` | white at 5%, 2.5%, 8%, 16% | Grey 850 at 6%, 3.5%, 6%, 12% |
| Overlay | `--color-overlay` | black at 60% | Grey 850 at 40% |
| Success / warning / error | `--color-success` / `--color-warning` / `--color-danger` | mint / sky / #f87171 | #00683f / #2b5fae / #b42318 |
| Grey 850, both themes | `--color-grey-850` | #161d26 | #161d26 |

Warning uses the sky tone of "Changes requested". There is no orange (COMPLIANCE rule 10).

### Colour in two tiers

1. **Brand fills** (`--color-sbg-orange`, `-green`, `-blue`, `-purple`, `-pink`) never change. Blocks, the staircase, the next-session block, swatches, glyph tiles, chips, pixel icons, the brand strip and the pixel mark look the same in both themes. Text on them is always `--color-black`.
2. **Role colours** (`--color-lime`, `-purple`, `-lavender`, `-sky`, `-cyan`, `-blue`, `-pink`, `-orange`) are for text, lines up to 2px and small marks up to 12px: tags, badges, labels, the nav marker, live dots, bullets, board traces and outlines, participation cells. In dark they are the kit colour (blue and purple lifted one step to pass 4.5:1 on black); in light they deepen.

So green still means "here and now" in both themes: kit green on the blocks, deep green (#356f26) where it is text or a small mark on light. The board's `--tone` fills blocks and `--tone-line` draws traces and outlines.

### Light palette and contrast

Neutral light grey (#f5f5f5) and black ink, the light counterpart of the kit's black. Hairlines are black at low opacity. Cards differ from the page by surface, not by shadow; there are no card shadows in either theme.

Measured (and enforced by `theme.test.ts`):

- **Text and role colours:** 4.5:1 or better on every surface and on their own 8% tint, in both themes.
- **Interface edges:** the primary fill, input borders and focus ring are 3:1 or better on every surface, in both themes.
- **Brand fills:** black on any fill is at least 5.14:1 (blue is the lowest; orange 7.0, purple 5.5, pink 6.7, green 13.2).

### Logo

Superseded on 10 Dec 2026 by the New SBG identity section: the transparent lockup on dark, the on-black lockup on light, both in the markup behind `.only-dark` and `.only-light`.

### Surfaces that stay dark

The photo viewer, text set on photographs (hero captions, the About photo caption, project story captions) and the projector check-in view keep the dark tokens on a light page:

- In CSS they are listed in the dark scope rule in `globals.css`.
- In markup, `data-theme="dark"` on an element does the same.

The check-in QR code keeps a white background with its quiet zone in both themes.

### Pixel art in light

- **Map:** the row colours come from the role tokens, so the map is purple to blue on paper.
- **Cape Coast cell:** kit green with a 1px black outline in light only (`--marker-outline`). The halo, ring and label use deep green.
- **Crest and pixel mark:** their own colours, unchanged.

### The selector

- **Component:** `ThemeSelector` in `src/components/ui/`, with three options (Monitor, Sun and Moon icons).
- **Semantics and keyboard:** a radio group with `aria-label="Appearance"`. Arrow keys, Home and End move and choose, and only the chosen option is in the tab order.
- **Chosen state:** a solid block, so it reads by shape as well as colour. CSS draws it from `data-theme-pref`, so it is right before hydration.
- **Compact form:** 36px icon buttons.
  - In the public header from 1280px it is positioned just left of the actions, outside the flex layout, so the links keep the place they had before.
  - Member sign-in: the top-right corner of the sign-in column. Dashboard sign-in: the top-right corner of the page. Onboarding on phones: beside the step count.
  - `AppearanceRow` adds the "Appearance" label in the portal rail, the dashboard sidebar and the onboarding side column.
  - Every placement was chosen so nothing that existed before moves in the dark theme.
- **Labelled form:** 44px with words, in the public phone menu and the portal's More sheet.
- **Without JavaScript:** hidden.

### Rules for new components

- Use role tokens. Never `text-white`, `bg-white` or a raw `rgb()` for something that should follow the theme; literal white is for the QR code only.
- Text and thin lines take role colours; large fills take brand colours with black text.
- A new tint or translucent surface needs a token with a dark value equal to what dark uses today, and a light value in the light block (both copies).
- Content over a photograph goes in the dark scope.
- Check every new screen in both themes at 375 and 1280 before calling it done.

## New SBG identity, 10 Dec 2026

AWS rolled out a new Student Builder Groups identity. Joel supplied the interim kit in `brand-kit/` (from Brand Asset Generator exports) and asked for it to be applied fully: where an older rule in this file or in COMPLIANCE.md disagrees with the kit, the kit wins. This section supersedes the palette, logo and chip notes above.

### What is final and what is interim

| Piece | Status | Where it lives |
|---|---|---|
| Standalone 5x5 pixel mark | Final | `public/brand/sbg-logo-standalone.svg`, drawn exactly by `<PixelMark>` from `PIXEL_MARK_ROWS` |
| Profile picture | Final | `public/brand/sbg-profile-picture-1200.png` |
| Favicons | Final | `src/app/icon.svg`, `favicon.ico`, `apple-icon.png` |
| Palette | Final | `@theme` in `globals.css`, mirrored in `BRAND_HEX` for canvas, email and the share image |
| aws + pixel mark + "Builder Groups" lockup | Interim, raster | `BRAND.lockup` and `BRAND.lockupCells` in `src/lib/brand.ts` |
| Glyph tiles | Interim, traced | `src/lib/brand-glyphs.ts` (same names as the kit's files) |
| Fonts | Interim | Geist Mono and Geist, loaded in `layout.tsx` |

When the official kit arrives: replace the files and paths named in `src/lib/brand.ts` and `brand-glyphs.ts`, keep the names, and swap the fonts in `layout.tsx`. Nothing else should need to change.

### Palette

- **Dark is pure black** (#000000) with neutral steps for raised surfaces (#0a0a0b, #111113, #19191c). Rules are the kit's #656871.
- **Light** is the neutral counterpart: #f5f5f5 page, white cards, black ink.
- **Five brights,** each with one meaning across the site: orange (Community Day, warnings, changes requested), green (now or next, success), blue (talks, links, focus), purple (bootcamps), pink (build sessions).
- **Darks** (#a6360d, #3b4400, #013357, #580e98, #8f0a3e) appear only inside the pixel mark.
- Nothing is rounded: the radius tokens are all 0, and there are no pills.
- No gradients. The one multi-colour element is the **brand strip**: the five brights in pixel-mark order as 4px hard-edged bands (`.brand-strip`, `--brand-strip`), on the hero frame, the contact panel, the portal rail and the pass.

### Logos

- **Header:** below 640px the standalone pixel mark fills one header cell, the way Builder Center sets it, with a "UCC" chip; from 640px the lockup (40px) with the campus as a separate green chip beside it, the way the generator adds it. The chip reads "UCC" where space is tight (below 640px, and 1280 to 1535px), "University of Cape Coast" elsewhere.
- **Light backgrounds:** the on-black lockup (its own black plate) or the standalone pixel mark. Never the transparent lockup.
- **Footer:** always dark (`data-theme="dark"`), opening with the brand row the exports close on: lockup cells, a white "Student Builder Group" chip and the green campus chip, then a glyph column from 1024px.
- **Portal, dashboard and sign-in:** `BrandMark`, the lockup with a label chip under it.
- **404, admin sign-in, About:** the standalone pixel mark.
- Never add anything inside the lockup or the mark, and never recolour or stretch them. The lockup never moves. The mark may move only as its squares appearing and disappearing in place (see Motion below).

### Chips

One cell tall (`--chip-h`, defaulting to the cell), solid fill, black mono text, no radius. White (`primary`) for the group name, green for the campus, other brights only where the colour carries its meaning. Component: `Chip` in `src/components/ui/brand/`.

### Glyph tiles

One cell each: a bright square with a black shape, never with text. Stacked in a column on an edge or set in a checkerboard with empty cells between them.

- **Event types:** bootcamp spark on purple, build session link on pink, talk split-d on blue, networking trio on green, Community Day five-dots on orange (`TAG_GLYPH`, `TAG_TONE` in `tone.ts`). They replace the old pixel icons in event rows, the staircase and recent events.
- **Edges:** a five-tile column beside the hero photo (from 1024px) and in the footer head; a checkerboard in the page intro and the phone menu.
- Old pixel icons stay where they name a subject (the discipline explorer, the builder pillars).

### Share image

`opengraph-image.tsx` uses the system: black, 75px cells with rules, the brand row along the top, a glyph column down the right edge and a mono headline. Colours come from `BRAND_HEX`, because CSS variables are not available there.

### Motion and signature moments (10 Dec 2026)

Joel asked for the identity to move, with Builder Center (builder.aws.com) as the reference: mono type, the mark filling a header cell, solid states, a sense of things being built. Everything below is stepped (`steps()`), so it reads as pixels and never as a smooth glow, and nothing moves under reduced motion.

- **Pixel mark** (`PixelMark motion`): `hover` ripples the squares corner to corner; `build` assembles them once; `loop` builds and clears them for waiting states. Squares only appear and disappear in place, so the mark itself never changes.
- **First-visit intro** (`IntroCurtain`, `INTRO_SCRIPT`): on black the mark builds, "AWS Student Builder Group / UCC" types in, the brand strip fills in five steps, then five columns lift away in pixel-mark order trailing their colours. About 1.7 seconds, once per browser session, never on the portal, dashboard, sign-in or the Community Day pages, CSS only, never takes a click. The hero waits for it before its own entrance.
- **Route changes:** the next page paints over the last in eight rows (`route-cells`) while the old one dims; the header stays put. While a route is on its way the brand strip fills across the top of the window (`RouteProgress`). No route-level `loading.tsx` (see tasks/lessons.md).
- **Reading progress:** the brand strip along the header's bottom edge uncovers as the page scrolls, where scroll-driven animation is supported.
- **Hero:** a green block cursor after the headline blinks a few times; the glyph column builds in cell by cell, then turns one tile over every 2.6 seconds like a split-flap board (`GlyphColumn`); the hairline grid lights under the pointer in the five brights (`BuildField`).
- **Ticker:** a one-cell band under the hero carries the five event types as glyph tiles and mono labels, drifting left, pausing on hover.
- **Wayfinding rows** (`WayRows`): the closing section lists the ways in as the kit does, with a glyph tile, a large mono label, an arrow and 1px rules. Hover or focus fills the row with its colour in eight steps and turns the text black, so the tile melts into the row.
- **Buttons:** fills wipe in six steps instead of smoothly.
- **Section heads (every page):** the label types in, then the title, left to right in steps; the aside rises after.
- **Page intros (every inner page):** label and title type in on arrival, the green cursor blinks a few times, and the brand strip draws along the rule.
- **Event rows:** hover or focus fills the row with its event colour in eight steps and turns the text black, the same grammar as the wayfinding rows; the glyph tile turns over.
- **Team cards:** cards build in one after another; hover builds the role colour along the foot of the portrait. No lift, no glow.
- **Footer:** the glyph tiles build in cell by cell when the footer comes into view.
- The pixel mark is drawn with the kit's hex values, never CSS variables, and the theme block is `@theme static` so production keeps every token.
- The intro is hidden unless its animation is running, and `IntroDismiss` removes it after two seconds whatever the browser does.

### The UCC crest in the header

Considered and declined (10 Dec 2026). The lockup is one piece and nothing is swapped into it; the crest does not read at header size and clashes with the square-cell system; and it is the university's mark, already gated on their approval. The campus stays a chip. The pixel crest can take a cell in About or the footer once UCC approves.

## AWS Student Community Day identity, 15 Dec 2026

The AWS Student Community Day pages (`/scd`, `/scd/speakers`, `/scd/volunteers`, `/scd/sponsor`) wear the event's own identity, from the kit the event's designer made. The group's header stays (with the event's mark and menu) and so does the footer, so a visitor always knows whose event it is. Styles live in `src/styles/scd.css`, scoped to `.scd` and to the header on those pages.

- **Type:** Mona Sans, one variable file (weight 200 to 900, width 75 to 125%) in `public/fonts/scd/`, loaded with `next/font/local` in the `/scd` layout. Headings, session titles and big numbers set it expanded (112.5%) at weight 800, in sentence case, tight (-0.03em); body text is the normal width. Joel turned down Antonio and DM Sans on 15 Dec 2026; Mona Sans was picked from samples on the real headings over Hubot Sans, Funnel Display, Unbounded and others. Its licence (OFL, beside the file) reserves the name "Mona", so the file is the unmodified release, only converted to WOFF2 (171 KB), never subset. It has no cedi sign, so "GH₵" falls back to the system face.
- **Colour:** the kit's five colours: orange #ff9900, green #00e582, blue #42b4ff, purple #ad5dfe, pink #ff57e9, with ink #161d26. Blue leads (buttons, the accent line of each heading). Fills carry ink type. On the light page, text in a kit colour uses a darker shade (`--tone-text`), because the kit's own values are under 4.5:1 there. The night surface is #0a0e13, the light surface #eef4f9.
- **Tokens:** `.scd` remaps the role tokens with `light-dark()`, so shared components (agenda, team cards, partner tiles) take the event's look without their own rules, and System, Light and Dark all work.
- **The petal:** three round corners and one 6px tip, taken from the mark. Buttons, photos, panels, speaker frames and the FAQ toggles use it. The countdown tiles point their tips at the centre, in the mark's order: purple, orange, green, blue.
- **Symbols:** the kit's nine symbols (`src/lib/scd-symbols.ts`), each standing for one part of the day: sunrise for the keynote, sea for the focus sessions, petals for the panel, flower for the hackathon, palm for networking, rings for the people in the room. The row of nine sits under the hero, as the flyers set it, and closes the phone menu.
- **Page order:** the hero is centred and, on screens wider than tall from 760px, it is the first screen: it fills the window under the header, and its type and spacing follow the window's height too, so a short laptop screen (about 530px under the browser's bars) still shows the name, the facts, the buttons and the skyline together (Joel, 16 Dec 2026). The event's full name on three lines (the AWS logo, "Student Community Day", then "Cape Coast" in blue; COMPLIANCE.md rules 2 and 8), one line on what it is, the theme state, date, time and venue in one ruled row, and the way in. There is no status chip above the name (Joel, 15 Dec 2026). Under it, five photos from From Code to Cloud as petals, tips toward the middle photo, each on an offset petal of one kit colour (from 900px a row with the middle photo largest and the outer two lower; on phones the middle photo first, then two by two). The middle is always the group photo; the four side cards take turns through the 22 photos Joel picked, and a photo is never on two cards at once (`ScdGallery`). The countdown comes next as its own band, with the calendar buttons. Then what it is (Joel's copy, heading beside the text), the programme, the hackathon (pink panel), speakers, volunteers (blue panel), partners, questions, and a closing band, centred, that stays dark in both appearances.
- **Facts row:** the date, time and venue (and each inner page's facts) sit on a raised surface with a strong border, each fact under a strip of its kit colour (orange, blue, green in turn) with its label in that colour and the value large and bold. Joel found the old row on the page colour hard to read against the skyline (17 Dec 2026).
- **Volunteer perks:** the volunteer page's head shows what every volunteer gets as four tiles in kit colours, each with a lucide icon on a petal of its colour (crew headset, T-shirt, meals, certificate): one row from 760px with the icon beside the words, two by two on phones. Not a sentence in the intro (Joel, 17 Dec 2026).
- **Inner pages:** each head is centred over the skyline: the page's symbol, the title, the intro, a ruled row of facts (speakers: date, time, venue; volunteers: how many people, teams, the closing date; sponsors: expected attendance, the day, the lowest package) and the way in. There is no trail; the header's event menu shows where you are (Joel, 16 Dec 2026). Until a speaker is published, `/scd/speakers` says "Speakers will be announced soon." and shows the four parts of the day that have speakers (keynote, focus sessions, panel, hackathon judges) as cards in their kit colours, marked "Announced soon"; no placeholder people. Volunteer teams are petal cards in the kit's colours in turn with the number of people large (an odd number of teams gives the first two columns, so the grid ends full). The sponsor page's reasons to partner are six numbered petal cards.
- **Volunteer application:** `/scd/volunteers/apply` is one card, one screen at a time (Joel, 17 Dec 2026): an introduction, six sections, a review, the confirmation. A progress bar of seven strips in kit colours sits above the card, with "Step n of 7"; each section's heading carries its letter on a petal of its colour, as the "What we will ask" cards do. Built for a phone first: 16px inputs so phones do not zoom, every choice a tile at least 52px tall with the real radio or checkbox inside, single column on phones and two columns of tiles from 560px, Back and Continue side by side at the foot. Errors sit under their own question in red with an icon, and a line at the top of the card says how many answers need attention; the first one gets focus. Written answers show a live count against their limit. The programme field is a searchable list (type to narrow it, arrow keys and Enter, Other at the end). Nothing animates between screens; the new screen starts at its heading. The organisers' test mode shows a dashed orange note above the card.
- **Skyline:** Cape Coast in outline behind the hero and every inner page head, in the flyers' line style: Cape Coast Castle on the left, Fort William's lighthouse on its hill on the right with its light out to sea, palms and the sea between, clouds and birds above (`ScdSkyline`, drawn by hand on a 1600 by 560 grid). It is faint (20%), full width up to 1600px, and its buildings are filled with the page colour so lines behind them stay hidden. In the hero on wide screens it stands on the bottom edge of the first screen, its towers beside the name; on tall tablets it rises behind the facts and buttons; on phones it stands under the buttons. On inner pages its ground line sits on the rule under the head. Facts rows and outline buttons take the page colour so the lines never run through text.
- **Theme:** until the theme is unveiled the hero shows a loader with "Theme announcement coming soon". The theme lives only in Site Settings and never in the repository.
- **Motion:** soft, unlike the group's stepped motion: the heading rises line by line, the skyline fades in, the photos rise in one after another, the symbols pop in. Every 3.6 seconds one side photo fades to the next (0.9 seconds, only once the new photo has loaded). The photos hold still while the pointer is on them, while the gallery is off screen or the tab is hidden, and after "Pause the photos" is pressed (WCAG 2.2.2). None of it runs under reduced motion, and the pause button is hidden there. The group's first-visit intro does not play on these pages, because visitors arrive from the event's flyers.
