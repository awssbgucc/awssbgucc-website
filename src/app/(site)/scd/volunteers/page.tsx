import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ScdButton } from '@/components/site/scd/ScdButton';
import { ScdPageHead, type ScdFact } from '@/components/site/scd/ScdPageHead';
import { ScdPerks } from '@/components/site/scd/ScdPerks';
import { ScdSymbol } from '@/components/site/scd/ScdSymbol';
import { TeamCard } from '@/components/site/TeamCard';
import { VolunteerTeamsSection } from '@/components/site/VolunteerTeamsSection';
import { Container } from '@/components/ui/Container';
import { getScdVolunteerTeams, getSiteSettings, getTeam } from '@/lib/content/queries';
import { SCD_VOLUNTEER_FORM_MINUTES, scdEvent, scdVolunteerWindow } from '@/lib/content/scd';
import { dateParts, formatDate } from '@/lib/format';
import { eventPhase } from '@/lib/scd-calendar';

export const metadata: Metadata = {
  title: 'Volunteer, AWS Student Community Day Cape Coast 2027',
  description: 'Help run AWS Student Community Day Cape Coast on Sat 13 Feb 2027. Pick a day-of team and apply.',
};

/** What the application asks, section by section, so people know what to have ready (/scd/volunteers/apply). */
const ASKED = [
  { title: 'About you', text: 'Your name, email, WhatsApp number, programme, level and LinkedIn profile link.' },
  { title: 'Event registration', text: 'Whether you have registered for the day on Meetup. It is free, and applicants who have registered get priority.' },
  { title: 'Experience and skills', text: 'Anything you have volunteered at before and what you are comfortable doing. No experience is needed.' },
  { title: 'Team choice', text: 'Your first and second choice of team, a few sentences on why, and whether you would like to lead.' },
];

const TONES = ['orange', 'blue', 'purple', 'pink'] as const;
const APPLY = '/scd/volunteers/apply';

/** The team cards take the kit's colours in turn. */
const TEAM_TONES = ['orange', 'blue', 'purple', 'pink', 'green'] as const;

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const teamCount = (n: number) => `${WORDS[n] ?? n} ${n === 1 ? 'team' : 'teams'}`;

// Teams are the Community Day volunteer teams from the dashboard (Team page, scope Community Day). Applications go to
// the same review queue as the group's own volunteer teams.
export default async function ScdVolunteersPage() {
  const [s, teams, core] = await Promise.all([getSiteSettings(), getScdVolunteerTeams(), getTeam()]);
  const day = scdEvent(s);
  const now = new Date();
  const phase = eventPhase(day.startsAt, day.endsAt, now);
  const window = scdVolunteerWindow(s, now);
  const open = teams.filter((team) => team.open);
  // The form takes answers once the dashboard switch is on, until the deadline. The date shows until then.
  const accepting = window.accepting && phase !== 'after' && open.length >= 2;
  const closes = !window.pastDeadline ? formatDate(window.closesAt) : null;
  const counted = teams.length > 0 && teams.every((team) => team.headcount) ? teams.reduce((sum, team) => sum + (team.headcount ?? 0), 0) : null;
  const facts: ScdFact[] = [
    ...(counted ? [{ label: 'Volunteers', value: String(counted) }] : []),
    ...(teams.length > 0 ? [{ label: 'Teams', value: String(teams.length) }] : []),
    closes ? { label: 'Apply by', value: closes } : { label: 'The day', value: formatDate(day.startsAt) },
  ];
  const { day: dayOfMonth, month } = dateParts(day.startsAt);

  return (
    <>
      <ScdPageHead
        symbol="palm"
        title={<>Join the crew <em>for {dayOfMonth} {month}.</em></>}
        feature={phase === 'after' ? null : <ScdPerks />}
        facts={facts}
        actions={
          phase === 'after' ? null : accepting ? (
            <>
              <ScdButton href={APPLY}>Apply to volunteer</ScdButton>
              <ScdButton href="#teams" variant="line">
                See the teams
              </ScdButton>
            </>
          ) : (
            <ScdButton href={day.registerUrl}>Register to attend</ScdButton>
          )
        }
      >
        {/* Joel's words (17 Dec 2026); the perks he listed are the tiles below. */}
        <p>
          AWS Student Community Day Cape Coast is built by students, for students. Step up to help run the day on {formatDate(day.startsAt)}.
        </p>
      </ScdPageHead>

      <section className="scd-band" id="teams" aria-labelledby="teams-title">
        <Container>
          <div className="scd-intro">
            <div>
              <p className="type-label">{teams.length > 0 ? teamCount(teams.length) : 'Teams'}</p>
              <h2 id="teams-title" className="scd-h2">Where you <em>fit in.</em></h2>
            </div>
            <p>
              {phase === 'after'
                ? 'The day is done. Thank you to everyone who ran it.'
                : accepting
                  ? 'Pick the work that suits you. The application asks for a first and a second choice, so you can name two.'
                  : 'Pick the work that suits you. Applications open on this page: join the Meetup group to hear when.'}
            </p>
          </div>
          {phase === 'after' ? null : open.length > 0 ? (
            <div className="scd-teams">
              <VolunteerTeamsSection
                tones={TEAM_TONES}
                apply={accepting ? { href: APPLY } : false}
                teams={teams.map((team) => ({
                  id: team.id,
                  slug: team.slug,
                  name: team.name,
                  leadRole: team.leadRole,
                  summary: team.summary,
                  open: team.open,
                  headcount: team.headcount,
                }))}
              />
            </div>
          ) : (
            <div className="scd-wait">
              <ScdSymbol name="palm" />
              <p>Day-of teams open here soon. Join the Meetup group and you will hear when applications open.</p>
              <ScdButton href={s.meetupUrl}>Join us on Meetup</ScdButton>
            </div>
          )}
        </Container>
      </section>

      {phase !== 'after' && (
        <section className="scd-band" id="asked" aria-labelledby="asked-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">Before you apply</p>
                <h2 id="asked-title" className="scd-h2">What we <em>will ask.</em></h2>
              </div>
              <p>The application takes about {SCD_VOLUNTEER_FORM_MINUTES}, one section at a time, and you check your answers before you send them.</p>
            </div>
            <ol className="scd-asked" data-reveal="steps">
              {ASKED.map((item, index) => (
                <li key={item.title} className={`tone-${TONES[index]}`} style={{ '--i': index } as CSSProperties}>
                  <span className="scd-asked-cell" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            <dl className="scd-venue scd-venue-wide">
              <div>
                <dt>The day</dt>
                <dd>{formatDate(day.startsAt)}</dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>{day.venue}</dd>
              </div>
              {closes && (
                <div>
                  <dt>Applications close</dt>
                  <dd>{closes}</dd>
                </div>
              )}
            </dl>
            {accepting && (
              <div className="scd-actions">
                <ScdButton href={APPLY}>Start your application</ScdButton>
              </div>
            )}
          </Container>
        </section>
      )}

      {core.length > 0 && (
        <section className="scd-band" id="organisers" aria-labelledby="organisers-title">
          <Container>
            <div className="scd-intro">
              <div>
                <p className="type-label">The people behind it</p>
                <h2 id="organisers-title" className="scd-h2">The core team <em>organising the day.</em></h2>
              </div>
              <p>The student leads of the AWS Student Builder Group at University of Cape Coast.</p>
            </div>
            <div className="team-grid" data-reveal="mask">
              {core.map((person) => (
                <TeamCard key={person.id} person={person} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
