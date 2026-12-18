/** Progress to the next level as a row of square cells, lit from the left. */
export function LevelMeter({ progress, cells = 10, label, className = '', cellClassName = 'h-3' }: { progress: number; cells?: number; label: string; className?: string; cellClassName?: string }) {
  const lit = Math.max(0, Math.min(cells, Math.floor(progress * cells)));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={`grid gap-[3px] ${className}`}
      style={{ gridTemplateColumns: `repeat(${cells}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: cells }, (_, i) => (
        <i key={i} className={`block ${cellClassName} ${i < lit ? 'bg-sbg-green' : 'bg-card-raised'}`} />
      ))}
    </div>
  );
}
