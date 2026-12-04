import { CalendarPlus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTitle } from '@/components/builder/ui';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tag } from '@/components/ui/Tag';
import { db } from '@/lib/db';
import { formatDate, formatTime } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { checkInState } from '@/lib/platform/rules';

export const metadata: Metadata = { title: 'Sessions' };

export default async function SessionsPage() {
  const { user } = await requireMember();
  const now = new Date();
  const [events, checkIns] = await Promise.all([
    db.event.findMany({ where: { status: 'PUBLISHED' }, orderBy: { startsAt: 'desc' }, include: { _count: { select: { resources: true } } } }),
    db.checkIn.findMany({ where: { userId: user.id }, select: { eventId: true } }),
  ]);
  const attended = new Set(checkIns.map((c) => c.eventId));
  const upcoming = events.filter((e) => e.endsAt > now).reverse();
  const past = events.filter((e) => e.endsAt <= now);

  const renderCard = (event: (typeof events)[number], isUpcoming: boolean) => {
    const state = checkInState(event, now);
    const isAttended = attended.has(event.id);
    return (
      <li key={event.id} className="portal-card-interactive flex flex-col justify-between gap-4 rounded-md border border-border-strong bg-card p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="type-label text-text-muted">{formatDate(event.startsAt)}</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag tag={event.tag} />
              {isAttended && <Badge tone="lime">Attended</Badge>}
              {state === 'open' && !isAttended && <Badge tone="cyan">Check-in open</Badge>}
            </div>
          </div>
          <Link href={`/builder/sessions/${event.slug}`} className="mt-3 block text-lg font-semibold text-text-strong underline-offset-4 hover:underline">
            {event.title}
          </Link>
          <p className="mt-1 font-display text-xs text-text-muted">
            {formatTime(event.startsAt)}, {event.venue ?? 'Online'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            {event._count.resources > 0 && <Badge>{event._count.resources} materials</Badge>}
            <Link href={`/builder/sessions/${event.slug}`} className="text-xs font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline">
              Session details
            </Link>
          </div>
          {isUpcoming && (
            <a
              href={`/api/sessions/${event.slug}/ics`}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-sm border border-border-strong px-2.5 text-xs font-medium text-text-strong hover:border-text-muted"
            >
              <CalendarPlus size={13} aria-hidden />
              <span>.ics</span>
            </a>
          )}
        </div>
      </li>
    );
  };

  return (
    <>
      <PageTitle
        label="Sessions"
        title="Sessions and materials"
        intro="RSVP on Meetup, download a calendar invite, check in during the session, and return afterwards for slides and lab materials."
      />

      <section aria-labelledby="upcoming">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="upcoming" className="type-label text-text-muted">
            Upcoming ({upcoming.length})
          </h2>
        </div>
        {upcoming.length === 0 ? (
          <EmptyState label="Nothing scheduled">Upcoming sessions will appear here once published.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">{upcoming.map((event) => renderCard(event, true))}</ul>
        )}
      </section>

      <section aria-labelledby="past" className="mt-12">
        <h2 id="past" className="type-label mb-4 text-text-muted">
          Past ({past.length})
        </h2>
        {past.length === 0 ? (
          <EmptyState label="No past sessions">Past sessions and their materials will be listed here.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">{past.map((event) => renderCard(event, false))}</ul>
        )}
      </section>
    </>
  );
}
