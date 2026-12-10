import type { CSSProperties } from 'react';
import type { BrandTone } from '@/lib/brand';
import { GLYPH_PATHS, type GlyphName } from '@/lib/brand-glyphs';

/**
 * One glyph tile: a square in a kit bright with a black shape on it. Tiles are one cell each, stacked in a column on an
 * edge or set in a checkerboard with empty cells between them, and never carry text. Shapes are interim (brand-glyphs.ts).
 */
export function GlyphTile({
  glyph,
  tone,
  size,
  label,
  className,
  style,
}: {
  glyph: GlyphName;
  tone: BrandTone;
  size?: number | string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`glyph-tile ${className ?? ''}`}
      style={size === undefined ? style : { width: size, height: size, ...style }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <rect width="100" height="100" fill={`var(--color-sbg-${tone})`} />
      <path d={GLYPH_PATHS[glyph]} fill="var(--color-black)" fillRule="evenodd" />
    </svg>
  );
}
