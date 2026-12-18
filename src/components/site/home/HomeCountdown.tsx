'use client';

import { useEffect, useState } from 'react';
import { countdown } from '@/lib/scd-calendar';

// Square cells in the kit's colours, in the mark's order: purple, orange, green, blue. Literal class names so the
// production build keeps them.
const UNITS = [
  { key: 'days', one: 'Day', many: 'Days', block: 'block-purple' },
  { key: 'hours', one: 'Hour', many: 'Hours', block: 'block-orange' },
  { key: 'minutes', one: 'Minute', many: 'Minutes', block: 'block-green' },
  { key: 'seconds', one: 'Second', many: 'Seconds', block: 'block-blue' },
] as const;

/**
 * Days, hours, minutes and seconds to a start time. The first paint uses the server's clock so the markup matches; the
 * browser's clock takes over straight after. Screen readers get one plain sentence, not a number that changes every second.
 */
export function HomeCountdown({ startsAt, now }: { startsAt: string; now: number }) {
  const [time, setTime] = useState(now);
  useEffect(() => {
    const tick = () => setTime(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = countdown(new Date(startsAt), new Date(time));
  if (!left) return null;
  return (
    <div className="home-count">
      <p className="sr-only">{`${left.days} ${left.days === 1 ? 'day' : 'days'} and ${left.hours} ${left.hours === 1 ? 'hour' : 'hours'} to go.`}</p>
      <ol aria-hidden="true">
        {UNITS.map((unit) => {
          const value = left[unit.key];
          return (
            <li key={unit.key} className={unit.block}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{value === 1 ? unit.one : unit.many}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
