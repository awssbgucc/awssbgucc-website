import type { CSSProperties } from 'react';
import { Cta } from '../Cta';

const POINTS = [
  { title: 'Check in at sessions', text: 'Enter the code shown at the session, and your attendance goes on your record.' },
  { title: 'Get session materials', text: 'Session slides, bootcamp study packs and lab instructions in one place.' },
  { title: 'Submit your work', text: 'Hand in challenge work and share the projects you build in the member showcase.' },
  { title: 'Earn XP and rewards', text: 'Check-ins and completed work earn XP, achievements and rewards.' },
];

/** What members do in the Builder Portal, with the way in. */
export function PortalIntro({ titleId }: { titleId: string }) {
  return (
    <div className="portal-intro">
      <div className="portal-intro-copy" data-reveal="rise">
        <p className="type-label text-text-muted">
          <span className="swatch swatch-purple" aria-hidden="true" />
          Builder Portal
        </p>
        <h2 id={titleId} className="section-title">Keep a record of what you build</h2>
        <p>
          Members sign in with Google to check in at sessions, get materials and share their work. Every session you attend and every project
          you ship stays on your record.
        </p>
        <Cta href="/builder" variant="green">Open the Builder Portal</Cta>
      </div>
      <ol className="portal-points" data-reveal="steps">
        {POINTS.map((point, index) => (
          <li key={point.title} style={{ '--i': index } as CSSProperties}>
            <span className="type-label">{String(index + 1).padStart(2, '0')}</span>
            <h3>{point.title}</h3>
            <p>{point.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
