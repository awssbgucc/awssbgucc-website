import { describe, expect, it } from 'vitest';
import { nextUp } from './next-up';
import type { Event } from './types';

const now = new Date('2026-12-18T12:00:00Z');
const scd = { enabled: true, startsAt: new Date('2027-02-13T10:00:00Z'), endsAt: new Date('2027-02-13T16:00:00Z'), venue: 'SGS Auditorium, University of Cape Coast' };

function event(slug: string, startsAt: string, title = 'Cloud Clinic: Debugging S3'): Event {
  const start = new Date(startsAt);
  return { slug, title, startsAt: start, endsAt: new Date(start.getTime() + 2 * 3_600_000), venue: 'LT5, University of Cape Coast' } as Event;
}

describe('nextUp', () => {
  it('counts down to Community Day when no event comes before it', () => {
    expect(nextUp([], scd, now)).toMatchObject({ title: 'AWS Student Community Day', accent: 'Cape Coast', href: '/scd' });
  });

  it('prefers an event that starts before Community Day, named before the colon', () => {
    const result = nextUp([event('clinic', '2027-01-09T16:30:00Z')], scd, now);
    expect(result).toMatchObject({ title: 'Cloud Clinic', accent: null, href: '/events/clinic' });
  });

  it('keeps Community Day when the next event is after it', () => {
    expect(nextUp([event('later', '2027-03-06T16:30:00Z')], scd, now)?.href).toBe('/scd');
  });

  it('skips Community Day while its page is off, and returns null with nothing coming', () => {
    expect(nextUp([], { ...scd, enabled: false }, now)).toBeNull();
  });

  it('does not count down to something already started', () => {
    expect(nextUp([event('running', '2026-12-18T11:00:00Z')], { ...scd, startsAt: new Date('2026-12-01T10:00:00Z') }, now)).toBeNull();
  });
});
