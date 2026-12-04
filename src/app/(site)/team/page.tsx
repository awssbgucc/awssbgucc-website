import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { PageIntro } from '@/components/site/PageIntro';
import { TeamCard } from '@/components/site/TeamCard';
import { getSiteSettings, getTeam } from '@/lib/content/queries';
import type { TeamMember } from '@/lib/content/types';

export const metadata: Metadata = { title: 'The team', description: 'The students who run the AWS Student Builder Group at University of Cape Coast.' };

function Group({ title, people }: { title: string; people: TeamMember[] }) {
  if (people.length === 0) return null;
  return (
    <div className="mt-14 first:mt-0">
      <h2 className="type-label text-text-muted">{title}</h2>
      <div className="team-grid mt-6">
        {people.map((person) => <TeamCard key={person.id} person={person} />)}
      </div>
    </div>
  );
}

export default async function TeamPage() {
  const [team, { meetupUrl }] = await Promise.all([getTeam(), getSiteSettings()]);
  return (
    <section className="band band-top">
      <Container>
        <PageIntro label="Student-led" title="The team" intro="The student volunteers who plan the talks, run the bootcamps and lead campus build sessions." />
        {team.length === 0 ? (
          <div className="quiet-empty" data-reveal="rise">
            <div className="contact-panel-steps" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
            <div className="quiet-empty-body">
              <p className="type-label text-text-muted">Core team</p>
              <h2 className="section-title">Meet us at our next session</h2>
              <p>
                The core team is made up of UCC student volunteers who plan talks, bootcamps and campus labs. Upcoming sessions are posted on
                Meetup, or reach out through the contact page.
              </p>
              <div className="flex flex-wrap gap-4">
                <Cta href={meetupUrl} variant="mint">See events on Meetup</Cta>
                <Cta href="/contact" variant="line">Contact the team</Cta>
              </div>
            </div>
          </div>
        ) : (
          <>
            <Group title="Group leader" people={team.filter((person) => person.roleGroup === 'LEADER')} />
            <Group title="Core team" people={team.filter((person) => person.roleGroup !== 'LEADER')} />
          </>
        )}
      </Container>
    </section>
  );
}
