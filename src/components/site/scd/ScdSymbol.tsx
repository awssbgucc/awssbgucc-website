import { SCD_ARROW, SCD_SYMBOLS, type ScdSymbolName } from '@/lib/scd-symbols';

/**
 * One symbol from the Community Day kit, drawn inline. "kit" keeps the kit's own colour; "ink" takes the text colour, for
 * coloured panels. Always decorative: the words beside it carry the meaning.
 */
export function ScdSymbol({ name, tone = 'kit', className }: { name: ScdSymbolName; tone?: 'kit' | 'ink'; className?: string }) {
  const shape = SCD_SYMBOLS[name];
  return (
    <svg viewBox={shape.viewBox} className={`scd-symbol ${className ?? ''}`} fill={tone === 'kit' ? shape.colour : 'currentColor'} aria-hidden="true" focusable="false">
      {shape.paths.map((d, index) => <path key={index} d={d} />)}
    </svg>
  );
}

/** The kit's arrow. Tilted up and to the right when the link leaves the site. */
export function ScdArrow({ out = false, className }: { out?: boolean; className?: string }) {
  return (
    <svg viewBox={SCD_ARROW.viewBox} className={`scd-arrow${out ? ' is-out' : ''} ${className ?? ''}`} fill="currentColor" aria-hidden="true" focusable="false">
      {SCD_ARROW.paths.map((d, index) => <path key={index} d={d} />)}
    </svg>
  );
}
