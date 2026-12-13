import type { CSSProperties } from 'react';

// Wording from Joel, 13 Dec 2026.
const STATEMENTS = [
  {
    num: '01',
    label: 'Our mission',
    tone: 'purple',
    text: 'To create an inclusive community where students across the University of Cape Coast can learn, build, and connect through cloud computing, software engineering, artificial intelligence, and emerging technologies.',
  },
  {
    num: '02',
    label: 'Our vision',
    tone: 'green',
    text: 'A University of Cape Coast where every student has the opportunity to graduate with practical building experience, industry-recognised skills, and a community of people to keep learning and building with, in Cape Coast and beyond.',
  },
] as const;

const WAYS = [
  {
    title: 'Learn by building',
    text: 'Every session has hands-on work. Each new concept gets used straight away in a lab, a challenge or a project.',
  },
  {
    title: 'Open to every department',
    text: 'You do not need to study computer science or have any experience to start. Membership and sessions are free.',
  },
  {
    title: 'Run by students',
    text: 'Students plan the sessions, lead the labs and help each other through the errors until everyone has it working.',
  },
] as const;

/** Why the group exists, in the shape other Student Builder Groups use: mission, vision, then how we work. */
export function MissionVision({ titleId }: { titleId: string }) {
  return (
    <div className="mv">
      <div className="mv-head" data-reveal="rise">
        <p className="type-label text-text-muted">Why we exist</p>
        <h2 id={titleId} className="section-title">Mission and vision</h2>
      </div>
      <div className="mv-statements" data-reveal="steps">
        {STATEMENTS.map((s, index) => (
          <article key={s.num} className={`mv-statement pillar-tone-${s.tone}`} style={{ '--i': index } as CSSProperties}>
            <p className="type-label">
              <span className={`swatch swatch-${s.tone}`} aria-hidden="true" />
              {s.num} / {s.label}
            </p>
            <h3 className="sr-only">{s.label}</h3>
            <p className="mv-text">{s.text}</p>
          </article>
        ))}
      </div>
      <div className="mv-ways">
        <p className="type-label text-text-muted">How we work</p>
        <ul data-reveal="steps">
          {WAYS.map((way, index) => (
            <li key={way.title} style={{ '--i': index } as CSSProperties}>
              <h3>{way.title}</h3>
              <p>{way.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
