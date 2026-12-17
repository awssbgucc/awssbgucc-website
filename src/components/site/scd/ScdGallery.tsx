'use client';

import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

export type GalleryPhoto = { src: string; alt: string; focus: string };

/** Each card keeps its kit colour; the middle card (blue) holds the group photo and never changes. */
const SIDES = [
  { place: 1, tone: 'purple' },
  { place: 2, tone: 'orange' },
  { place: 4, tone: 'green' },
  { place: 5, tone: 'pink' },
] as const;

/** The side cards change one at a time in this order, so the change moves around the row. */
const TURNS = [0, 3, 1, 2];
const EVERY_MS = 3600;
const FADE_MS = 900;
/** A photo that has not loaded by then is skipped for now, so one slow photo never stops the others. */
const LOAD_MS = 8000;

type Card = { shown: number; next: number | null; ready: boolean };

const SIDE_SIZES = '(min-width: 900px) 17vw, 50vw';

/**
 * Photos from our past events under the hero: the group photo in the middle, and four side cards that take turns
 * changing to another photo from the pool. A photo is on at most one card at a time: the queue holds only the photos
 * not on a card, a new photo fades in once it has loaded, and the one it replaces goes back to the end of the queue.
 * The photos hold still on hover, in a background tab, off screen, under reduced motion, and when paused.
 */
export function ScdGallery({ middle, pool }: { middle: GalleryPhoto; pool: GalleryPhoto[] }) {
  const [cards, setCards] = useState<Card[]>(() => SIDES.map((_, i) => ({ shown: i, next: null, ready: false })));
  const cardsRef = useRef(cards);
  const queue = useRef<number[]>(pool.map((_, i) => i).slice(SIDES.length));
  const turn = useRef(0);
  const root = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [calm, setCalm] = useState(true);

  useEffect(() => {
    cardsRef.current = cards;
  }, [cards]);

  // A photo that fails or is slow to load goes back to the queue and the card keeps its photo.
  const skip = useCallback((k: number) => {
    const card = cardsRef.current[k];
    if (card.next === null) return;
    queue.current.push(card.next);
    setCards(cardsRef.current.map((c, i) => (i === k ? { ...c, next: null, ready: false } : c)));
  }, []);

  // A different order on each visit. Only the queue is shuffled, so the first paint matches the server's.
  useEffect(() => {
    const q = queue.current;
    for (let i = q.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [q[i], q[j]] = [q[j], q[i]];
    }
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setCalm(motion.matches);
    const onVisibility = () => setVisible(document.visibilityState === 'visible');
    onMotion();
    onVisibility();
    motion.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    if (root.current) observer.observe(root.current);
    return () => {
      motion.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, []);

  const running = !paused && !hovered && inView && visible && !calm && pool.length > SIDES.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const current = cardsRef.current;
      if (current.some((card) => card.next !== null)) return;
      const next = queue.current.shift();
      if (next === undefined) return;
      const k = TURNS[turn.current % TURNS.length];
      turn.current += 1;
      setCards(current.map((card, i) => (i === k ? { ...card, next, ready: false } : card)));
    }, EVERY_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  // Once the new photo has faded in, it becomes the card's photo and the old one rejoins the queue.
  useEffect(() => {
    const k = cards.findIndex((card) => card.next !== null && card.ready);
    if (k < 0) return;
    const timer = window.setTimeout(() => {
      const card = cardsRef.current[k];
      if (card.next === null) return;
      queue.current.push(card.shown);
      setCards(cardsRef.current.map((c, i) => (i === k ? { shown: card.next as number, next: null, ready: false } : c)));
    }, FADE_MS + 60);
    return () => window.clearTimeout(timer);
  }, [cards]);

  useEffect(() => {
    const k = cards.findIndex((card) => card.next !== null && !card.ready);
    if (k < 0) return;
    const timer = window.setTimeout(() => skip(k), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [cards, skip]);

  const loaded = (k: number) => setCards((all) => all.map((card, i) => (i === k && card.next !== null ? { ...card, ready: true } : card)));

  // Both layers are keyed by photo, so when the incoming photo becomes the card's photo React keeps its loaded element
  // and only drops the old one: nothing reloads and nothing flashes.
  const side = (k: number) => {
    const { place, tone } = SIDES[k];
    const { shown, next, ready } = cards[k];
    const layers = next === null ? [shown] : [shown, next];
    return (
      <li key={place} className={`scd-gallery-${place} tone-${tone}`} style={{ '--i': place - 1 } as CSSProperties}>
        <div className="scd-gallery-frame">
          {layers.map((index) => {
            const incoming = index === next;
            return (
              <Image
                key={index}
                src={pool[index].src}
                alt={incoming ? '' : pool[index].alt}
                aria-hidden={incoming || undefined}
                fill
                sizes={SIDE_SIZES}
                loading={incoming ? 'eager' : undefined}
                className={incoming ? `scd-gallery-next${ready ? ' is-in' : ''}` : undefined}
                style={{ objectPosition: pool[index].focus }}
                onLoad={incoming ? () => loaded(k) : undefined}
                onError={incoming ? () => skip(k) : undefined}
              />
            );
          })}
        </div>
      </li>
    );
  };

  return (
    <div className="scd-gallery-wrap">
      <ul
        ref={root}
        className="scd-gallery"
        aria-label="Photos from our past events"
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        {side(0)}
        {side(1)}
        <li className="scd-gallery-3 tone-blue" style={{ '--i': 2 } as CSSProperties}>
          <div className="scd-gallery-frame">
            <Image src={middle.src} alt={middle.alt} fill priority sizes="(min-width: 900px) 32vw, 100vw" style={{ objectPosition: middle.focus }} />
          </div>
        </li>
        {side(2)}
        {side(3)}
      </ul>
      <button type="button" className="scd-gallery-toggle" onClick={() => setPaused((p) => !p)}>
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        <span>{paused ? 'Play the photos' : 'Pause the photos'}</span>
      </button>
    </div>
  );
}
