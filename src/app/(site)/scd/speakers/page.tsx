import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdPageHead } from '@/components/site/scd/ScdPageHead';
import { ScdSpeakerCard } from '@/components/site/scd/ScdSpeakerCard';
import { ScdSymbol } from '@/components/site/scd/ScdSymbol';
import { Container } from '@/components/ui/Container';
import { getScd, getSiteSettings } from '@/lib/content/queries';
import { SCD_PROGRAMME, scdAttend, scdEvent } from '@/lib/content/scd';
import { formatDate, formatTime } from '@/lib/format';
import { eventPhase } from '@/lib/scd-calendar';

export const metadata: Metadata = {
  title: 'Speakers, AWS Student Community Day Cape Coast 2027',
  description: 'The keynote, focus session speakers, industry panel and hackathon judges at AWS Student Community Day Cape Coast, Sat 13 Feb 2027.',
};

type Speaker = Awaited<ReturnType<typeof getScd>>['speakers'][number];

/**
 * Before any name is published: the parts of the day that have speakers, from the programme (deck p10), so the page
 * says what is coming without inventing anyone. Each keeps its kit symbol and colour from the overview.
 */
function part(tag: string) {
  const slot = SCD_PROGRAMME.find((item) => item.tag === tag);
  if (!slot) throw new Error(`No programme slot tagged ${tag}`);
  return slot;
}
const STAGE = [
  { ...part('Open'), title: 'Opening keynote' },
  { ...part('Learn'), title: 'Focus sessions' },
  { ...part('Ask'), title: 'Industry panel' },
  { ...part('Build'), title: 'Hackathon judges', detail: 'The judges hear the five finalist teams on the main stage and choose the top three.' },
];

function SpeakerList({ speakers, offset = 0 }: { speakers: Speaker[]; offset?: number }) {
  return (
    <ul className="scd-speaker-grid" data-reveal="steps">
      {speakers.map((speaker, index) => (
        <li key={speaker.id} style={{ '--i': index } as CSSProperties}>
          <ScdSpeakerCard speaker={speaker} index={index + offset} />
        </li>
      ))}
    </ul>
  );
}

// Only published speakers appear, and every published speaker has confirmed. Until the first one is published the page
// says so, with the parts of the day that will have speakers and no placeholder people (Joel, 15 and 16 Dec 2026);
// after that, each part of the day shows once it has someone in it.
export default async function ScdSpeakersPage() {
  const [s, { speakers }] = await Promise.all([getSiteSettings(), getScd()]);
  const day = scdEvent(s);
  const phase = eventPhase(day.startsAt, day.endsAt, new Date());
  const attend = scdAttend(s);
  const of = (kind: Speaker['kind']) => speakers.filter((speaker) => speaker.kind === kind);
  const [keynote, ...otherKeynotes] = of('KEYNOTE');
  const sessions = [...otherKeynotes, ...of('SESSION')];
  const moderators = of('MODERATOR');
  const panellists = of('PANELLIST');
  const judges = of('JUDGE');
  const hosts = of('HOST');

  const facts = [
    { label: 'Date', value: formatDate(day.startsAt) },
    { label: 'Time', value: `${formatTime(day.startsAt)} to ${formatTime(day.endsAt)}` },
    { label: 'Venue', value: day.venue },
  ];

  if (speakers.length === 0) {
    return (
      <>
        <ScdPageHead
          symbol="bird"
          title={<>Speakers will be <em>announced soon.</em></>}
          facts={facts}
          actions={
            <>
              <ScdButton href={attend.href}>{attend.label}</ScdButton>
              <ScdButton href="/scd#programme" variant="line">See the programme</ScdButton>
            </>
          }
        >
          <p>Every name we publish has said yes. Register for the day now, and check back here as each one is confirmed.</p>
        </ScdPageHead>

        <section className="scd-band" aria-labelledby="stage-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">On the stage</p>
                <h2 id="stage-title" className="scd-h2">Who you <em>will hear.</em></h2>
              </div>
              <p>Four parts of the day have speakers. Each name goes up here once that speaker has said yes.</p>
            </div>
            <ol className="scd-roles" data-reveal="steps">
              {STAGE.map((slot, index) => (
                <li key={slot.title} className={`tone-${slot.tone}`} style={{ '--i': index } as CSSProperties}>
                  <div className="scd-roles-top">
                    <ScdSymbol name={slot.symbol} />
                    <span>Announced soon</span>
                  </div>
                  <h3>{slot.title}</h3>
                  <p>{slot.detail}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      </>
    );
  }

  return (
    <>
      <ScdPageHead symbol="bird" title={<>Who you will <em>hear from.</em></>} facts={facts}>
        <p>{`${speakers.length} confirmed so far. Every name on this page has said yes, and more are added as they confirm.`}</p>
      </ScdPageHead>

      {keynote && (
        <section className="scd-band" aria-labelledby="keynote-title">
          <Container>
            <div className="scd-keynote" data-reveal="rise">
              <ScdSpeakerCard speaker={keynote} size="feature" />
              <div className="scd-keynote-bio">
                <p className="type-label">Opening keynote</p>
                <h2 id="keynote-title" className="scd-h2">{keynote.sessionTitle ?? keynote.name}</h2>
                {keynote.bio && <p>{keynote.bio}</p>}
                {keynote.linkedin && <ScdButton href={keynote.linkedin} variant="text">{`${keynote.name} on LinkedIn`}</ScdButton>}
              </div>
            </div>
          </Container>
        </section>
      )}

      {sessions.length > 0 && (
        <section className="scd-band" aria-labelledby="sessions-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">Focus sessions</p>
                <h2 id="sessions-title" className="scd-h2">Cloud, AI and <em>your first role.</em></h2>
              </div>
              <p>Three sessions: cloud foundations, AI and ML on AWS, and getting ready for your first role in tech.</p>
            </div>
            <SpeakerList speakers={sessions} offset={1} />
          </Container>
        </section>
      )}

      {moderators.length + panellists.length > 0 && (
        <section className="scd-band" aria-labelledby="panel-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">Industry panel</p>
                <h2 id="panel-title" className="scd-h2">Careers, internships and <em>hiring in Ghana.</em></h2>
              </div>
              <p>People working in Ghana&rsquo;s tech industry on careers, internships and hiring, with time for your questions.</p>
            </div>
            {moderators.length > 0 && (
              <p className="scd-moderator">
                <span className="type-label">Moderator</span>
                {moderators.map((m) => (
                  <b key={m.id}>{m.name}</b>
                ))}
              </p>
            )}
            {panellists.length > 0 && <SpeakerList speakers={panellists} offset={2} />}
          </Container>
        </section>
      )}

      {judges.length > 0 && (
        <section className="scd-band" aria-labelledby="judges-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">Hackathon judges</p>
                <h2 id="judges-title" className="scd-h2">The panel the five <em>finalists face.</em></h2>
              </div>
              <p>Five finalist teams present on the main stage. The top three win prizes and trophies.</p>
            </div>
            <SpeakerList speakers={judges} offset={3} />
          </Container>
        </section>
      )}

      {hosts.length > 0 && (
        <section className="scd-band" aria-labelledby="host-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">Your host</p>
                <h2 id="host-title" className="scd-h2">Keeping the day <em>on time.</em></h2>
              </div>
            </div>
            <SpeakerList speakers={hosts} offset={4} />
          </Container>
        </section>
      )}

      {phase !== 'after' && (
        <section className="scd-closing scd-night" aria-labelledby="closing-title">
          <Container>
            <div className="scd-closing-inner">
              <p className="type-label">{formatDate(day.startsAt)}</p>
              <h2 id="closing-title" className="scd-closing-title">
                Hear them <em>in person.</em>
              </h2>
              <div className="scd-actions">
                <ScdButton href={attend.href}>{attend.label}</ScdButton>
                <ScdButton href="/scd#programme" variant="line">See the programme</ScdButton>
              </div>
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
