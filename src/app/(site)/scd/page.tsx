import type { Metadata } from 'next';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Link } from '@/components/site/motion/TransitionLink';
import { EditionAgenda } from '@/components/site/edition/EditionAgenda';
import { PartnerTile } from '@/components/site/PartnerTile';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdCountdown } from '@/components/site/scd/ScdCountdown';
import { ScdGallery, type GalleryPhoto } from '@/components/site/scd/ScdGallery';
import { ScdLogoStacked } from '@/components/site/scd/ScdLogo';
import { ScdSkyline } from '@/components/site/scd/ScdSkyline';
import { ScdSpeakerCard } from '@/components/site/scd/ScdSpeakerCard';
import { ScdSymbol } from '@/components/site/scd/ScdSymbol';
import { ThemeTeaser } from '@/components/site/scd/ThemeTeaser';
import { Container } from '@/components/ui/Container';
import { AWS_LOGO } from '@/lib/brand';
import { eventPhoto, focusFor, type EventPhotoId } from '@/lib/content/media';
import { getScd, getSiteSettings } from '@/lib/content/queries';
import {
  SCD_ABOUT,
  SCD_CONTACT,
  SCD_EDITION,
  SCD_HACKATHON,
  SCD_HACKATHON_PARTNER,
  SCD_NAME,
  SCD_NUMBERS,
  SCD_PACKAGES,
  SCD_PROGRAMME,
  SCD_REGISTRATION_HELP,
  SCD_SUBHEAD,
  SCD_VOLUNTEER_PERKS_LINE,
  formatCedis,
  scdEvent,
  scdVolunteerWindow,
} from '@/lib/content/scd';
import { dateParts, formatDate, formatTime } from '@/lib/format';
import { eventPhase, googleCalendarUrl } from '@/lib/scd-calendar';
import { SCD_SYMBOL_ROW, type ScdSymbolName } from '@/lib/scd-symbols';
import { AWS_EVENT_TERMS_URL, SITE_URL } from '@/lib/site';
import { scdStructuredData, toJsonLd } from '@/lib/structured-data';

export const metadata: Metadata = {
  title: 'AWS Student Community Day Cape Coast 2027',
  description:
    'AWS Student Community Day Cape Coast, Sat 13 Feb 2027 at the SGS Auditorium, University of Cape Coast: a free, student-led cloud and AI conference with a keynote, three focus sessions, an industry panel and a hackathon final. Registration is open on Meetup.',
};

/**
 * Photos from From Code to Cloud under the hero (ScdGallery). The group photo holds the middle; the four side cards take
 * turns through the photos Joel picked in chat (14 and 15 Dec 2026), never showing one photo on two cards. The first
 * four are the first paint. Alt text comes from the media manifest.
 */
const GALLERY_MIDDLE: EventPhotoId = 'fcc-whole-room';
const GALLERY_POOL: EventPhotoId[] = [
  'fcc-speaker-gesturing',
  'fcc-braids-smile',
  'fcc-looking-at-screen',
  'fcc-friends-smiling',
  'fcc-help-at-keyboard',
  'fcc-cap-with-phone',
  'fcc-three-at-screen',
  'fcc-striped-polo-smile',
  'fcc-question-from-seat',
  'fcc-team-four-banner',
  'fcc-helping-two',
  'fcc-phones-in-hand',
  'fcc-reading-from-phone',
  'fcc-pair-listening',
  'fcc-at-the-title-slide',
  'fcc-help-checked-shirt',
  'fcc-three-at-the-bench',
  'fcc-from-the-floor',
  'fcc-speaker-by-wall',
  'fcc-phone-and-laptop',
  'fcc-two-at-desktops',
  'fcc-starter-portfolio',
];

function galleryPhoto(id: EventPhotoId): GalleryPhoto {
  const { src, alt } = eventPhoto(id);
  return { src, alt, focus: focusFor(src) };
}

/** Shown beside "Speaker lineup drops soon": the symbols of the three parts of the day with speakers. */
const SPEAKER_SYMBOLS: ScdSymbolName[] = ['sunrise', 'sea', 'petals'];

/** The volunteer panel's symbols, in ink, with the middle one in white. */
const PANEL_SYMBOLS: ScdSymbolName[] = ['bird', 'flower', 'grass', 'rings', 'petals', 'sunrise', 'palm', 'river', 'sea'];

/** The AWS logo line is about 1.2 times the title's size: 46px tall on phones, 100px at most. */
const LOGO_SIZES = '(min-width: 1320px) 170px, (min-width: 600px) 13vw, 80px';

const KIND_ORDER = ['KEYNOTE', 'SESSION', 'MODERATOR', 'PANELLIST', 'JUDGE', 'HOST'];

// The header carries the event menu (Nav). Facts come from src/lib/content/scd.ts unless the dashboard has its own; the
// agenda, speakers, sponsors and questions come from the dashboard, and an empty one shows its outline.
export default async function ScdPage() {
  const s = await getSiteSettings();
  const { sessions, speakers, faqs, sponsors } = await getScd();
  const day = scdEvent(s);
  const now = new Date();
  const phase = eventPhase(day.startsAt, day.endsAt, now);
  const hackathonOpen = now >= SCD_HACKATHON.opensAt && now <= SCD_HACKATHON.closesAt;
  const hackathonDone = now > SCD_HACKATHON.closesAt;
  const volunteerWindow = scdVolunteerWindow(s, now);
  const volunteersOpen = !volunteerWindow.pastDeadline;
  const date = formatDate(day.startsAt);
  const hours = `${formatTime(day.startsAt)} to ${formatTime(day.endsAt)}`;
  const calendar = googleCalendarUrl({
    title: `${SCD_NAME} ${SCD_EDITION}`,
    start: day.startsAt,
    end: day.endsAt,
    location: day.venue,
    details: `A keynote, three focus sessions, an industry panel and the student hackathon final. Free: register at ${day.registerUrl}`,
    url: `${SITE_URL}/scd`,
  });
  const tiers = [
    ...SCD_PACKAGES.map((p) => ({ name: p.name, price: p.price, tone: p.tone })),
    { name: SCD_HACKATHON_PARTNER.name, price: SCD_HACKATHON_PARTNER.price, tone: 'green' as const },
  ].sort((a, b) => b.price - a.price);
  const onStage = [...speakers].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.order - b.order).slice(0, 4);

  // Questions from the dashboard replace these, which answer only what the deck, the plan and Joel have confirmed.
  // TODO(joel): food on the day and what to bring, before they can be answered here.
  const questions = faqs.length > 0 ? faqs : [
    {
      id: 'who',
      question: 'Who is it for?',
      answer: 'Students, developers and anyone in Cape Coast learning cloud, data or AI. You do not need years of experience: the focus sessions start with cloud foundations.',
    },
    {
      id: 'register',
      question: 'How do I get a place?',
      answer: `It is free. Register on the event's Meetup page, through any Register button on this page. If registering gives you trouble, call ${SCD_REGISTRATION_HELP.text}.`,
    },
    {
      id: 'hackathon',
      question: 'How does the hackathon work?',
      answer: 'Teams build online from 11 to 24 January 2027. Five finalist teams present on the main stage on the day, and the top three win prizes and trophies.',
    },
    {
      id: 'help',
      question: 'Can I help run the day?',
      answer: `Yes. The volunteer page lists the teams and what each one does. Apply there${volunteersOpen ? ` by ${formatDate(volunteerWindow.closesAt)}` : ''}. ${SCD_VOLUNTEER_PERKS_LINE}`,
    },
    {
      id: 'sponsor',
      question: 'Can my organisation support the day?',
      answer: `Yes. Packages start at ${formatCedis(Math.min(...tiers.map((t) => t.price)))}, and in-kind support counts too. The sponsor page has the packages, the deck and our contacts.`,
    },
  ];

  return (
    <>
      {phase !== 'after' && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(
              scdStructuredData({
                name: `${SCD_NAME} ${SCD_EDITION}`,
                description: SCD_SUBHEAD,
                startsAt: day.startsAt,
                endsAt: day.endsAt,
                venue: day.venue,
                registerUrl: day.registerUrl,
                image: eventPhoto(GALLERY_MIDDLE).src,
              }),
            ),
          }}
        />
      )}
      <section className="scd-hero" aria-labelledby="scd-title">
        <Container>
          <div className="scd-hero-head">
            {/* Three lines: the AWS logo (Joel, 15 Dec 2026; COMPLIANCE.md rule 2), the day, the place. Read as one name. */}
            <h1 id="scd-title" className="scd-title">
              <span className="scd-title-aws">
                <Image src={AWS_LOGO.onDark.src} alt={AWS_LOGO.alt} width={AWS_LOGO.onDark.width} height={AWS_LOGO.onDark.height} sizes={LOGO_SIZES} priority className="only-dark" />
                <Image src={AWS_LOGO.onLight.src} alt={AWS_LOGO.alt} width={AWS_LOGO.onLight.width} height={AWS_LOGO.onLight.height} sizes={LOGO_SIZES} priority className="only-light" />
              </span>{' '}
              <span className="scd-title-main">{SCD_NAME.replace(/^AWS /, '')}</span>{' '}
              <span className="scd-title-place">Cape Coast</span>
            </h1>
            <p className="scd-sub">
              {phase === 'after'
                ? `The first ${SCD_NAME} in Cape Coast took place on ${date}. Thank you to everyone who came, and to every speaker, volunteer and partner who made it happen.`
                : SCD_SUBHEAD}
            </p>
            <ThemeTeaser theme={s.scdTheme} />
            <dl className="scd-hero-facts">
              <div className="tone-orange">
                <dt>Date</dt>
                <dd>{date}</dd>
              </div>
              <div className="tone-blue">
                <dt>Time</dt>
                <dd>{hours}</dd>
              </div>
              <div className="tone-green">
                <dt>Venue</dt>
                <dd>{day.venue}</dd>
              </div>
            </dl>
            {phase !== 'after' && (
              <>
                <div className="scd-actions">
                  <ScdButton href={day.registerUrl}>Register for free</ScdButton>
                  <ScdButton href="#programme" variant="line">See the programme</ScdButton>
                </div>
                <p className="scd-terms">
                  Registration is on Meetup. By registering, you agree to the <a href={AWS_EVENT_TERMS_URL}>AWS Event Terms and Conditions</a>. For
                  help registering, call <a href={SCD_REGISTRATION_HELP.href}>{SCD_REGISTRATION_HELP.text}</a>.
                </p>
              </>
            )}
            <ScdSkyline className="scd-skyline" />
          </div>
          <ScdGallery middle={galleryPhoto(GALLERY_MIDDLE)} pool={GALLERY_POOL.map(galleryPhoto)} />
        </Container>
      </section>

      <div className="scd-row" aria-hidden="true">
        <Container>
          <div className="scd-row-inner" data-reveal="pop">
            {SCD_SYMBOL_ROW.map((name, index) => (
              <span key={name} style={{ '--i': index } as CSSProperties}>
                <ScdSymbol name={name} />
              </span>
            ))}
          </div>
        </Container>
      </div>

      {phase !== 'after' && (
        <section className="scd-count" aria-labelledby="count-title">
          <Container>
            <div className="scd-count-grid">
              <div>
                <p className="type-label">{phase === 'during' ? 'Today' : 'Countdown'}</p>
                <h2 id="count-title" className="scd-h2">
                  <span className="scd-line">{date},</span> <em className="scd-line">{formatTime(day.startsAt)}.</em>
                </h2>
                <p className="scd-copy">{`${day.venue}. The day runs ${hours}.`}</p>
                {phase === 'before' && (
                  <div className="scd-calendar">
                    <ScdButton href={day.registerUrl}>Register for free</ScdButton>
                    <ScdButton href={calendar} variant="line">Add to Google Calendar</ScdButton>
                    <ScdButton href="/scd/calendar.ics" variant="text" download>Apple, Outlook and others</ScdButton>
                  </div>
                )}
              </div>
              <ScdCountdown startsAt={day.startsAt.toISOString()} endsAt={day.endsAt.toISOString()} now={now.getTime()} venue={day.venue} />
            </div>
          </Container>
        </section>
      )}

      <section className="scd-band" id="about" aria-labelledby="about-title">
        <Container>
          <div className="scd-split scd-about">
            <div>
              <p className="type-label">What it is</p>
              <h2 id="about-title" className="scd-h2">
                {SCD_ABOUT.title.map((line, index) =>
                  index === SCD_ABOUT.title.length - 1 ? (
                    <em key={line} className="scd-line">{line}</em>
                  ) : (
                    <span key={line} className="scd-line">{line}{' '}</span>
                  ),
                )}
              </h2>
            </div>
            <div className="scd-about-copy">
              {SCD_ABOUT.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
          <ul className="scd-numbers" data-reveal="steps">
            {SCD_NUMBERS.map((n, index) => (
              <li key={n.label} className={`tone-${n.tone}`} style={{ '--i': index } as CSSProperties}>
                <ScdSymbol name={n.symbol} />
                <strong>{n.value}</strong>
                <span>{n.label}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="scd-band" id="programme" aria-labelledby="programme-title">
        <Container>
          <div className="scd-intro">
            <div>
              <p className="type-label">{hours}</p>
              <h2 id="programme-title" className="scd-h2">
                <span className="scd-line">What happens</span> <em className="scd-line">on the day.</em>
              </h2>
            </div>
            <p>{sessions.length > 0 ? 'The full running order. Speakers are on the speakers page.' : 'Session times and speakers go up here as they are confirmed.'}</p>
          </div>
          {sessions.length > 0 ? (
            <EditionAgenda sessions={sessions} />
          ) : (
            <ol className="scd-day" data-reveal="steps">
              {SCD_PROGRAMME.map((slot, index) => (
                <li key={slot.title} className={`tone-${slot.tone}`} style={{ '--i': index } as CSSProperties}>
                  <ScdSymbol name={slot.symbol} />
                  <span className="scd-slot-tag">{slot.tag}</span>
                  <h3>{slot.title}</h3>
                  <p>{slot.detail}</p>
                </li>
              ))}
            </ol>
          )}
        </Container>
      </section>

      <section className="scd-band scd-band-flush" id="hackathon" aria-labelledby="hackathon-title">
        <Container>
          <div className="scd-panel scd-panel-pink">
            <div className="scd-intro">
              <div>
                <p className="type-label">The hackathon</p>
                <h2 id="hackathon-title" className="scd-h2">
                  <span className="scd-line">Build it online.</span> <span className="scd-line">Defend it on stage.</span>
                </h2>
              </div>
              <div>
                <p>Teams build online from 11 to 24 January 2027. Five finalist teams then present on the main stage, and the top three win prizes and trophies.</p>
                <p className="scd-hack-state">
                  {hackathonDone
                    ? `Building has closed. The five finalist teams present on ${date}.`
                    : hackathonOpen
                      ? 'Teams are building now, until 24 January.'
                      : 'Sign-ups open soon. The Meetup group hears first.'}
                </p>
              </div>
            </div>
            <ol className="scd-stages">
              <li>
                <span>11 to 24 Jan 2027</span>
                <strong>Build</strong>
                <p>Teams build online over two weeks.</p>
              </li>
              <li>
                <span>After 24 Jan</span>
                <strong>Shortlist</strong>
                <p>Five finalist teams are chosen to present.</p>
              </li>
              <li>
                <span>{date}</span>
                <strong>Stage</strong>
                <p>Finalists present to the judges. The top three win prizes and trophies.</p>
              </li>
            </ol>
            {!hackathonDone && (
              <div className="scd-actions">
                <ScdButton href={s.meetupUrl} variant="ink">Hear when sign-ups open</ScdButton>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="scd-band" id="speakers" aria-labelledby="speakers-title">
        <Container>
          {onStage.length > 0 ? (
            <>
              <div className="scd-intro">
                <div>
                  <p className="type-label">Speakers</p>
                  <h2 id="speakers-title" className="scd-h2">
                    <span className="scd-line">Who you will</span> <em className="scd-line">hear from.</em>
                  </h2>
                </div>
                <p>Every name here has said yes. More are added as they confirm.</p>
              </div>
              <ul className="scd-speaker-grid" data-reveal="steps">
                {onStage.map((speaker, index) => (
                  <li key={speaker.id} style={{ '--i': index } as CSSProperties}>
                    <ScdSpeakerCard speaker={speaker} index={index} />
                  </li>
                ))}
              </ul>
              <ScdButton href="/scd/speakers" variant="text">All speakers</ScdButton>
            </>
          ) : (
            <div className="scd-soon">
              <div className="scd-soon-symbols" aria-hidden="true">
                {SPEAKER_SYMBOLS.map((name) => <ScdSymbol key={name} name={name} />)}
              </div>
              <p className="type-label">Speakers</p>
              <h2 id="speakers-title" className="scd-h2">
                Speaker lineup <em>drops soon.</em>
              </h2>
              <p className="scd-copy">No placeholders: every name we publish has confirmed. Join the Meetup group to see the lineup first.</p>
            </div>
          )}
        </Container>
      </section>

      {phase !== 'after' && (
        <section className="scd-band scd-band-flush" id="volunteer" aria-labelledby="volunteer-title">
          <Container>
            <div className="scd-panel scd-panel-blue scd-volunteer">
              <div>
                <p className="type-label">Volunteer</p>
                <h2 id="volunteer-title" className="scd-h2">Be part of the team behind the day.</h2>
                <p className="scd-panel-copy">Students run every part of this event. Pick a team, tell us what you’re good at and help us pull off {dateParts(day.startsAt).day} {dateParts(day.startsAt).month}. {SCD_VOLUNTEER_PERKS_LINE}</p>
                {volunteersOpen && (
                  <p className="scd-deadline">
                    <span>Volunteer applications close</span>
                    <b>{formatDate(volunteerWindow.closesAt)}</b>
                  </p>
                )}
                <div className="scd-actions">
                  {volunteerWindow.accepting ? (
                    <ScdButton href="/scd/volunteers/apply" variant="ink">Apply to volunteer</ScdButton>
                  ) : null}
                  <ScdButton href="/scd/volunteers" variant={volunteerWindow.accepting ? 'line' : 'ink'}>See the volunteer teams</ScdButton>
                </div>
              </div>
              <div className="scd-panel-symbols" aria-hidden="true">
                {PANEL_SYMBOLS.map((name, index) => (
                  <ScdSymbol key={name} name={name} tone="ink" className={index === 4 ? 'is-light' : undefined} />
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      <section className="scd-band" id="partners" aria-labelledby="partners-title">
        <Container>
          <div className="scd-split">
            <div>
              <p className="type-label">Partners</p>
              <h2 id="partners-title" className="scd-h2">
                <span className="scd-line">Back Cape Coast&rsquo;s</span> <em className="scd-line">tech community.</em>
              </h2>
              <p className="scd-copy">Get in front of 300+ students and early-career developers in Cape Coast. Every cedi goes directly into running the event.</p>
              <div className="scd-actions">
                <ScdButton href="/scd/sponsor">See the packages</ScdButton>
              </div>
            </div>
            <ul className="scd-tiers">
              {tiers.map((tier) => (
                <li key={tier.name} className={`tone-${tier.tone}`}>
                  <span>
                    <i aria-hidden="true" />
                    {tier.name}
                  </span>
                  <b>{formatCedis(tier.price)}</b>
                </li>
              ))}
            </ul>
          </div>
          {sponsors.length > 0 && (
            <div className="scd-sponsor-row">
              <p className="type-label">With thanks to</p>
              <div className="partner-row">{sponsors.map((partner) => <PartnerTile key={partner.id} partner={partner} />)}</div>
            </div>
          )}
        </Container>
      </section>

      <section className="scd-band" id="faq" aria-labelledby="faq-title">
        <Container>
          <div className="scd-split">
            <div>
              <p className="type-label">Questions</p>
              <h2 id="faq-title" className="scd-h2">
                <span className="scd-line">Before</span> <em className="scd-line">you come.</em>
              </h2>
              <dl className="scd-venue">
                <div>
                  <dt>Venue</dt>
                  <dd>{day.venue}</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{`${date}, ${hours}`}</dd>
                </div>
              </dl>
              {day.mapUrl && <ScdButton href={day.mapUrl} variant="text">Open the map</ScdButton>}
            </div>
            <div className="scd-faqs">
              {questions.map((faq) => (
                <details key={faq.id}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="scd-closing scd-night" aria-labelledby="closing-title">
        <Container>
          <div className="scd-closing-inner">
            <ScdLogoStacked height={150} alt="" className="scd-closing-logo" />
            <p className="type-label">Akwaaba</p>
            <h2 id="closing-title" className="scd-closing-title">
              {phase === 'after' ? (
                <>
                  Thank you, <em>Cape Coast.</em>
                </>
              ) : (
                <>
                  See you on <em>{date}.</em>
                </>
              )}
            </h2>
            {phase !== 'after' && (
              <div className="scd-actions">
                <ScdButton href={day.registerUrl}>Register for free</ScdButton>
                <ScdButton href="/scd/volunteers" variant="line">Volunteer</ScdButton>
              </div>
            )}
          </div>
          <p className="scd-closing-note">
            Organised by the student leaders of the AWS Student Builder Group at University of Cape Coast. Everyone at the day agrees to our{' '}
            <Link href="/code-of-conduct">code of conduct</Link>. Questions: <a href={`mailto:${SCD_CONTACT.email}`}>{SCD_CONTACT.email}</a>
          </p>
        </Container>
      </section>
    </>
  );
}
