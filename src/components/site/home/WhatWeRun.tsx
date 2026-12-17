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

type Format = { title: string; text: string; href: string; tone: 'blue' | 'green' | 'pink' };

/** Programmes, not single events: the bootcamp first, then the other formats, each linking to where it lives. */
export function WhatWeRun({ titleId, recapSlug, scdEnabled }: { titleId: string; recapSlug?: string; scdEnabled: boolean }) {
  const formats: Format[] = [
    {
      title: 'Online talks',
      text: 'Evening sessions on Google Meet with engineers and cloud practitioners covering careers, DevOps and real-world systems.',
      href: '/events',
      tone: 'blue',
    },
    {
      title: 'Hands-on build sessions',
      text: 'In-person labs on campus where students deploy real projects on AWS and debug issues side by side with facilitators.',
      href: '/events',
      tone: 'green',
    },
    ...(scdEnabled
      ? [
          {
            title: 'AWS Student Community Day',
            text: 'Our biggest day of the year: talks, workshops and the wider Ghana cloud community in one room.',
            href: '/scd',
            tone: 'pink',
          } satisfies Format,
        ]
      : []),
  ];

  return (
    <>
      <SectionHead label="What we run" title="Programmes and sessions" id={titleId} action={<Cta href="/events" variant="arrow">All events</Cta>}>
        Training bootcamps, hands-on build sessions on campus and talks with people in the industry. Every session is free.
      </SectionHead>

      <article className="programme-feature" aria-labelledby="bootcamp-home-title">
        <div className="programme-feature-flyer">
          <figure className="programme-flyer">
            <div className="flyer-frame" data-reveal="mask">
              <Image
                src="/media/events/zero-to-cloud.webp"
                alt="Flyer for Zero to Cloud Practitioner, a 12-week bootcamp starting Sat 17 Oct 2026"
                fill
                sizes="(min-width: 1024px) 520px, 100vw"
              />
            </div>
            <figcaption>Bootcamp flyer</figcaption>
          </figure>
          <dl className="fact-grid fact-grid-tight">
            <div><dt>When</dt><dd>Saturdays, 4:30 to 6:00 PM</dd></div>
            <div><dt>Where</dt><dd>LT5, University of Cape Coast</dd></div>
            <div className="col-span-full"><dt>Length</dt><dd>12 weeks, from Sat 17 Oct 2026</dd></div>
          </dl>
        </div>
        <div className="programme-feature-body" data-reveal="rise">
          <p className="type-label text-lavender">
            <span className="swatch swatch-purple" aria-hidden="true" />
            Bootcamp, with CITSA
          </p>
          <h3 id="bootcamp-home-title">Zero to Cloud Practitioner</h3>
          <p>
            A 12-week programme with the Computer Science and Information Technology Student Association (CITSA) that prepares students for the
            AWS Certified Cloud Practitioner exam (CLF-C02), with practical work on AWS in every session.
          </p>
          <p className="type-label text-text-muted programme-steps-label">At every session</p>
          <ol className="programme-steps">
            {SESSION_STEPS.map((s, index) => (
              <li key={s.step}>
                <span className="type-label">{String(index + 1).padStart(2, '0')}</span>
                <strong>{s.step}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-6">
            <Cta href="/events#bootcamp" variant="arrow">Schedule and voucher terms</Cta>
            {recapSlug && <Cta href={`/blog/${recapSlug}`} variant="arrow">Read a session recap</Cta>}
          </div>
        </div>
      </article>

      <ul className="format-grid" data-reveal="steps" style={{ '--cols': formats.length } as CSSProperties}>
        {formats.map((format, index) => (
          <li key={format.title} className={`format-card pillar-tone-${format.tone}`} style={{ '--i': index } as CSSProperties}>
            <h3>
              <Link href={format.href} className="stretched">{format.title}</Link>
            </h3>
            <p>{format.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
