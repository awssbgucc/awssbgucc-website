/** Countdown, phase and calendar helpers for a one-day event. Pure, so they run on the server and in the browser. */

export type EventPhase = 'before' | 'during' | 'after';

export function eventPhase(start: Date, end: Date, now: Date): EventPhase {
  if (now < start) return 'before';
  if (now < end) return 'during';
  return 'after';
}

export type Countdown = { days: number; hours: number; minutes: number; seconds: number };

/** Time left until the start, or null once it has begun. */
export function countdown(start: Date, now: Date): Countdown | null {
  const left = Math.floor((start.getTime() - now.getTime()) / 1000);
  if (left <= 0) return null;
  return {
    days: Math.floor(left / 86_400),
    hours: Math.floor((left % 86_400) / 3_600),
    minutes: Math.floor((left % 3_600) / 60),
    seconds: left % 60,
  };
}

export type CalendarEvent = { title: string; start: Date; end: Date; location: string; details: string; url: string };

/** 20270213T100000Z */
function stamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function googleCalendarUrl(event: CalendarEvent) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${stamp(event.start)}/${stamp(event.end)}`,
    location: event.location,
    details: `${event.details}\n\n${event.url}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** RFC 5545 text: escape backslashes, semicolons, commas and newlines. */
function icsText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** A one-event calendar file. The UID is stable, so adding it twice updates the same entry. */
export function icsFile(event: CalendarEvent, uid: string, now: Date) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AWS Student Builder Group UCC//Student Community Day//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `LOCATION:${icsText(event.location)}`,
    `DESCRIPTION:${icsText(event.details)}`,
    `URL:${event.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
