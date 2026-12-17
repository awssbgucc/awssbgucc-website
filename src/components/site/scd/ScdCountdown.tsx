'use client';

import { useEffect, useState } from 'react';
import { countdown } from '@/lib/scd-calendar';

/** The four tiles take the mark's colours in its order: purple, orange, green, blue (scd.css). */
const UNITS = [
  { key: 'days', one: 'day', many: 'days' },
  { key: 'hours', one: 'hour', many: 'hours' },
  { key: 'minutes', one: 'minute', many: 'minutes' },
  { key: 'seconds', one: 'second', many: 'seconds' },
] as const;

/**
 * Days, hours, minutes and seconds to the start of the day, in four petals set like the mark. The first paint uses the
 * server's clock so the markup matches; the browser's clock takes over straight after. Screen readers get one plain
 * sentence instead of a number that changes every second.
 */
export function ScdCountdown({ startsAt, endsAt, now, venue }: { startsAt: string; endsAt: string; now: number; venue: string }) {
  const [time, setTime] = useState(now);
  const start = new Date(startsAt);

  useEffect(() => {
    const tick = () => setTime(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = countdown(start, new Date(time));
  if (!left) {
    return (
      <p className="scd-count-live">
        <span aria-hidden="true" />
        {time >= Date.parse(endsAt) ? 'The day has ended. Thank you for coming.' : `Happening now at ${venue}.`}
      </p>
    );
  }

  return (
    <div className="scd-count-tiles">
      <p className="sr-only">{`${left.days} ${left.days === 1 ? 'day' : 'days'} and ${left.hours} ${left.hours === 1 ? 'hour' : 'hours'} to go.`}</p>
      <ol aria-hidden="true">
        {UNITS.map((unit) => {
          const value = left[unit.key];
          return (
            <li key={unit.key} className={`scd-count-${unit.key}`}>
              <strong>{unit.key === 'days' ? value : String(value).padStart(2, '0')}</strong>
              <span>{value === 1 ? unit.one : unit.many}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
