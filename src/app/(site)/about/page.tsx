import type { Metadata } from 'next';
import Image from 'next/image';
import { PixelMark } from '@/components/ui/brand/PixelMark';
import type { CSSProperties } from 'react';
import { Container } from '@/components/ui/Container';
import { Cta } from '@/components/site/Cta';
import { FaqList } from '@/components/site/FaqList';
import { MissionVision } from '@/components/site/home/MissionVision';
import { PageIntro } from '@/components/site/PageIntro';
import { PhotoWall, type WallPhoto } from '@/components/site/PhotoWall';
import { Link } from '@/components/site/motion/TransitionLink';
import { PixelMap } from '@/components/site/PixelMap';
import { SectionHead } from '@/components/site/SectionHead';
import { TAG_LABEL, TAG_TONE } from '@/components/site/tone';
import { PUBLIC_FAQS } from '@/lib/content/faqs';
import { getEvents, getPosts, getSiteSettings } from '@/lib/content/queries';
import { eventPhoto, photo, type EventPhotoId, type PhotoId } from '@/lib/content/media';
import { pastEvents } from '@/lib/content/selectors';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = {
  title: 'About',
  description: 'A student-led community at the University of Cape Coast in the AWS Student Builder Groups program. Open to all UCC students.',
};

const FORMATS = [
  { title: 'Online talks', text: 'Evening sessions on Google Meet with engineers and cloud practitioners covering careers, DevOps and real-world systems.' },
  { title: 'Training bootcamps', text: 'Structured study tracks pairing certification prep with practical labs, starting with Zero to Cloud Practitioner with CITSA.' },
  { title: 'Hands-on build sessions', text: 'In-person labs on campus where students deploy real projects on AWS and debug issues side by side with facilitators.' },
  { title: 'Member projects', text: 'Students share what they build, from session labs or personal ideas, in the showcase through the Builder Portal.' },
];

// The bootcamp is a programme, not an event record (Joel, 11 Nov 2026), so its milestones are listed here by hand.
const BOOTCAMP_MILESTONES = [
  { at: new Date('2026-10-17T16:30:00Z'), title: 'Zero to Cloud Practitioner begins', text: 'Our 12-week bootcamp with CITSA starts at LT5, on Saturday afternoons.', postSlug: null },
  { at: new Date('2026-10-31T16:30:00Z'), title: 'Bootcamp week 3: a first website on Amazon S3', text: 'Every participant deployed a Hostel Finder website, working through bucket policy errors on the way.', postSlug: 'first-website-on-amazon-s3' },
];

type GalleryEntry =
  | { source: 'event'; id: EventPhotoId; caption: string; shape: WallPhoto['shape']; group: string; groupLabel: string }
  | { source: 'community'; id: PhotoId; caption: string; shape: WallPhoto['shape']; group: string; groupLabel: string };

const GALLERY: GalleryEntry[] = [
  { source: 'event', id: 'fcc-lab-bench', caption: 'Working through the hands-on build along the lab bench. Sat 14 Nov 2026', shape: 'wide', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-team-holding-banner', caption: 'Core team with the Student Builder Group banner. Sat 14 Nov 2026', shape: 'tall', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-at-the-title-slide', caption: 'Opening the From Code to Cloud session. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-laptops-along-bench', caption: 'Deploying student portfolios during the lab. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-three-at-screen', caption: 'Facilitators debugging live alongside students. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-working-together', caption: 'Two students pairing on their first deployment. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-pointing-it-out', caption: 'Walking through AWS console steps together. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-team-four-banner', caption: 'Organising team after From Code to Cloud. Sat 14 Nov 2026', shape: 'wide', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'event', id: 'fcc-speaking', caption: 'Leading the session at the Computer Lab. Sat 14 Nov 2026', shape: 'square', group: 'fcc', groupLabel: 'From Code to Cloud, Nov 14' },
  { source: 'community', id: 'helping', caption: 'Helping a classmate along the bench. Sat 24 Oct 2026', shape: 'tall', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
  { source: 'community', id: 'room-working', caption: 'Week 3 at LT5. Sat 31 Oct 2026', shape: 'wide', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
  { source: 'community', id: 'smile-portrait', caption: 'Week 2 of the bootcamp. Sat 24 Oct 2026', shape: 'square', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
  { source: 'community', id: 'prize', caption: 'AWS swag for the quiz podium. Sat 31 Oct 2026', shape: 'square', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
  { source: 'community', id: 'concentrating', caption: 'Heads down in week 3. Sat 31 Oct 2026', shape: 'wide', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
  { source: 'community', id: 'front-of-room', caption: 'Following along from the front bench. Sat 24 Oct 2026', shape: 'square', group: 'bootcamp', groupLabel: 'Bootcamp, Oct 2026' },
];

export default async function AboutPage() {
  const [events, posts, s] = await Promise.all([getEvents(), getPosts(), getSiteSettings()]);
  const now = new Date();
  const past = pastEvents(events, now);
  const first = past[past.length - 1];
  const recapSlugs = new Set(posts.filter((p) => !p.externalUrl).map((p) => p.slug));
  const lead = eventPhoto('fcc-everyone');
  const galleryPhotos: WallPhoto[] = GALLERY.map((item) => {
    const asset = item.source === 'event' ? eventPhoto(item.id) : photo(item.id);
    return {
      src: asset.src,
      alt: asset.alt,
      caption: item.caption,
      shape: item.shape,
      group: item.group,
      groupLabel: item.groupLabel,
    };
  });
  const milestones = [
    ...past.map((event) => ({
      key: event.id,
      at: event.startsAt,
      tone: TAG_TONE[event.tag],
      kind: `${TAG_LABEL[event.tag]}, ${event.format === 'IN_PERSON' ? 'on campus' : 'online'}`,
      title: event.title.split(':')[0],
      text: event.summary,
      href: `/events/${event.slug}` as string | null,
    })),
    ...BOOTCAMP_MILESTONES.filter((m) => m.at <= now).map((m) => ({
      key: m.title,
      at: m.at,
      tone: TAG_TONE.BOOTCAMP,
      kind: `${TAG_LABEL.BOOTCAMP}, on campus`,
      title: m.title,
      text: m.text,
      href: !m.postSlug ? '/events#bootcamp' : recapSlugs.has(m.postSlug) ? `/blog/${m.postSlug}` : null,
    })),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());

  return (
    <>
      <section className="band band-top">
        <Container>
          <PageIntro
            label="Who we are"
            title="About"
            intro="Students at the University of Cape Coast learning and building together with AWS cloud, software and AI tools."
          />
          <div className="about-split">
            <div className="about-text" data-reveal="rise">
              <h2 className="section-title">Who we are</h2>
              <p>
                AWS Student Builder Groups (formerly AWS Cloud Clubs) are student-led campus communities focused on hands-on building. At UCC, we
                bring students together to explore cloud computing, software development and AI through practical labs, workshops and collaborative
                projects that go beyond classroom lectures.
              </p>
              {first ? (
                <p>
                  Membership is free and open to any UCC student, regardless of department or prior experience. Since launching on{' '}
                  {formatDate(first.startsAt)}, we have run {past.length} {past.length === 1 ? 'event' : 'events'} and started the 12-week Zero to
                  Cloud Practitioner bootcamp with CITSA.
                </p>
              ) : (
                <p>Membership is free and open to any UCC student, regardless of department or prior experience.</p>
              )}
              <blockquote className="about-quote">
                <p>You don&apos;t have to know everything before you start. What matters is your willingness to learn, practise, collaborate, and keep building.</p>
                <cite className="type-label">From our freshers onboarding recap</cite>
              </blockquote>
            </div>
            <figure className="about-photo" data-reveal="mask">
              <Image src={lead.src} alt={lead.alt} fill priority sizes="(min-width: 1024px) 46vw, 100vw" style={{ objectPosition: '50% 52%' }} />
            </figure>
          </div>
        </Container>
      </section>

      {/* The full mission and vision; the home page carries one line of it and links here (18 Dec 2026). */}
      <section className="band band-alt" id="mission" aria-labelledby="mission-title">
        <Container>
          <MissionVision titleId="mission-title" />
        </Container>
      </section>

      <section className="band" aria-labelledby="how-title">
        <Container>
          <SectionHead label="What we run" title="How we learn and build" id="how-title" action={<Cta href="/events" variant="arrow">All events</Cta>} />
          <ol className="how-steps" data-reveal="steps">
            {FORMATS.map((format, index) => (
              <li key={format.title} style={{ '--i': index } as CSSProperties}>
                <span className="how-num">{String(index + 1).padStart(2, '0')}</span>
                <h3>{format.title}</h3>
                <p>{format.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {milestones.length > 0 && (
        <section className="band band-grid" aria-labelledby="story-title">
          <Container>
            <SectionHead label={first ? `Since ${formatDate(first.startsAt)}` : 'Our history'} title="How the group has grown" id="story-title" />
            <ol className="milestones" data-reveal="rise">
              {milestones.map((m) => (
                <li key={m.key} className="milestone">
                  <p className="type-label milestone-date">
                    <span className={`swatch swatch-${m.tone}`} aria-hidden="true" />
                    {formatDate(m.at)}
                  </p>
                  <div>
                    <h3>{m.href ? <Link href={m.href}>{m.title}</Link> : m.title}</h3>
                    <p className="milestone-kind">{m.kind}</p>
                    <p>{m.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      <section className="band" aria-labelledby="gallery-title">
        <Container>
          <SectionHead
            label="Gallery"
            title="Moments from our sessions"
            id="gallery-title"
            action={<Cta href="/events/from-code-to-cloud" variant="arrow">All build day photos</Cta>}
          >
            Photos from our hands-on campus build days and study sessions. Click any photo to view it full screen.
          </SectionHead>
          <PhotoWall label="Community session photographs" photos={galleryPhotos} />
        </Container>
      </section>

      <section className="band band-alt" id="faq" aria-labelledby="faq-title">
        <Container>
          <SectionHead label="Common questions" title="Frequently asked questions" id="faq-title" action={<Cta href="/contact" variant="arrow">Ask us something else</Cta>} />
          <FaqList items={PUBLIC_FAQS} />
        </Container>
      </section>

      <section className="band" aria-labelledby="programme-title">
        <Container>
          <div className="programme-note">
            <div data-reveal="rise">
              <PixelMark size={56} />
              <h2 id="programme-title" className="section-title">Part of a global program, run by UCC students</h2>
              <p>
                AWS Student Builder Groups connect campus communities worldwide to hands-on learning, technical events, AWS Skill Builder courses
                and the AWS Builder Center. Our group at UCC is run independently by students, not operated by AWS or the university.
              </p>
              <div className="flex flex-wrap gap-6">
                <Cta href={s.meetupUrl} variant="green">Join on Meetup</Cta>
                <Cta href="https://builder.aws.com/community/student-builder-groups" variant="arrow">About the programme</Cta>
              </div>
            </div>
            <div className="programme-map"><PixelMap /></div>
          </div>
        </Container>
      </section>
    </>
  );
}
