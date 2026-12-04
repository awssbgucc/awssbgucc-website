import { CalendarPlus, Clock } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CountdownBadge } from '@/components/builder/CountdownBadge';
import { PageTitle, Panel } from '@/components/builder/ui';
import { Button } from '@/components/ui/Button';
import { db } from '@/lib/db';
import { formatDate, formatTimeRange } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { CheckInForm } from './CheckInForm';

export const metadata: Metadata = { title: 'Check in' };

type Props = { searchParams: Promise<{ event?: string; code?: string }> };

export default async function CheckInPage({ searchParams }: Props) {
  await requireMember();
  const { event, code } = await searchParams;
  const now = new Date();
  const [open, nextUpcoming] = await Promise.all([
    db.event.findMany({
      where: { status: 'PUBLISHED', checkInOpensAt: { lte: now }, checkInClosesAt: { gte: now } },
      orderBy: { startsAt: 'asc' },
      select: { slug: true, title: true },
    }),
    db.event.findFirst({
      where: { status: 'PUBLISHED', endsAt: { gt: now } },
      orderBy: { startsAt: 'asc' },
      select: { slug: true, title: true, startsAt: true, endsAt: true, venue: true, meetupUrl: true },
    }),
  ]);
  const chosen = open.find((e) => e.slug === event)?.slug ?? (open.length === 1 ? open[0].slug : '');

  return (
    <>
      <PageTitle label="Check in" title="Check in at a session" intro="Enter the code shown on screen, or scan the QR code, while check-in is open to record your attendance." />
      {open.length === 0 ? (
        <div className="max-w-xl">
          <Panel tone="blue" title="Check-in is currently closed">
            <div className="flex items-start gap-3">
              <Clock size={18} aria-hidden className="mt-0.5 shrink-0 text-cyan" />
              <p className="text-sm leading-relaxed text-text-muted">
                Check-in opens 30 minutes before a session starts. If you attended and missed the window, ask an organiser to mark you present.
              </p>
            </div>

            {nextUpcoming && (
              <div className="mt-5 rounded-md border border-border-strong bg-bg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="type-label text-lime">Next session</p>
                  <CountdownBadge startsAtIso={nextUpcoming.startsAt.toISOString()} initialNowMs={now.getTime()} />
                </div>
                <p className="mt-2 font-semibold text-text-strong">
                  <Link href={`/builder/sessions/${nextUpcoming.slug}`} className="underline-offset-4 hover:underline">
                    {nextUpcoming.title}
                  </Link>
                </p>
                <p className="mt-1 font-display text-xs text-text-muted">
                  {formatDate(nextUpcoming.startsAt)}, {formatTimeRange(nextUpcoming.startsAt, nextUpcoming.endsAt)}, {nextUpcoming.venue ?? 'Online'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {nextUpcoming.meetupUrl && <Button href={nextUpcoming.meetupUrl}>RSVP on Meetup</Button>}
                  <a
                    href={`/api/sessions/${nextUpcoming.slug}/ics`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-sm font-medium text-text-strong hover:border-text-muted"
                  >
                    <CalendarPlus size={15} aria-hidden />
                    <span>Add to calendar</span>
                  </a>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <Button href="/builder/sessions" variant="secondary">
                Browse all sessions
              </Button>
              <Link href="/builder" className="inline-flex min-h-11 items-center text-sm font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline">
                Back to home
              </Link>
            </div>
          </Panel>
        </div>
      ) : (
        <CheckInForm sessions={open} event={chosen} code={code ?? ''} />
      )}
    </>
  );
}
