import { SCD_NAME } from './scd';
import type { Event } from './types';

/** `register` is set only for AWS Student Community Day, whose page leads with registration. */
export type NextUp = { title: string; accent: string | null; startsAt: Date; endsAt: Date; venue: string; href: string; label: string; register?: string };

/**
 * What the home page counts down to: the earlier of the next published event and AWS Student Community Day while its
 * page is switched on. Null when nothing is coming, so the section shows only what has happened.
 */
export function nextUp(
  upcoming: Event[],
  scd: { enabled: boolean; startsAt: Date; endsAt: Date; venue: string; registerUrl?: string },
  now: Date,
): NextUp | null {
  const candidates: NextUp[] = [];
  const event = upcoming.find((e) => e.startsAt > now);
  if (event) {
    // "From Code to Cloud: Build and Deploy..." keeps the name before the colon, as the rest of the home page does.
    const [name] = event.title.split(':');
    candidates.push({ title: name.trim(), accent: null, startsAt: event.startsAt, endsAt: event.endsAt, venue: event.venue ?? 'Online', href: `/events/${event.slug}`, label: 'Session details' });
  }
  if (scd.enabled && scd.startsAt > now) {
    candidates.push({ title: SCD_NAME, accent: 'Cape Coast', startsAt: scd.startsAt, endsAt: scd.endsAt, venue: scd.venue, href: '/scd', label: 'See the event', register: scd.registerUrl });
  }
  return candidates.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0] ?? null;
}
