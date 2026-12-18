import Image from 'next/image';
import { Cta } from '../Cta';
import { eventPhoto, focusFor, type EventPhotoId } from '@/lib/content/media';

// Approved From Code to Cloud photos (Joel approved the whole set, 17 Nov 2026), ordered so faces and rooms alternate.
const STRIP: EventPhotoId[] = [
  'fcc-everyone',
  'fcc-smile-in-glasses',
  'fcc-help-at-keyboard',
  'fcc-quiz-prizes',
  'fcc-pair-at-laptop',
  'fcc-team-lineup-smiles',
  'fcc-hand-raised',
  'fcc-three-at-screen',
  'fcc-friends-smiling',
  'fcc-speaker-gesturing',
  'fcc-working-together',
  'fcc-whole-room',
];

/**
 * Square photos drifting left in a loop (CSS only). The second copy is hidden from assistive technology and exists only
 * to close the loop. Paused on hover and focus; with reduced motion it stands still and scrolls by hand instead.
 */
export function HomePhotoStrip({ caption, href }: { caption: string; href: string }) {
  const photos = STRIP.map((id) => eventPhoto(id));
  const frames = (copy: 0 | 1) =>
    photos.map((p) => (
      <li key={`${copy}-${p.id}`} className="photo-strip-frame" aria-hidden={copy === 1 || undefined}>
        <Image src={p.src} alt={copy === 0 ? p.alt : ''} fill sizes="(min-width: 768px) 300px, 200px" style={{ objectPosition: focusFor(p.src) }} />
      </li>
    ));
  return (
    <section className="photo-strip" aria-label={caption}>
      <div className="photo-strip-window">
        <ul className="photo-strip-track">
          {frames(0)}
          {frames(1)}
        </ul>
      </div>
      <div className="photo-strip-caption">
        <p className="type-label text-text-muted">{caption}</p>
        <Cta href={href} variant="arrow">See the event</Cta>
      </div>
    </section>
  );
}
