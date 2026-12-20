'use client';

import { useEffect, useState } from 'react';

const OFFSETS = [
  { x: 0, y: 0 },
  { x: -18, y: 12 },
  { x: 16, y: -10 },
  { x: -10, y: -14 },
];

/**
 * Low-opacity diagonal watermark showing the signed-in member's handle, email,
 * and short attempt id. Shifts slowly to deter screenshot cropping or sharing.
 */
export function ExamWatermark({
  handle,
  email,
  attemptId,
}: {
  handle: string;
  email: string;
  attemptId: string;
}) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % OFFSETS.length);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const label = `@${handle}  ${email}  ${attemptId.slice(-8).toUpperCase()}`;
  const offset = OFFSETS[step];

  return (
    <div
      aria-hidden
      className="exam-no-print pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
    >
      <div
        className="grid -rotate-24 grid-cols-2 gap-x-16 gap-y-24 opacity-[0.045] transition-transform duration-1000 sm:grid-cols-3"
        style={{
          position: 'absolute',
          inset: '-30%',
          transform: `translate(${offset.x}px, ${offset.y}px) rotate(-24deg)`,
        }}
      >
        {Array.from({ length: 18 }, (_, i) => (
          <div key={i} className="whitespace-nowrap font-display text-xs font-medium tracking-wider text-text-strong">
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
