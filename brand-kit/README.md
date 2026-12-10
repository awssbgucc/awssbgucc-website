# AWS Student Builder Group UCC: interim brand kit

Pulled from 26 Brand Asset Generator exports (Dec 2026). Use this until AWS shares the official design kit, then swap the files marked **interim**.

Open `preview.html` in a browser to see everything together.

## What's in here

| Path | What it is | Status |
|---|---|---|
| `tokens/tokens.css` | CSS variables: colors, fonts, cell size, rule color | Colors exact, fonts stand-in |
| `tokens/tailwind.preset.js` | Tailwind preset that reads those variables | Ready |
| `tokens/tokens.json` | Same values as JSON | Ready |
| `logos/sbg-logo-builder-groups-*.png` | **Main logo:** aws + pixel mark + "Builder Groups" wordmark, 718x130px | **Interim**, raster |
| `logos/sbg-logo-builder-group-*.png` | Same lockup, singular "Builder Group" (used on event posts), 693x130px | **Interim**, raster |
| `logos/sbg-logo-standalone.svg` | **Standalone SBG logo:** the 5x5 pixel mark, vector | Exact, final |
| `logos/sbg-profile-picture.svg` / `-1200.png` | Mark on black with 20% padding, for avatars | Exact, final |
| `favicon/` | favicon.ico, icon.svg, 512px icon, Apple touch icon | Exact, final |
| `logos/aws-logo-transparent.png` | aws logo on transparent background, 101x60px | **Interim**, low-res |
| `logos/aws-on-black-150.png`, `aws-tile-white-150.png` | aws logo tiles as they appear in the exports | **Interim** |
| `logos/lockup-*.png`, `stack-*.png` | aws + pixel mark combinations cropped from the exports | **Interim** |
| `glyphs/*.svg` | 12 glyph tiles, traced and averaged across 8 to 14 instances each | **Interim** |
| `components/GlyphTile.tsx` | React glyph tile with any of the 5 accent colors | Ready |
| `components/Brand.tsx` | `PixelMark`, `Chip`, `BrandLockup` | Ready |

## The system, as the exports use it

- **Background is pure black.** No navy, no gradients, no rounded corners anywhere.
- **Square cell grid.** Every layout is divided into square cells (width/8 on square posts, width/16 on 16:9). Cell edges are drawn as 1px `#656871` rules. On the web, one cell is 64px (48px on mobile).
- **Five bright accents:** orange `#FF6200`, green `#6EE750`, blue `#0578FF`, purple `#B052FF`, pink `#FF4D8B`. Their darks (`#A6360D`, `#3B4400`, `#013357`, `#580E98`, `#8F0A3E`) only appear inside the pixel mark. Don't use them for UI.
- **Glyph tiles** are one cell each: a bright square with a black shape. They're stacked in a column on one edge or scattered in a checkerboard with empty black cells between them. Don't put text on them.
- **Chips** are one cell tall, solid, black mono text. White chip for the group name, green or purple for location/campus.
- **Type:** large monospace headlines in white, a plain sans for body text, small mono for labels.
- **Wayfinding:** large mono label, right arrow, 1px rule between rows.

## The logos

**Standalone logo: the 5x5 pixel mark** (`logos/sbg-logo-standalone.svg`). This is the Student Builder Group mark on its own, the one used for profile pictures. It's 25 flat squares, so the SVG is exact, not a trace: rebuilding the 1200px profile picture from it matches the generator export pixel for pixel. Use it for the favicon, avatars, app icons, and anywhere the group needs a compact mark. In React: `<PixelMark size={48} />`.

Rows alternate A, B, A, B, A:
- Row A: `#A6360D #6EE750 #013357 #B052FF #8F0A3E`
- Row B: `#FF6200 #3B4400 #0578FF #580E98 #FF4D8B`

Profile picture layout: black square, mark centered, 20% padding on each side (`logos/sbg-profile-picture.svg` / `-1200.png`).

**Full lockup: aws + pixel mark + "Builder Groups"** (`logos/sbg-logo-builder-groups-*`). Use it in the site header and footer, where the AWS connection should be explicit. The generator only produces it white-on-black, so the `-transparent-dark-bg-only` files have white text and will vanish on light backgrounds. Use the `-on-black` files wherever the background isn't black. Use it at 40px tall or more (`<SbgLogo height={40} />`). The source is 130px tall, so it stays sharp up to about 65px on retina screens.

**Favicons** (`favicon/`): `favicon.ico` (16 to 64px), `icon.svg`, `icon-512.png`, `apple-touch-icon.png` (180px on black). In Next.js App Router, copy `favicon.ico`, `icon.svg` and `apple-touch-icon.png` into `app/` and they're picked up automatically.

## Rules to keep (from the SBG handbook and May 2026 commencement deck)

- Don't present the group as an AWS employee group.
- Don't add text, icons or color changes to the logo or pixel mark, or place anything inside it.
- Add the campus name only the way the generator does it (a separate chip next to the lockup), or by the Brandmarks method once the kit is shared.
- Don't redraw the aws logo. Use the cropped PNG for now and swap in the official SVG.

## Swap list when the official kit arrives

1. `logos/sbg-logo-builder-group*`, `logos/aws-*`, `lockup-*` and `stack-*` → official SVG files. The standalone mark, profile picture and favicons are already exact and stay.
2. `glyphs/*.svg` and the paths in `components/GlyphTile.tsx` → official glyph SVGs (keep the same names so nothing else changes).
3. `--sbg-font-display` and `--sbg-font-body` in `tokens.css` → official font files.
4. Double-check the hex values against the kit's palette.

## Setup in a Next.js + Tailwind project

1. Copy `brand-kit/` into the repo root.
2. Import `brand-kit/tokens/tokens.css` in the root layout.
3. Add `presets: [require("./brand-kit/tokens/tailwind.preset.js")]` to `tailwind.config.js`.
4. Copy `brand-kit/logos/*` to `public/brand/`.
5. Load JetBrains Mono and Inter with `next/font` until the official fonts arrive.
