import { Cta } from '../Cta';
import { HomeCountdown } from './HomeCountdown';
import type { NextUp } from '@/lib/content/next-up';
import { formatDate, formatTimeRange } from '@/lib/format';

/** The next thing on the calendar leads the Events section, with a live countdown beside it. */
export function NextUpBlock({ next, now, meetupUrl, kicker }: { next: NextUp; now: Date; meetupUrl: string; kicker?: string }) {
  return (
    <article className="next-up" aria-labelledby="next-up-title">
      <div className="next-up-copy" data-reveal="rise">
        <p className="type-label text-text-muted flex items-center gap-2">
          <span className="swatch swatch-blue" aria-hidden="true" />
          {kicker ?? (next.register ? 'Next up / Registration open' : 'Next up')}
        </p>
        <h3 id="next-up-title" className="next-up-title">
          {next.title}
          {next.accent && (
            <>
              {' '}
              <em className="text-sky">{next.accent}</em>
            </>
          )}
        </h3>
        <p className="next-up-when">
          {formatDate(next.startsAt)}, {formatTimeRange(next.startsAt, next.endsAt)}. {next.venue}.
        </p>
        <div className="next-up-actions">
          {next.register ? (
            <>
              <Cta href={next.register} variant="green">Register for free</Cta>
              <Cta href={next.href} variant="arrow">{next.label}</Cta>
            </>
          ) : (
            <>
              <Cta href={next.href} variant="green">{next.label}</Cta>
              <Cta href={meetupUrl} variant="arrow">Join on Meetup</Cta>
            </>
          )}
        </div>
      </div>
      <HomeCountdown startsAt={next.startsAt.toISOString()} now={now.getTime()} />
    </article>
  );
}
