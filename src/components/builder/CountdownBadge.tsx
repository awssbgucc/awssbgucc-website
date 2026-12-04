'use client';

import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs;
  if (diff <= 0) return 'Starting now';
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `Starts in ${days}d ${hours}h`;
  if (hours > 0) return `Starts in ${hours}h ${mins}m`;
  return `Starts in ${Math.max(1, mins)}m`;
}

export function CountdownBadge({ startsAtIso, initialNowMs }: { startsAtIso: string; initialNowMs: number }) {
  const targetMs = new Date(startsAtIso).getTime();
  const [label, setLabel] = useState(() => formatCountdown(targetMs, initialNowMs));

  useEffect(() => {
    const update = () => setLabel(formatCountdown(targetMs, Date.now()));
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/40 bg-cyan/8 px-2.5 py-0.5 font-display text-xs font-medium text-cyan">
      <Clock size={12} aria-hidden />
      <span>{label}</span>
    </span>
  );
}
