import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TicketCheckIn } from '@/components/builder/TicketCheckIn';
import { SectionHead, TermsLine } from '@/components/builder/ui';
import { Markdown } from '@/components/site/Markdown';
import { TAG_GLYPH, TAG_LABEL, TAG_TONE } from '@/components/site/tone';
import { GlyphTile } from '@/components/ui/brand/GlyphTile';
import { db } from '@/lib/db';
import { formatDate, formatTimeRange } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { checkInState } from '@/lib/platform/rules';
import { SessionFeedbackForm } from './SessionFeedbackForm';

export const metadata: Metadata = { title: 'Session' };

type Props = { params: Promise<{ slug: string }> };

const LINK = 'text-sm text-text-muted underline underline-offset-4 hover:text-text-strong';

function Box({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="scroll-mt-20 border border-border-strong">
      <h2 id={id ? `${id}-title` : undefined} className="border-b border-border px-5 py-3.5 font-display text-sm font-medium tracking-[0.08em] text-text-strong uppercase">
        {title}
      </h2>
      <div className="px-5 py-5">{children}</div>
    </section>
  );
}

export default async function SessionPage({ params }: Props) {
  const { user } = await requireMember();
  const { slug } = await params;
  const event = await db.event.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: { resources: { orderBy: { order: 'asc' } }, challenges: { where: { status: 'PUBLISHED' }, orderBy: { endsAt: 'desc' } } },
  });
  if (!event) notFound();

  const [checkIn, feedback] = await Promise.all([
    db.checkIn.findUnique({ where: { eventId_userId: { eventId: event.id, userId: user.id } } }),
    db.sessionFeedback.findUnique({ where: { eventId_userId: { eventId: event.id, userId: user.id } } }),
  ]);
  const now = new Date();
  const state = checkInState(event, now);
  const upcoming = event.endsAt > now;

  return (
    <>
      <Link href="/builder/sessions" className="mb-3 inline-flex min-h-9 items-center font-display text-[13px] text-text-muted hover:text-text-strong">
        &lt; Sessions
      </Link>
      <header className="flex items-center gap-4 sm:gap-5">
        <GlyphTile glyph={TAG_GLYPH[event.tag]} tone={TAG_TONE[event.tag]} label={TAG_LABEL[event.tag]} className="size-14 flex-none sm:size-[72px]" />
        <div className="min-w-0">
          <h1 className="font-display text-[26px] leading-[1.1] font-medium tracking-[-0.03em] text-text-strong sm:text-4xl">{event.title}</h1>
          <p className="mt-2 font-display text-[13px] text-text-muted sm:text-sm">
            {formatDate(event.startsAt)}, {formatTimeRange(event.startsAt, event.endsAt)}, {event.venue ?? 'online'}
          </p>
        </div>
      </header>

      <div className="mt-9 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,1fr)] lg:items-start lg:gap-9">
        <div className="flex min-w-0 flex-col gap-10">
          <section id="materials" aria-labelledby="materials-title" className="scroll-mt-20">
            <SectionHead id="materials-title" title="Materials" />
            {event.resources.length === 0 ? (
              <p className="py-5 text-sm text-text-muted">No materials yet. The team adds slides and labs after the meeting.</p>
            ) : (
              <ul>
                {event.resources.map((resource) => (
                  <li key={resource.id}>
                    <a href={resource.url} className="pt-invert grid min-h-14 grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-2 py-3">
                      <span className="font-display text-xs font-semibold tracking-[0.06em] text-text-muted uppercase">{resource.kind}</span>
                      <span className="truncate font-medium text-text-strong">{resource.label}</span>
                      <span aria-hidden className="font-display text-text-muted">
                        &gt;
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {event.challenges.length > 0 && (
            <section aria-labelledby="challenge-title">
              <SectionHead id="challenge-title" title="Challenge from this session" />
              <ul>
                {event.challenges.map((challenge) => (
                  <li key={challenge.id} className="border-b border-border py-4">
                    <Link href={`/builder/challenges/${challenge.slug}`} className="text-lg font-semibold text-text-strong underline-offset-4 hover:underline">
                      {challenge.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-text-muted">{challenge.endsAt > now ? `Closes ${formatDate(challenge.endsAt)}` : `Closed ${formatDate(challenge.endsAt)}`}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {event.body.trim() && (
            <section aria-labelledby="about-title">
              <SectionHead id="about-title" title="About this meeting" />
              <div className="pt-5">
                <Markdown>{event.body}</Markdown>
              </div>
            </section>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Box title="Your stamp">
            {checkIn ? (
              <div className="flex items-center gap-4">
                <GlyphTile glyph={TAG_GLYPH[event.tag]} tone={TAG_TONE[event.tag]} className="pt-stampin size-14 flex-none" />
                <p>
                  <strong className="block font-display text-lg text-lime">Checked in</strong>
                  <span className="text-sm text-text-muted">
                    {formatDate(checkIn.createdAt)}
                    {checkIn.method === 'EDITOR' ? ', added by an organiser.' : '.'}
                  </span>
                </p>
              </div>
            ) : state === 'open' ? (
              <TicketCheckIn slug={event.slug} />
            ) : (
              <p className="text-sm text-text-muted">
                {state === 'not-open'
                  ? 'Check-in opens on the day. The code is shown in the room.'
                  : state === 'closed'
                    ? 'Check-in has closed. If you came, ask an organiser to mark you present.'
                    : 'This meeting does not use check-in.'}
              </p>
            )}
          </Box>

          {checkIn && (
            <Box title="Rate this meeting" id="rate">
              <SessionFeedbackForm eventId={event.id} existing={feedback ? { rating: feedback.rating, topicRequest: feedback.topicRequest, comment: feedback.comment } : null} />
            </Box>
          )}

          {upcoming && (
            <Box title="Coming">
              <p className="flex flex-wrap gap-x-4 gap-y-2">
                {event.meetupUrl && (
                  <a href={event.meetupUrl} className={LINK}>
                    RSVP on Meetup
                  </a>
                )}
                <a href={`/api/sessions/${event.slug}/ics`} className={LINK}>
                  Add to calendar
                </a>
              </p>
              {event.meetupUrl && <TermsLine className="mt-3" />}
            </Box>
          )}
        </div>
      </div>
    </>
  );
}
