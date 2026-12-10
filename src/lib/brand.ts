/**
 * The one place that says which brand files the site uses (new SBG identity, Dec 2026; source in brand-kit/).
 *
 * Status:
 * - final: exact, from the kit, stays when the official design kit arrives.
 * - interim: traced or cropped from Brand Asset Generator exports. When AWS shares the official kit, replace the file
 *   in public/brand (or the paths in src/lib/brand-glyphs.ts) and update the entry here; nothing else changes.
 *
 * Fonts are interim too: Geist and Geist Mono stand in, loaded in src/app/layout.tsx as --font-sans-face and
 * --font-mono-face. Swap those two files for the official faces.
 */

type Raster = { src: string; width: number; height: number };

export const BRAND = {
  /** aws + pixel mark + "Builder Groups". White lettering, so the transparent file is for dark surfaces only. */
  lockup: {
    status: 'interim',
    alt: 'AWS Builder Groups',
    onDark: { src: '/brand/sbg-logo-builder-groups-transparent-dark-bg-only.png', width: 718, height: 130 } satisfies Raster,
    onBlack: { src: '/brand/sbg-logo-builder-groups-on-black.png', width: 718, height: 130 } satisfies Raster,
  },
  /** aws + pixel mark, two cells side by side, as the exports open their footer row. On black. */
  lockupCells: {
    status: 'interim',
    alt: 'AWS Student Builder Groups',
    onBlack: { src: '/brand/lockup-aws-pixelmark-on-black-300x150.png', width: 300, height: 150 } satisfies Raster,
  },
  /** The standalone 5x5 pixel mark. Drawn as SVG by <PixelMark />; this file is the same mark for img and metadata use. */
  mark: { status: 'final', src: '/brand/sbg-logo-standalone.svg' },
  /** Mark on black with 20% padding, for avatars and social profiles. */
  profilePicture: { status: 'final', src: '/brand/sbg-profile-picture-1200.png', width: 1200, height: 1200 } satisfies Raster & { status: string },
  /** Glyph tile shapes: src/lib/brand-glyphs.ts. */
  glyphs: { status: 'interim' },
} as const;

/** The five kit accents, in the column order of the pixel mark. Brights fill tiles and chips; darks live only in the mark. */
export const BRAND_TONES = ['orange', 'green', 'blue', 'purple', 'pink'] as const;
export type BrandTone = (typeof BRAND_TONES)[number];

/** The pixel mark: rows alternate A, B, A, B, A. Each entry names a --color-sbg-* token. */
export const PIXEL_MARK_ROWS: readonly (readonly (keyof typeof BRAND_HEX)[])[] = [
  ['orange-dark', 'green', 'blue-dark', 'purple', 'pink-dark'],
  ['orange', 'green-dark', 'blue', 'purple-dark', 'pink'],
];

/** Exact hex values for places CSS variables cannot reach (OG images, canvas, email). Same values as globals.css. */
export const BRAND_HEX = {
  black: '#000000',
  white: '#ffffff',
  rule: '#656871',
  orange: '#ff6200',
  green: '#6ee750',
  blue: '#0578ff',
  purple: '#b052ff',
  pink: '#ff4d8b',
  'orange-dark': '#a6360d',
  'green-dark': '#3b4400',
  'blue-dark': '#013357',
  'purple-dark': '#580e98',
  'pink-dark': '#8f0a3e',
} as const;

/** A hard-stop strip of the five brights, for the top edge of panels and emails. */
export const BRAND_STRIP_CSS = `linear-gradient(90deg, ${BRAND_TONES.map((tone, i) => `${BRAND_HEX[tone]} ${i * 20}% ${(i + 1) * 20}%`).join(', ')})`;
