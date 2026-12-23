import type { CSSProperties } from 'react';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { NewsletterBand } from '@/components/site/NewsletterBand';
import { FaqList } from '@/components/site/FaqList';
import { BuilderPillars } from '@/components/site/home/BuilderPillars';
import { Closing } from '@/components/site/home/Closing';
import { GlyphTicker } from '@/components/site/home/GlyphTicker';
import { HeroMosaic } from '@/components/site/home/HeroMosaic';
import { HomePhotoStrip } from '@/components/site/home/HomePhotoStrip';
import { HomeStatement } from '@/components/site/home/HomeStatement';
import { NextUpBlock } from '@/components/site/home/NextUpBlock';
import { OurUniversity } from '@/components/site/home/OurUniversity';
import { PortalIntro } from '@/components/site/home/PortalIntro';
import { RecentEvents } from '@/components/site/home/RecentEvents';
import { WhatWeRun } from '@/components/site/home/WhatWeRun';
import { PartnerTile } from '@/components/site/PartnerTile';
import { PostCard } from '@/components/site/PostCard';
import { ProjectCard } from '@/components/site/ProjectCard';
import { SectionHead } from '@/components/site/SectionHead';
import { TeamCard } from '@/components/site/TeamCard';
import { PUBLIC_FAQS } from '@/lib/content/faqs';
import { getEvents, getPartners, getPosts, getProjects, getSiteSettings, getTeam } from '@/lib/content/queries';
import { nextUp } from '@/lib/content/next-up';
import { estimateReadingTime, postCategory } from '@/lib/content/reading';
import { scdEvent } from '@/lib/content/scd';
import { pastEvents, projectCredit, upcomingEvents } from '@/lib/content/selectors';
import { formatDate } from '@/lib/format';
import { homeStructuredData, toJsonLd } from '@/lib/structured-data';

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
    text: 'Support a bootcamp, a campus build session, swag or AWS Student Community Day.',
  },
] as const;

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
  const upcoming = upcomingEvents(events, now);
  const next = upcoming[0];
  const day = scdEvent(s);
  const coming = nextUp(upcoming, { enabled: s.scdPageEnabled, startsAt: day.startsAt, endsAt: day.endsAt, venue: day.venue, registerUrl: day.registerUrl }, now);
  const register = s.scdPageEnabled && now < day.endsAt ? day.registerUrl : undefined;
  const past = pastEvents(events, now);
  const recent = past.slice(0, 3);
  const sitePosts = posts.filter((p) => !p.externalUrl);
  const recaps = Object.fromEntries(sitePosts.map((p) => [p.id, p.slug]));
  const weekThree = sitePosts.find((p) => p.slug === 'first-website-on-amazon-s3');
  const first = [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0];
  const eventByRecapId = new Map(events.filter((e) => e.recapPostId).map((e) => [e.recapPostId!, e]));
  const latestPosts = posts.slice(0, 3);

  // Bands alternate in the order they render, so adjacent sections always contrast, whichever ones are present.
  const order = [
    'statement',
    'pillars',
    'run',
    (events.length > 0 || coming) && 'events',
    latestPosts.length > 0 && 'blog',
    'ucc',
    projects.length > 0 && 'projects',
    'portal',
    team.length > 0 && 'team',
    'partners',
    'faq',
  ].filter(Boolean);
  const band = (key: string) => (order.indexOf(key) % 2 === 1 ? 'band band-alt' : 'band');
  const faqAlt = order.indexOf('faq') % 2 === 1;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(homeStructuredData(s)) }} />
      <HeroMosaic meetupUrl={s.meetupUrl} whatsappUrl={s.whatsappUrl} next={next} latest={past[0]} now={now} register={register} />
      <GlyphTicker />

      <section className={band('statement')} aria-labelledby="statement-title">
        <Container>
          <HomeStatement titleId="statement-title" />
        </Container>
      </section>

      <section className={band('pillars')} aria-labelledby="pillars-title">
        <Container>
          <SectionHead
            label="AWS Student Builder Group"
            title="What you build here"
            id="pillars-title"
            action={<Cta href="/about" variant="arrow">About the group</Cta>}
          />
          <BuilderPillars />
        </Container>
      </section>

      <HomePhotoStrip caption="From Code to Cloud, Sat 14 Nov 2026" href="/events/from-code-to-cloud" />

      <section className={band('run')} aria-labelledby="run-title">
        <Container>
          <WhatWeRun titleId="run-title" recapSlug={weekThree?.slug} scdEnabled={s.scdPageEnabled} scdRegistering={Boolean(register)} />
        </Container>
      </section>

      {(events.length > 0 || coming) && (
        <section className={band('events')} aria-labelledby="events-title">
          <Container>
            <SectionHead
              label={first ? `Since ${formatDate(first.startsAt)}` : 'Sessions'}
              title="Events"
              id="events-title"
              action={<Cta href="/events" variant="arrow">All events</Cta>}
            />
            {coming && <NextUpBlock next={coming} now={now} meetupUrl={s.meetupUrl} />}
            {recent.length > 0 && <RecentEvents events={recent} recaps={recaps} />}
          </Container>
        </section>
      )}

      {latestPosts.length > 0 && (
        <section className={band('blog')} aria-labelledby="blog-title">
          <Container>
            <SectionHead label="Recaps and notes" title="From the blog" id="blog-title" action={<Cta href="/blog" variant="arrow">All writing</Cta>} />
            <div className="home-posts">
              {latestPosts.map((post) => {
                const linked = eventByRecapId.get(post.id);
                const category = postCategory(post, !!linked);
                return (
                  <PostCard
                    key={post.id}
                    post={post}
                    headingLevel={3}
                    readingTime={estimateReadingTime(post.body).label}
                    categoryLabel={category.label}
                    tone={category.tone}
                    eventTitle={linked ? linked.title.split(':')[0] : undefined}
                  />
                );
              })}
            </div>
          </Container>
        </section>
      )}

      <section className={band('ucc')} aria-labelledby="ucc-title">
        <Container>
          <OurUniversity titleId="ucc-title" crestApproved={s.uccCrestApproved} />
        </Container>
      </section>

      {projects.length > 0 && (
        <section className={band('projects')} aria-labelledby="projects-title">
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

      <section className={band('portal')} aria-labelledby="portal-title">
        <Container>
          <PortalIntro titleId="portal-title" />
        </Container>
      </section>

      {team.length > 0 && (
        <section className={band('team')} aria-labelledby="people-title">
          <Container>
            <SectionHead label="Student-led" title="Who runs the group" id="people-title" action={<Cta href="/team" variant="arrow">Meet the team</Cta>} />
            <div className="team-grid" data-reveal="mask">{team.slice(0, 4).map((person) => <TeamCard key={person.id} person={person} />)}</div>
          </Container>
        </section>
      )}

      <section className={band('partners')} aria-labelledby="partners-call-title">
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

      <section className={band('faq')} aria-labelledby="faq-title">
        <Container>
          <SectionHead label="Common questions" title="Frequently asked questions" id="faq-title" action={<Cta href="/about#faq" variant="arrow">All questions</Cta>} />
          <FaqList items={PUBLIC_FAQS.slice(0, 6)} />
        </Container>
      </section>

      <NewsletterBand source="home" surface={faqAlt ? 'grid' : 'alt'} />

      <Closing meetupUrl={s.meetupUrl} whatsappUrl={s.whatsappUrl} />
    </>
  );
}
