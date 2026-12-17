import { describe, expect, it } from 'vitest';
import { countdown, eventPhase, googleCalendarUrl, icsFile, type CalendarEvent } from './scd-calendar';

const start = new Date('2027-02-13T10:00:00Z');
const end = new Date('2027-02-13T16:00:00Z');
const event: CalendarEvent = {
  title: 'AWS Student Community Day Cape Coast',
  start,
  end,
  location: 'SGS Auditorium, University of Cape Coast',
  details: 'Keynotes; sessions, and the hackathon final',
  url: 'https://example.test/scd',
};

describe('eventPhase', () => {
  it('is before, during, then after the day', () => {
    expect(eventPhase(start, end, new Date('2027-02-13T09:59:59Z'))).toBe('before');
    expect(eventPhase(start, end, start)).toBe('during');
    expect(eventPhase(start, end, new Date('2027-02-13T15:59:59Z'))).toBe('during');
    expect(eventPhase(start, end, end)).toBe('after');
  });
});

describe('countdown', () => {
  it('splits the time left into days, hours, minutes and seconds', () => {
    expect(countdown(start, new Date('2027-02-11T08:58:30Z'))).toEqual({ days: 2, hours: 1, minutes: 1, seconds: 30 });
  });

  it('is null from the start onwards', () => {
    expect(countdown(start, start)).toBeNull();
    expect(countdown(start, end)).toBeNull();
  });
});

describe('calendar links', () => {
  it('builds a Google Calendar link in UTC', () => {
    const url = new URL(googleCalendarUrl(event));
    expect(url.searchParams.get('dates')).toBe('20270213T100000Z/20270213T160000Z');
    expect(url.searchParams.get('location')).toBe(event.location);
  });

  it('writes a valid one-event ics file with escaped text', () => {
    const file = icsFile(event, 'scd-cape-coast-2027@example.test', new Date('2026-12-14T12:00:00Z'));
    expect(file.split('\r\n')).toContain('DTSTART:20270213T100000Z');
    expect(file).toContain('LOCATION:SGS Auditorium\\, University of Cape Coast');
    expect(file).toContain('DESCRIPTION:Keynotes\\; sessions\\, and the hackathon final');
    expect(file.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
});
