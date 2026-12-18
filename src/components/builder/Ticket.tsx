import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { EventTag } from '@/generated/prisma/enums';
import { TAG_GLYPH, TAG_TONE } from '@/components/site/tone';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { dateParts, formatTimeRange } from '@/lib/format';
import { daysUntil } from '@/lib/platform/portal';
import { checkInState } from '@/lib/platform/rules';
import { TicketCheckIn } from './TicketCheckIn';
import { Pill, TermsLine } from './ui';

export type TicketEvent = {
  slug: string;
  title: string;
  tag: EventTag;
  startsAt: Date;
  endsAt: Date;
  venue: string | null;
  meetupUrl: string | null;
  checkInCode: string | null;
  checkInOpensAt: Date | null;
  checkInClosesAt: Date | null;
};

const LINK = 'underline underline-offset-4 text-text-muted hover:text-text-strong';

function Countdown({ days }: { days: number }) {
  if (days <= 1) return <p className="font-display text-[32px] leading-none font-medium tracking-tight text-text-strong">{days === 0 ? 'Today' : 'Tomorrow'}</p>;
  return (
    <p className="flex items-baseline gap-3">
      <span className="font-display text-[40px] leading-none font-medium tracking-tight text-text-strong">
        {String(days)
          .padStart(2, '0')
          .split('')
          .map((digit, i) => (
            <i key={i} className="mr-[3px] inline-block min-w-[0.62em] border border-border bg-card px-0.5 py-1 text-center not-italic">
              {digit}
            </i>
          ))}
      </span>
      <span className="font-display text-[13px] text-text-muted">days to go</span>
    </p>
  );
}

/**
 * The next meeting as a ticket. Between meetings it counts down; on the day it takes the check-in code; once the
 * member is in, it shows as punched. `wide` lays it out side by side on large screens, for the Sessions page.
 */
export function Ticket({ event, attended, now, wide = false }: { event: TicketEvent; attended: boolean; now: Date; wide?: boolean }) {
  const windowState = checkInState(event, now);
  const state = attended ? 'used' : windowState === 'open' ? 'open' : windowState === 'closed' ? 'closed' : 'wait';
  const live = state === 'open' || state === 'used';
  const { weekday, day, month } = dateParts(event.startsAt);
  const chip = { wait: 'Next meeting', open: 'Check-in open', used: 'Checked in', closed: 'Check-in closed' }[state];
  const ended = event.endsAt <= now;

  return (
    <section
      aria-label={`Next meeting: ${event.title}`}
      className={`border bg-bg ${live ? 'border-sbg-green' : 'border-border-strong'} ${wide ? 'lg:grid lg:grid-cols-[minmax(0,1.1fr)_10px_minmax(0,1fr)]' : ''}`}
      style={{ '--pt-perf': live ? 'var(--color-sbg-green)' : 'var(--color-border-strong)' } as CSSProperties}
    >
      <div className="px-[18px] pt-5 pb-6 sm:px-6">
        <Pill tone={live ? 'ok' : 'plain'}>{chip}</Pill>
        <p className="mt-[18px] font-display text-[38px] leading-none font-medium tracking-[-0.04em] text-text-strong uppercase sm:text-5xl">
          {weekday} {day} {month}
        </p>
        <h2 className="mt-3.5 flex items-center gap-3 text-xl leading-tight font-semibold text-text-strong">
          <GlyphTile glyph={TAG_GLYPH[event.tag]} tone={TAG_TONE[event.tag]} size={28} className="flex-none" />
          <Link href={`/builder/sessions/${event.slug}`} className="underline-offset-4 hover:underline">
            {event.title}
          </Link>
        </h2>
        <p className="mt-1 text-text-muted">
          {formatTimeRange(event.startsAt, event.endsAt)}
          {event.venue ? `, ${event.venue}` : ', online'}
        </p>
      </div>

      <div aria-hidden className={`pt-perf ${wide ? 'lg:hidden' : ''}`} />
      {wide && <div aria-hidden className="pt-perf-v hidden lg:block" />}

      <div className="px-[18px] pt-5 pb-[22px] sm:px-6">
        {state === 'wait' && (
          <>
            <Countdown days={daysUntil(event.startsAt, now)} />
            <p className="mt-2 text-sm text-text-muted">Check-in opens on the day. The code is shown in the room.</p>
          </>
        )}
        {state === 'open' && <TicketCheckIn slug={event.slug} />}
        {state === 'used' && (
          <div className="flex items-center gap-3.5">
            <span aria-hidden className="pt-pop grid size-[52px] flex-none place-items-center border border-sbg-green bg-bg-alt">
              <i className="block size-[22px] bg-sbg-green" />
            </span>
            <p>
              <strong className="block font-display text-[22px] font-semibold text-lime">You are in</strong>
              <span className="text-sm text-text-muted">Your stamp is on your pass.</span>
            </p>
          </div>
        )}
        {state === 'closed' && <p className="text-sm text-text-muted">Check-in has closed. Ask an organiser to mark you present.</p>}

        <p className="mt-3.5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {event.meetupUrl && !ended && (
            <a href={event.meetupUrl} className={LINK}>
              RSVP on Meetup
            </a>
          )}
          {!ended && (
            <a href={`/api/sessions/${event.slug}/ics`} className={LINK}>
              Add to calendar
            </a>
          )}
          <Link href={`/builder/sessions/${event.slug}`} className={LINK}>
            Session page
          </Link>
        </p>
        {event.meetupUrl && !ended && <TermsLine className="mt-3" />}
      </div>
    </section>
  );
}
