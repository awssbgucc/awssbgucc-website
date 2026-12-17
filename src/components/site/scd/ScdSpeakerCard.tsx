import Image from 'next/image';
import { SCD_SPEAKER_KIND_LABELS } from '@/lib/content/scd';
import { initials } from '@/lib/content/selectors';

type Speaker = {
  name: string;
  role: string;
  org: string | null;
  kind: keyof typeof SCD_SPEAKER_KIND_LABELS;
  sessionTitle: string | null;
  photoUrl: string | null;
  linkedin: string | null;
};

const TONES = ['orange', 'blue', 'purple', 'pink', 'green'] as const;

/**
 * One speaker: the photo in a petal frame (initials on a kit colour when there is no photo), what they do on the day,
 * their name, role and the session they lead.
 */
export function ScdSpeakerCard({ speaker, index = 0, size = 'card' }: { speaker: Speaker; index?: number; size?: 'card' | 'feature' }) {
  const tone = TONES[index % TONES.length];
  return (
    <article className={`scd-speaker scd-speaker-${size} tone-${tone}`}>
      <div className="scd-speaker-photo">
        {speaker.photoUrl ? (
          <Image src={speaker.photoUrl} alt={`${speaker.name}, ${speaker.role}`} fill sizes={size === 'feature' ? '(min-width: 900px) 40vw, 100vw' : '(min-width: 900px) 22vw, 50vw'} />
        ) : (
          <span className="scd-speaker-initials" aria-hidden="true">{initials(speaker.name)}</span>
        )}
      </div>
      <div className="scd-speaker-text">
        <p className="type-label scd-speaker-kind">{SCD_SPEAKER_KIND_LABELS[speaker.kind]}</p>
        <h3 className="scd-speaker-name">{speaker.name}</h3>
        <p className="scd-speaker-role">{[speaker.role, speaker.org].filter(Boolean).join(', ')}</p>
        {speaker.sessionTitle && <p className="scd-speaker-session">{speaker.sessionTitle}</p>}
        {speaker.linkedin && size === 'card' && (
          <a href={speaker.linkedin} className="scd-speaker-link">
            LinkedIn<span className="sr-only">: {speaker.name}</span>
          </a>
        )}
      </div>
    </article>
  );
}
