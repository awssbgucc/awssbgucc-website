import type { CSSProperties, ReactNode } from 'react';
import type { BrandTone } from '@/lib/brand';

export type ChipTone = BrandTone | 'primary';

/**
 * A solid label chip, as the exports use for the group and campus names: square, one fill, mono type. Brand fills carry
 * black text in both themes; `primary` is white on dark and black on light. Height comes from --chip-h (default 32px).
 */
export function Chip({ tone = 'green', height, className, children }: { tone?: ChipTone; height?: number; className?: string; children: ReactNode }) {
  const style = height ? ({ '--chip-h': `${height}px` } as CSSProperties) : undefined;
  return (
    <span className={`sbg-chip sbg-chip-${tone} ${className ?? ''}`} style={style}>
      {children}
    </span>
  );
}
