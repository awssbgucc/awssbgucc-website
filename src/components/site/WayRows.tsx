import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import type { BrandTone } from '@/lib/brand';
import type { GlyphName } from '@/lib/brand-glyphs';
import { Link } from './motion/TransitionLink';

export type WayRow = { href: string; label: string; tone: BrandTone; glyph: GlyphName };

/**
 * Wayfinding rows, the way the kit's exports list destinations: a glyph tile, a large mono label and an arrow, with a
 * 1px rule between rows. On hover or focus the row fills with its colour in pixel steps and the text turns black, so the
 * tile's square melts into the row and only its black glyph is left.
 */
export function WayRows({ rows, className = '' }: { rows: WayRow[]; className?: string }) {
  return (
    <ul className={`way-rows ${className}`}>
      {rows.map((row, index) => {
        const external = /^(https?:|mailto:)/.test(row.href);
        const Arrow = external ? ArrowUpRight : ArrowRight;
        const content = (
          <>
            <GlyphTile glyph={row.glyph} tone={row.tone} />
            <span className="way-label">{row.label}</span>
            <Arrow size={22} className="way-arrow" aria-hidden />
          </>
        );
        const props = { className: `way-row way-${row.tone}`, style: { '--i': index } as CSSProperties };
        return (
          <li key={row.href}>
            {external ? <a href={row.href} {...props}>{content}</a> : <Link href={row.href} {...props}>{content}</Link>}
          </li>
        );
      })}
    </ul>
  );
}
