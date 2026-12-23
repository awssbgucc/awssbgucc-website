import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Cta } from '../Cta';
import { SectionHead } from '../SectionHead';
import { Link } from '../motion/TransitionLink';

// What happens at every bootcamp session, as the home page has always described it.
const SESSION_STEPS = [
  { step: 'Concepts', text: 'Core AWS services and exam topics, explained through everyday examples.' },
  { step: 'Hands-on labs', text: 'Straight into the AWS console to deploy live projects, like a Hostel Finder site on Amazon S3.' },
  { step: 'Troubleshooting', text: 'When a bucket policy or config fails, facilitators and classmates fix it together.' },
  { step: 'Review quizzes', text: 'A Kahoot quiz on recent topics, with AWS swag for top scorers.' },
];

type Format = { title: string; short: string; href: string; tone: 'blue' | 'green' | 'pink' };

/** Programmes, not single events: the bootcamp first, then the other formats, each linking to where it lives. */
export function WhatWeRun({ titleId, recapSlug, scdEnabled, scdRegistering = false }: { titleId: string; recapSlug?: string; scdEnabled: boolean; scdRegistering?: boolean }) {
  const formats: Format[] = [
    {
      title: 'Online talks',
      short: 'Evenings on Google Meet with engineers and cloud practitioners.',
      href: '/events',
      tone: 'blue',
    },
    {
      title: 'Hands-on build sessions',
      short: 'Labs on campus where students deploy real projects on AWS.',
      href: '/events',
      tone: 'green',
    },
    ...(scdEnabled
      ? [
          {
            title: 'AWS Student Community Day',
            short: scdRegistering
              ? 'Our biggest day of the year, with talks and a hackathon final. Free, and registration is open.'
              : 'Our biggest day of the year, with talks and a hackathon final.',
            href: '/scd',
            tone: 'pink',
          } satisfies Format,
        ]
      : []),
  ];

  return (
    <>
      <SectionHead label="What we run" title="Programmes and sessions" id={titleId} action={<Cta href="/events" variant="arrow">All events</Cta>} />

      <article className="programme-hero" aria-labelledby="bootcamp-home-title">
        <figure className="programme-hero-flyer flyer-frame" data-reveal="mask">
          <Image
            src="/media/events/zero-to-cloud.webp"
            alt="Flyer for Zero to Cloud Practitioner, a 12-week bootcamp starting Sat 17 Oct 2026"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
          />
        </figure>
        <div className="programme-hero-body">
          <p className="type-label text-lavender flex items-center gap-2">
            <span className="swatch swatch-purple" aria-hidden="true" />
            Bootcamp, with CITSA
          </p>
          <h3 id="bootcamp-home-title">Zero to Cloud Practitioner</h3>
          <p className="programme-hero-lede">A 12-week programme for the AWS Certified Cloud Practitioner exam, with practical work on AWS in every session.</p>
          <dl className="programme-facts">
            <div className="tone-top-purple"><dt className="sr-only">When</dt><dd><strong>Saturdays</strong><span>4:30 to 6:00 PM</span></dd></div>
            <div className="tone-top-green"><dt className="sr-only">Where</dt><dd><strong>LT5</strong><span>University of Cape Coast</span></dd></div>
            <div className="tone-top-blue"><dt className="sr-only">Length</dt><dd><strong>12 weeks</strong><span>from Sat 17 Oct 2026</span></dd></div>
          </dl>
          <p className="type-label text-text-muted programme-flow-label">At every session</p>
          <ol className="programme-flow">
            {SESSION_STEPS.map((s, index) => (
              <li key={s.step} title={s.text}>
                <span className="type-label">{String(index + 1).padStart(2, '0')}</span>
                <strong>{s.step}</strong>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-6">
            <Cta href="/events#bootcamp" variant="arrow">Schedule and voucher terms</Cta>
            {recapSlug && <Cta href={`/blog/${recapSlug}`} variant="arrow">Read a session recap</Cta>}
          </div>
        </div>
      </article>

      <ul className="format-row" data-reveal="steps">
        {formats.map((format, index) => (
          <li key={format.title} className={`format-row-item pillar-tone-${format.tone}`} style={{ '--i': index } as CSSProperties}>
            <h3>
              <Link href={format.href} className="stretched">{format.title}</Link>
            </h3>
            <p>{format.short}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
