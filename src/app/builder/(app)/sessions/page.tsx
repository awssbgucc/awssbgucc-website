import type { Metadata } from 'next';
import Link from 'next/link';
import { Ticket } from '@/components/builder/Ticket';
import { PageHead, SectionHead } from '@/components/builder/ui';
import { TAG_GLYPH, TAG_TONE } from '@/components/site/tone';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { currentRecord, pastMeetings } from '@/lib/platform/member-data';

export const metadata: Metadata = { title: 'Sessions' };

const ACTION = 'inline-flex min-h-10 items-center border border-border-strong px-3.5 font-display text-[13px] font-medium text-text-strong hover:border-text-strong';

export default async function SessionsPage() {
  const { user } = await requireMember();
  const now = new Date();
  const [record, upcoming, past] = await Promise.all([
    currentRecord(user.id),
    db.event.findMany({ where: { status: 'PUBLISHED', endsAt: { gt: now } }, orderBy: { startsAt: 'asc' } }),
    pastMeetings(user.id, now),
  ]);
  const [next, ...later] = upcoming;
  const stamped = past.filter((m) => m.ranCheckIn);
  const recent = stamped.slice(0, 4);
  const cameRecent = recent.filter((m) => m.attended).length;

  return (
    <>
      <PageHead title="Sessions" sub={recent.length > 0 ? `About one a month. You came to ${cameRecent} of the last ${recent.length}.` : 'About one a month, with a stamp for each one you come to.'} />

      {next ? (
        <Ticket event={next} attended={record.attended.has(next.id)} now={now} wide />
      ) : (
        <p className="border border-border-strong px-6 py-6 text-text-muted">No meeting is scheduled yet. Meetup has the next date first.</p>
      )}

      {later.length > 0 && (
        <section aria-labelledby="later-title" className="mt-10">
          <SectionHead id="later-title" title="Later" />
          <ul>
            {later.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-4">
                <GlyphTile glyph={TAG_GLYPH[event.tag]} tone={TAG_TONE[event.tag]} size={32} />
                <Link href={`/builder/sessions/${event.slug}`} className="font-semibold text-text-strong underline-offset-4 hover:underline">
                  {event.title}
                </Link>
                <span className="font-display text-[13px] text-text-muted">{formatDate(event.startsAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="past-title" className="mt-12">
        <SectionHead id="past-title" title="Past meetings" meta={stamped.length > 0 ? `${stamped.filter((m) => m.attended).length} of ${stamped.length} stamped` : undefined} />
        {past.length === 0 ? (
          <p className="py-5 text-sm text-text-muted">Past meetings show here with your stamp and their materials.</p>
        ) : (
          <ul>
            {past.map((meeting) => (
              <li key={meeting.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-border py-[18px] sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                {meeting.attended || !meeting.ranCheckIn ? (
                  <GlyphTile glyph={TAG_GLYPH[meeting.tag]} tone={TAG_TONE[meeting.tag]} className={`size-11 ${meeting.attended ? '' : 'opacity-40'}`} label={meeting.attended ? 'Stamped' : undefined} />
                ) : (
                  <span role="img" aria-label="Missed" className="pt-hatch block size-11 border border-border" />
                )}
                <div className="min-w-0">
                  <h3 className="text-lg leading-snug font-semibold text-text-strong">
                    <Link href={`/builder/sessions/${meeting.slug}`} className="underline-offset-4 hover:underline">
                      {meeting.title}
                    </Link>
                  </h3>
                  <p className="mt-0.5 font-display text-[13px] text-text-muted">
                    {formatDate(meeting.startsAt)}
                    {meeting.venue ? `, ${meeting.venue}` : ''}
                  </p>
                </div>
                <div className="col-start-2 sm:col-start-auto">
                  {meeting.attended && meeting.rating === null && (
                    <Link href={`/builder/sessions/${meeting.slug}#rate`} className={ACTION}>
                      Rate
                    </Link>
                  )}
                  {meeting.attended && meeting.rating !== null && <span className="font-display text-[13px] text-text-muted">Rated {meeting.rating} of 5</span>}
                  {!meeting.attended && meeting.resources > 0 && (
                    <Link href={`/builder/sessions/${meeting.slug}#materials`} className={ACTION}>
                      Materials
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
