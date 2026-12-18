import type { CSSProperties } from 'react';
import { Cta } from '../Cta';

const FEATURES = [
  { label: 'Check in', tone: 'purple' },
  { label: 'Materials', tone: 'green' },
  { label: 'Submit work', tone: 'blue' },
  { label: 'XP and rewards', tone: 'pink' },
] as const;

// A drawn example, labelled as one, worked out with the seeded rules: nine check-ins at 50 XP, plus First session (10),
// Five sessions (50) and Three in a row (50), so 560 XP. Not anyone's real record.
const EXAMPLE_SESSIONS = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0];
const EXAMPLE_BADGES = [
  { label: 'First session', block: 'block-purple' },
  { label: 'Five sessions', block: 'block-green' },
  { label: 'Three in a row', block: 'block-blue' },
] as const;

/** What members do in the Builder Portal: the record itself, drawn, beside the way in. */
export function PortalIntro({ titleId }: { titleId: string }) {
  return (
    <div className="portal-intro">
      <div className="portal-intro-copy" data-reveal="rise">
        <p className="type-label text-text-muted">
          <span className="swatch swatch-green" aria-hidden="true" />
          Builder Portal
        </p>
        <h2 id={titleId} className="section-title">Keep a record of what you build</h2>
        <p>Sign in with Google to check in at sessions, get materials and share your work.</p>
        <ul className="portal-features">
          {FEATURES.map((f) => (
            <li key={f.label}>
              <span className={`swatch swatch-${f.tone}`} aria-hidden="true" />
              {f.label}
            </li>
          ))}
        </ul>
        <Cta href="/builder" variant="green">Open the Builder Portal</Cta>
      </div>
      <figure className="portal-record" aria-label="Example record: nine of twelve sessions attended, 560 XP and three achievements">
        <div className="portal-record-top" aria-hidden="true">
          <div>
            <p className="type-label text-text-muted">Example record</p>
            <p className="portal-record-name">Zero to Cloud Practitioner</p>
          </div>
          <p className="portal-record-xp">
            <strong>560</strong>
            <span className="type-label">XP</span>
          </p>
        </div>
        <ol className="portal-record-cells" data-reveal="cells" aria-hidden="true">
          {EXAMPLE_SESSIONS.map((on, index) => (
            <li key={index} className={on ? 'is-on' : undefined} style={{ '--i': index } as CSSProperties} />
          ))}
        </ol>
        <div className="portal-record-scale type-label text-text-muted" aria-hidden="true">
          <span>Week 1</span>
          <span>Week 12</span>
        </div>
        <ul className="portal-record-badges" aria-hidden="true">
          {EXAMPLE_BADGES.map((b) => <li key={b.label} className={b.block}>{b.label}</li>)}
        </ul>
      </figure>
    </div>
  );
}
