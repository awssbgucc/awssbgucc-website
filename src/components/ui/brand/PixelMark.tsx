import type { CSSProperties } from 'react';
import { BRAND_HEX, PIXEL_MARK_ROWS } from '@/lib/brand';

/**
 * How the mark may move. The squares never change colour or position, they only appear and disappear in place:
 * - hover: a diagonal ripple when the mark or its link is hovered
 * - build: the squares assemble once, corner to corner, on first paint
 * - loop: the squares build and clear in a loop, for loading states
 */
export type PixelMarkMotion = 'hover' | 'build' | 'loop';

/**
 * The standalone SBG logo: the 5x5 pixel mark (final, exact). Twenty-five flat squares with the same hex fills as
 * brand-kit/logos/sbg-logo-standalone.svg, written as hex rather than CSS variables so nothing can drop or change them.
 * Never recoloured, never anything placed inside it.
 */
export function PixelMark({
  size = 48,
  label,
  motion,
  className,
  style,
}: {
  size?: number | string;
  label?: string;
  motion?: PixelMarkMotion;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      className={`pixel-mark ${motion ? `pixel-mark-${motion}` : ''} ${className ?? ''}`}
      style={{ width: size, height: size, ...style }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {[0, 1, 2, 3, 4].flatMap((row) =>
        PIXEL_MARK_ROWS[row % 2].map((fill, col) => (
          <rect
            key={`${row}-${col}`}
            x={col}
            y={row}
            width="1.02"
            height="1.02"
            fill={BRAND_HEX[fill]}
            // The diagonal a square sits on, 0 to 8, staggers every motion corner to corner.
            style={motion ? ({ '--d': row + col } as CSSProperties) : undefined}
          />
        )),
      )}
    </svg>
  );
}
