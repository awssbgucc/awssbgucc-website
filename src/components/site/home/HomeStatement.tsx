import type { CSSProperties } from 'react';
import { Cta } from '../Cta';

// The mission in one line (Joel, 18 Dec 2026: the full mission and vision live on /about#mission).
const WAYS = [
  { title: 'Learn by building', text: 'Every session has hands-on work.', tone: 'purple' },
  { title: 'Open to every department', text: 'No experience needed. Membership is free.', tone: 'green' },
  { title: 'Run by students', text: 'Students plan the sessions and lead the labs.', tone: 'blue' },
] as const;

/** Who we are, as one large statement with its three verbs in the kit's colours, then how we work in one line each. */
export function HomeStatement({ titleId }: { titleId: string }) {
  return (
    <div className="statement">
      <p className="type-label text-text-muted flex items-center gap-2">
        <span className="swatch swatch-green" aria-hidden="true" />
        Who we are
      </p>
      <h2 id={titleId} className="statement-title" data-reveal="rise">
        A community where UCC students <em className="text-lavender">learn</em>, <em className="text-lime">build</em> and{' '}
        <em className="text-sky">connect</em> through cloud, software and AI.
      </h2>
      <div className="statement-ways">
        <ul data-reveal="steps">
          {WAYS.map((way, index) => (
            <li key={way.title} style={{ '--i': index } as CSSProperties}>
              <h3>
                <span className={`swatch swatch-${way.tone}`} aria-hidden="true" />
                {way.title}
              </h3>
              <p>{way.text}</p>
            </li>
          ))}
        </ul>
        <Cta href="/about#mission" variant="arrow">Mission and vision</Cta>
      </div>
    </div>
  );
}
