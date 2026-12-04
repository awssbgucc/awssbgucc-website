import Image from 'next/image';
import { Link } from '@/components/site/motion/TransitionLink';
import { focusFor } from '@/lib/content/media';
import type { Event } from '@/lib/content/types';
import { formatDate } from '@/lib/format';
import { SbgIcon } from '../SbgIcon';
import { TAG_LABEL, TAG_TONE } from '../tone';

const ICON = { BOOTCAMP: 'ladder', BUILD: 'wrench', TALK: 'speaker', NETWORKING: 'teams', COMMUNITY_DAY: 'teams' } as const;

export function RecentEvents({ events, recaps }: { events: Event[]; recaps: Map<string, string> }) {
  if (events.length === 0) return null;
  return (
    <div className="recent-events-grid">
      {events.map((event) => {
        const tone = TAG_TONE[event.tag];
        const recap = event.recapPostId ? recaps.get(event.recapPostId) : undefined;
        return (
          <article key={event.id} className="recent-event-card">
            <div className="recent-event-art" aria-hidden="true">
              {event.coverImage ? (
                <Image
                  src={event.coverImage}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"
                  style={{ objectPosition: focusFor(event.coverImage) }}
                />
              ) : (
                <SbgIcon name={ICON[event.tag]} tone={tone} size={40} />
              )}
            </div>
            <div className="recent-event-body">
              <p className="type-label recent-event-date">
                <span className={`swatch swatch-${tone}`} aria-hidden="true" />
                {formatDate(event.startsAt)}
              </p>
              <h3>
                <Link href={`/events/${event.slug}`} className="stretched">
                  {event.title.split(':')[0]}
                </Link>
              </h3>
              <p className="recent-event-summary">{event.summary}</p>
              <div className="recent-event-foot">
                <span>
                  {TAG_LABEL[event.tag]}, {event.format === 'IN_PERSON' ? 'on campus' : 'online'}
                </span>
                {recap && (
                  <Link href={`/blog/${recap}`} className="recent-event-recap">
                    Read the recap
                  </Link>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
