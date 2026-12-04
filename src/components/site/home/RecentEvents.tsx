'use client';

import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from '@/components/site/motion/TransitionLink';
import { focusFor } from '@/lib/content/media';
import type { Event } from '@/lib/content/types';
import { formatDate } from '@/lib/format';
import { SbgIcon } from '../SbgIcon';
import { TAG_LABEL, TAG_TONE } from '../tone';

const ICON = { BOOTCAMP: 'ladder', BUILD: 'wrench', TALK: 'speaker', NETWORKING: 'teams', COMMUNITY_DAY: 'teams' } as const;

const AUTO_SLIDE_MS = 5500;

export function RecentEvents({ events, recaps }: { events: Event[]; recaps: Record<string, string> }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState<[number, number]>([0, Math.min(2, Math.max(0, events.length - 1))]);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  const syncScrollState = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || track.children.length === 0) return;

    const left = viewport.scrollLeft;
    const right = left + viewport.clientWidth;
    const origin = (track.children[0] as HTMLElement).offsetLeft;

    let firstVisible = 0;
    let lastVisible = 0;
    let foundFirst = false;

    for (let i = 0; i < track.children.length; i += 1) {
      const card = track.children[i] as HTMLElement;
      const cardStart = card.offsetLeft - origin;
      const cardEnd = cardStart + card.offsetWidth;
      const overlap = Math.min(right, cardEnd) - Math.max(left, cardStart);
      if (overlap > card.offsetWidth * 0.45) {
        if (!foundFirst) {
          firstVisible = i;
          foundFirst = true;
        }
        lastVisible = i;
      }
    }

    if (!foundFirst) {
      firstVisible = 0;
      lastVisible = 0;
    }
    setVisibleRange([firstVisible, lastVisible]);
  }, []);

  useEffect(() => {
    syncScrollState();
    window.addEventListener('resize', syncScrollState);
    return () => window.removeEventListener('resize', syncScrollState);
  }, [syncScrollState, events.length]);

  const scrollBehavior = useCallback((): ScrollBehavior => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'auto';
    }
    return 'smooth';
  }, []);

  const scrollToCard = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track || track.children.length === 0) return;

      const clampedIndex = Math.max(0, Math.min(index, track.children.length - 1));
      const origin = (track.children[0] as HTMLElement).offsetLeft;
      const target = (track.children[clampedIndex] as HTMLElement).offsetLeft - origin;
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);

      viewport.scrollTo({ left: Math.min(target, maxScroll), behavior: scrollBehavior() });
    },
    [scrollBehavior],
  );

  const stepSlide = useCallback(
    (direction: -1 | 1) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track || track.children.length <= 1) return;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (maxScroll <= 4) return;

      const origin = (track.children[0] as HTMLElement).offsetLeft;
      const left = viewport.scrollLeft;

      if (direction === 1) {
        if (left >= maxScroll - 6) {
          viewport.scrollTo({ left: 0, behavior: scrollBehavior() });
          return;
        }
        for (let i = 0; i < track.children.length; i += 1) {
          const cardLeft = (track.children[i] as HTMLElement).offsetLeft - origin;
          if (cardLeft > left + 12) {
            viewport.scrollTo({ left: Math.min(cardLeft, maxScroll), behavior: scrollBehavior() });
            return;
          }
        }
        viewport.scrollTo({ left: maxScroll, behavior: scrollBehavior() });
      } else {
        if (left <= 6) {
          viewport.scrollTo({ left: maxScroll, behavior: scrollBehavior() });
          return;
        }
        for (let i = track.children.length - 1; i >= 0; i -= 1) {
          const cardLeft = (track.children[i] as HTMLElement).offsetLeft - origin;
          if (cardLeft < left - 12) {
            viewport.scrollTo({ left: Math.max(0, cardLeft), behavior: scrollBehavior() });
            return;
          }
        }
        viewport.scrollTo({ left: 0, behavior: scrollBehavior() });
      }
    },
    [scrollBehavior],
  );

  useEffect(() => {
    if (events.length <= 1 || paused || interacting) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      if (viewport.scrollWidth - viewport.clientWidth <= 4) return;
      stepSlide(1);
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [events.length, paused, interacting, stepSlide]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepSlide(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepSlide(-1);
    }
  };

  if (events.length === 0) return null;

  const [startIdx, endIdx] = visibleRange;
  const rangeLabel =
    startIdx === endIdx
      ? `${startIdx + 1} of ${events.length}`
      : `${startIdx + 1} to ${endIdx + 1} of ${events.length}`;

  return (
    <div
      className="events-slider"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setInteracting(false);
        }
      }}
    >
      {events.length > 1 && (
        <div className="events-slider-bar">
          <div className="events-slider-meta">
            <span className="type-label text-lime" aria-live="polite">
              Showing {rangeLabel}
            </span>
            <div className="events-slider-dots" role="group" aria-label="Choose an event card">
              {events.map((event, index) => {
                const isLead = index === startIdx;
                const isVisible = index >= startIdx && index <= endIdx;
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => scrollToCard(index)}
                    aria-label={`View event ${index + 1}: ${event.title.split(':')[0]}`}
                    aria-current={isLead ? 'true' : undefined}
                    className={`events-slider-dot ${isLead ? 'is-lead' : isVisible ? 'is-visible' : ''}`}
                  >
                    <span aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="events-slider-controls">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume automatic event sliding' : 'Pause automatic event sliding'}
              aria-pressed={paused}
              className="reel-nav-btn"
            >
              {paused ? <Play aria-hidden size={18} /> : <Pause aria-hidden size={18} />}
            </button>
            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label="Previous events"
              className="reel-nav-btn"
            >
              <ChevronLeft aria-hidden size={20} />
            </button>
            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label="Next events"
              className="reel-nav-btn"
            >
              <ChevronRight aria-hidden size={20} />
            </button>
          </div>
        </div>
      )}

      <div
        ref={viewportRef}
        className="events-slider-viewport"
        role="region"
        aria-roledescription="carousel"
        aria-label="Community events"
        tabIndex={0}
        onScroll={syncScrollState}
        onKeyDown={handleKeyDown}
      >
        <div ref={trackRef} className="events-slider-track">
          {events.map((event) => {
            const tone = TAG_TONE[event.tag];
            const recap = event.recapPostId ? recaps[event.recapPostId] : undefined;
            return (
              <article key={event.id} className="recent-event-card">
                <div className="recent-event-art" aria-hidden="true">
                  {event.coverImage ? (
                    <Image
                      src={event.coverImage}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 86vw"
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
      </div>
    </div>
  );
}
