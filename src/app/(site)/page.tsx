import type { CSSProperties } from 'react';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { FeatureEvent } from '@/components/site/FeatureEvent';
import { NewsletterBand } from '@/components/site/NewsletterBand';
import { BootcampStory } from '@/components/site/home/BootcampStory';
import { BuilderPillars } from '@/components/site/home/BuilderPillars';
import { Closing } from '@/components/site/home/Closing';
import { GlyphTicker } from '@/components/site/home/GlyphTicker';
import { HeroMosaic } from '@/components/site/home/HeroMosaic';
import { PhotoReel } from '@/components/site/home/PhotoReel';
import { RecentEvents } from '@/components/site/home/RecentEvents';
import { PartnerTile } from '@/components/site/PartnerTile';
import { ProjectCard } from '@/components/site/ProjectCard';
import { SectionHead } from '@/components/site/SectionHead';
import { TeamCard } from '@/components/site/TeamCard';
import { eventPhoto, type EventPhotoId } from '@/lib/content/media';
import { getEvents, getPartners, getPosts, getProjects, getSiteSettings, getTeam } from '@/lib/content/queries';
import { pastEvents, projectCredit, upcomingEvents } from '@/lib/content/selectors';
import { formatDate } from '@/lib/format';

const PARTNER_CALL = [
  {
    num: '01',
    tone: 'green',
    title: 'Campus associations and clubs',
    text: 'Co-host a workshop, study track or lab for students in your department or club.',
  },
  {
    num: '02',
    tone: 'blue',
    title: 'Companies and industry teams',
    text: 'Give a guest talk, run a technical workshop or join a career session with students.',
  },
  {
    num: '03',
    tone: 'purple',
    title: 'Sponsors and supporters',
    text: 'Support a bootcamp, a campus build session, swag or Student Community Day.',
  },
] as const;

// From Code to Cloud in the order it happened, without the hero photo; every photo from the day is on the event page.
const BUILD_DAY: EventPhotoId[] = [
  'fcc-opening-slide',
  'fcc-builder-center-talk',
  'fcc-builder-center-on-phone',
  'fcc-console-on-screen',
  'fcc-starter-portfolio',
  'fcc-over-the-shoulder',
  'fcc-code-editor',
  'fcc-working-together',
  'fcc-pointing-it-out',
  'fcc-project-list',
  'fcc-three-at-screen',
];

export default async function HomePage() {
  const [s, events, team, projects, posts, partners] = await Promise.all([
    getSiteSettings(),
    getEvents(),
    getTeam(),
    getProjects(),
    getPosts(),
    getPartners(),
  ]);
  const now = new Date();
  const next = upcomingEvents(events, now)[0];
  const past = pastEvents(events, now);
  const recent = past;
  const sitePosts = posts.filter((p) => !p.externalUrl);
  const recaps = Object.fromEntries(sitePosts.map((p) => [p.id, p.slug]));
  const weekThree = sitePosts.find((p) => p.slug === 'first-website-on-amazon-s3');
  const first = [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0];
  const buildDay = past.find((e) => e.slug === 'from-code-to-cloud');
  const buildDayPhotos = BUILD_DAY.map((id) => {
    const image = eventPhoto(id);
    return { src: image.src, alt: image.alt, wide: image.width > image.height, date: null };
  });

  // Track alternating band surfaces so adjacent sections always contrast cleanly.
  const projectsBandAlt = !buildDay;
  const teamBandAlt = projects.length > 0 ? !projectsBandAlt : !buildDay;
  const partnersBandAlt = team.length > 0 ? !teamBandAlt : projects.length > 0 ? !projectsBandAlt : !buildDay;

  return (
    <>
      <HeroMosaic meetupUrl={s.meetupUrl} whatsappUrl={s.whatsappUrl} next={next} latest={past[0]} now={now} />
      <GlyphTicker />

      <section className="band" aria-labelledby="pillars-title">
        <Container>
          <SectionHead
            label="AWS Student Builder Group"
            title="What you build here"
            id="pillars-title"
            action={<Cta href="/about" variant="arrow">About the group</Cta>}
          >
            Formerly AWS Cloud Clubs, Student Builder Groups bring students together to learn by building across cloud, software and AI.
          </SectionHead>
          <BuilderPillars />
        </Container>
      </section>

      {events.length > 0 && (
        <section className="band band-alt" aria-labelledby="events-title">
          <Container>
            <SectionHead
              label={first ? `Since ${formatDate(first.startsAt)}` : 'Sessions'}
              title="Events"
              id="events-title"
              action={<Cta href="/events" variant="arrow">All events</Cta>}
            />
            {next && (
              <div className={recent.length > 0 ? 'mb-8' : undefined}>
                <FeatureEvent event={next} now={now} headingLevel={3} />
              </div>
            )}
            <RecentEvents events={recent} recaps={recaps} />
          </Container>
        </section>
      )}

      <section className="band" aria-label="Inside the bootcamp">
        <Container>
          <BootcampStory recapSlug={weekThree?.slug} />
        </Container>
      </section>

      {buildDay && (
        <section className="band band-alt" aria-labelledby="build-day-title">
          <Container>
            <SectionHead
              label={formatDate(buildDay.startsAt)}
              title={buildDay.title.split(':')[0]}
              id="build-day-title"
              action={<Cta href={`/events/${buildDay.slug}`} variant="arrow">See the event</Cta>}
            >
              {buildDay.summary}
            </SectionHead>
          </Container>
          <PhotoReel photos={buildDayPhotos} label={`${buildDay.title.split(':')[0]} photographs`} />
        </section>
      )}

      {projects.length > 0 && (
        <section className={`band ${projectsBandAlt ? 'band-alt' : ''}`} aria-labelledby="projects-title">
          <Container>
            <SectionHead label="Built by members" title="Member projects" id="projects-title" action={<Cta href="/projects" variant="arrow">All projects</Cta>} />
            <div className="home-projects">
              {projects.slice(0, 3).map((project, index) => (
                <ProjectCard key={project.id} project={project} credit={projectCredit(project)?.name} size={index === 0 ? 'large' : 'normal'} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {team.length > 0 && (
        <section className={`band ${teamBandAlt ? 'band-alt' : ''}`} aria-labelledby="people-title">
          <Container>
            <SectionHead label="Student-led" title="Who runs the group" id="people-title" action={<Cta href="/team" variant="arrow">Meet the team</Cta>} />
            <div className="team-grid" data-reveal="mask">{team.slice(0, 4).map((person) => <TeamCard key={person.id} person={person} />)}</div>
          </Container>
        </section>
      )}

      <section className={`band ${partnersBandAlt ? 'band-alt' : ''}`} aria-labelledby="partners-call-title">
        <Container>
          <div className="partner-call">
            <SectionHead
              label="Campus and industry"
              title="Partner with us"
              id="partners-call-title"
              action={<Cta href="/contact?topic=partnership" variant="green">Become a partner</Cta>}
            >
              Associations, companies and organisations can co-host a workshop, send a speaker or support a bootcamp or event.
            </SectionHead>
            {partners.length > 0 && (
              <div className="partner-row">
                {partners.map((partner) => <PartnerTile key={partner.id} partner={partner} />)}
              </div>
            )}
            <ol className="partner-call-grid" data-reveal="steps">
              {PARTNER_CALL.map((item, index) => (
                <li key={item.num} className="partner-call-card" style={{ '--i': index } as CSSProperties}>
                  <div className="partner-call-head">
                    <span className="type-label text-text-muted">{item.num}</span>
                    <span className={`swatch swatch-${item.tone}`} aria-hidden="true" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <NewsletterBand source="home" surface={partnersBandAlt ? 'grid' : 'alt'} />

      <Closing meetupUrl={s.meetupUrl} whatsappUrl={s.whatsappUrl} />
    </>
  );
}
