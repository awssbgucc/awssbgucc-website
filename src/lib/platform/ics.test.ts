import { describe, expect, it } from 'vitest';
import { buildEventIcs } from './ics';

describe('buildEventIcs', () => {
  it('formats a valid RFC 5545 calendar event with escaped fields', () => {
    const ics = buildEventIcs({
      id: 'evt-1',
      slug: 'cloud-101',
      title: 'Cloud 101, EC2; S3',
      summary: 'Hands-on session\nBring a laptop',
      startsAt: new Date('2026-03-14T10:00:00.000Z'),
      endsAt: new Date('2026-03-14T12:30:00.000Z'),
      venue: 'LT5, UCC',
      url: 'https://example.org/events/cloud-101',
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20260314T100000Z');
    expect(ics).toContain('DTEND:20260314T123000Z');
    expect(ics).toContain('SUMMARY:Cloud 101\\, EC2\\; S3');
    expect(ics).toContain('LOCATION:LT5\\, UCC');
    expect(ics).toContain('Hands-on session\\nBring a laptop');
    expect(ics).toContain('END:VCALENDAR\r\n');
  });
});
