type XpRingProps = {
  level: number;
  progress: number;
  xp: number;
  toNext: number | null;
  size?: 'sm' | 'md' | 'lg';
};

export function XpRing({ level, progress, xp, toNext, size = 'md' }: XpRingProps) {
  const dim = size === 'lg' ? 112 : size === 'sm' ? 68 : 88;
  const stroke = size === 'lg' ? 8 : size === 'sm' ? 6 : 7;
  const r = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, progress));
  const offset = circumference * (1 - clamped);
  const label = toNext === null ? `${xp} XP, top level` : `${xp} XP, ${toNext} to level ${level + 1}`;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: dim, height: dim }} role="img" aria-label={`Level ${level}, ${label}`}>
      <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="sbg-xp-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-sbg-purple)" />
            <stop offset="50%" stopColor="var(--color-sbg-blue)" />
            <stop offset="100%" stopColor="var(--color-sbg-green)" />
          </linearGradient>
        </defs>
        <circle cx={dim / 2} cy={dim / 2} r={r} fill="none" stroke="var(--color-border-strong)" strokeWidth={stroke} />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          fill="none"
          stroke="url(#sbg-xp-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="xp-ring-fill"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-[10px] tracking-wider text-text-muted uppercase">Lv</span>
        <span className={`font-display leading-none font-semibold text-text-strong ${size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl'}`}>{level}</span>
      </div>
    </div>
  );
}
