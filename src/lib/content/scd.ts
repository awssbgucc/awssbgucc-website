/**
 * Student Community Day Cape Coast 2027. Facts come from the partnership and sponsorship deck Joel supplied on
 * 14 Dec 2026 ("SCD Cape Coast 2027 Sponsorship Deck", 18 pages) and the team's plan draft of 24 Nov 2026; each block
 * names its source. The deck is a source of facts, never of copy: the words here are our own. Joel confirmed the date,
 * venue and time as final on 14 Dec 2026, then moved the day a week later on 16 Dec 2026, same time and venue. Site settings win where they exist (date, venue, map, register link, theme),
 * so the dashboard can correct the day without a code change.
 *
 * The theme is never written in this repository, which is public. It lives only in Site settings until the unveiling.
 */
import type { BrandTone } from '@/lib/brand';
import type { ScdSymbolName } from '@/lib/scd-symbols';

/**
 * Saturday 13 February 2027, 10:00 AM to 4:00 PM Ghana time (GMT, so UTC). The deck (p1 and p9) says 6 February; Joel
 * moved the day to the 13th on 16 Dec 2026, same time, same auditorium.
 */
export const SCD_STARTS_AT = new Date('2027-02-13T10:00:00Z');
export const SCD_LENGTH_HOURS = 6;

/** Deck p1 and p9. */
export const SCD_VENUE = 'SGS Auditorium, University of Cape Coast';

/** Deck p18. */
export const SCD_CONTACT = {
  email: 'awssbgucc@gmail.com',
  phone: '053 067 0895',
  phoneHref: 'tel:+233530670895',
  socials: '@awssbgucc on LinkedIn, X and Instagram',
};

export const SCD_DECK = { href: '/media/scd/scd-cape-coast-2027-sponsorship-deck.pdf', size: '7.8 MB', pages: 18 };

/**
 * The event's name, as the event's mark reads and as Joel set it (15 Dec 2026): always with AWS in front, never
 * "Student Community Day" on its own. See docs/COMPLIANCE.md, rule 8.
 */
export const SCD_NAME = 'AWS Student Community Day';
export const SCD_EDITION = 'Cape Coast 2027';

/** The event menu, which the site header shows on every event page. The mark beside it already carries the name. */
export const SCD_NAV = [
  { href: '/scd', label: 'Overview' },
  { href: '/scd#programme', label: 'Programme' },
  { href: '/scd#hackathon', label: 'Hackathon' },
  { href: '/scd/speakers', label: 'Speakers' },
  { href: '/scd/volunteers', label: 'Volunteer' },
  { href: '/scd/sponsor', label: 'Sponsor' },
  { href: '/scd#faq', label: 'FAQ' },
];

/**
 * The hero says what the day is by its name, with this line under it, in Joel's words (15 Dec 2026), "free" included:
 * "The builders of Cape Coast" read as construction to people outside the group. The day is for the group's own community: students, developers
 * and tech enthusiasts in Cape Coast, so the page never sells it by department, and never calls the room "builders".
 */
export const SCD_SUBHEAD = 'A free, student-led cloud and AI conference at the University of Cape Coast, organised by the AWS Student Builder Group at UCC.';

export type ScdPerkIcon = 'crew' | 'shirt' | 'meals' | 'certificate';

/** What every volunteer gets (Joel, 17 Dec 2026): shown as tiles on the volunteer page, and as one line elsewhere. */
export const SCD_VOLUNTEER_PERKS: { title: string; icon: ScdPerkIcon; tone: BrandTone }[] = [
  { title: 'Behind-the-scenes experience', icon: 'crew', tone: 'orange' },
  { title: 'Official volunteer T-shirt', icon: 'shirt', tone: 'blue' },
  { title: 'All meals on the day', icon: 'meals', tone: 'green' },
  { title: 'Certificate of volunteering', icon: 'certificate', tone: 'pink' },
];
export const SCD_VOLUNTEER_PERKS_LINE =
  'Every volunteer gets behind-the-scenes experience, an official volunteer T-shirt, all meals on the day and a certificate.';

/**
 * Volunteer applications close at the end of Sat 2 Jan 2027, Accra time (Joel, 15 Dec 2026). Pages show the date only
 * until then; closing a team on the dashboard is what stops its applications. Briefings are sent to volunteers
 * directly, so the site does not list them.
 */
export const SCD_VOLUNTEER_CLOSES = new Date(Date.UTC(2027, 0, 2, 23, 59, 59));

/** Deck p3, p7, p10 and p15. Only counts the deck states; 300 is the target the deck plans for. */
export const SCD_NUMBERS: { value: string; label: string; tone: BrandTone; symbol: ScdSymbolName }[] = [
  { value: '300+', label: 'attendees expected', tone: 'orange', symbol: 'rings' },
  { value: '3', label: 'focus sessions', tone: 'blue', symbol: 'sea' },
  { value: '5', label: 'hackathon finalist teams', tone: 'pink', symbol: 'flower' },
];

/** What it is: Joel's words (17 Dec 2026), with the tighter third paragraph he chose. */
export const SCD_ABOUT = {
  title: ['One day.', 'Different perspectives.', 'One tech community.'],
  paragraphs: [
    'AWS Student Community Day Cape Coast is a student-led event focused on cloud computing, AI and careers in tech.',
    'The programme includes a keynote, three technical and career sessions, an industry panel and a student hackathon final. You’ll hear from people in the industry, learn about career opportunities and see what fellow students are building.',
    'You don’t have to use AWS or study Computer Science to join. If you’re curious about cloud, AI or tech in general, this day is for you.',
    'This is the first AWS Student Community Day in Cape Coast, and we’re opening it up to students across UCC and beyond.',
  ],
};

/** Deck p7, without the disciplines list: the room is our own tech community. */
export const SCD_AUDIENCE = [
  'Members of the AWS Student Builder Group at UCC',
  'Aspiring software developers and cloud engineers',
  'Students exploring AI and data science',
  'Computer science and IT students',
  'Developers and tech enthusiasts from across Cape Coast',
];

/**
 * Deck p10. The shape of the day, shown until timed sessions are added in the dashboard. Each part keeps one kit symbol
 * and colour wherever it appears on the Community Day pages.
 */
export const SCD_PROGRAMME: { tag: string; title: string; detail: string; tone: BrandTone; symbol: ScdSymbolName }[] = [
  { tag: 'Open', title: 'Opening keynote', detail: 'Starting and building a career in tech as cloud and AI change the work.', tone: 'orange', symbol: 'sunrise' },
  { tag: 'Learn', title: 'Focus sessions', detail: 'Three sessions: cloud foundations, AI and machine learning on AWS, and getting ready for your first tech role.', tone: 'blue', symbol: 'sea' },
  { tag: 'Ask', title: 'Industry panel', detail: 'People working in Ghana\u2019s tech industry on careers, internships and hiring, with time for your questions.', tone: 'purple', symbol: 'petals' },
  { tag: 'Build', title: 'Hackathon final', detail: 'Five finalist teams present their projects to the judges. The top three win prizes and trophies.', tone: 'pink', symbol: 'flower' },
  { tag: 'Meet', title: 'Networking and close', detail: 'Meet other students, speakers and sponsors, then awards and certificates.', tone: 'green', symbol: 'palm' },
];

/** Deck p10 and p15. */
export const SCD_HACKATHON = {
  opensAt: new Date('2027-01-11T00:00:00Z'),
  closesAt: new Date('2027-01-24T23:59:00Z'),
  steps: [
    { label: '11 to 24 Jan 2027', text: 'Teams build online over two weeks.' },
    { label: 'Five finalists', text: 'Five finalist teams are chosen to present on the day.' },
    { label: 'Sat 13 Feb 2027', text: 'Finalists present on the main stage to a panel of judges.' },
    { label: 'Top three', text: 'Prizes and trophies for the three winning teams.' },
  ],
};

/** Deck p8, in our words. */
export const SCD_WHY_SPONSOR: { title: string; text: string; tone: BrandTone }[] = [
  { title: 'Be seen all day', text: 'Your name on the stage backdrop, banners, screens and flyers, and across our channels before and after the day.', tone: 'orange' },
  { title: 'Meet talent early', text: 'Reach students building skills in cloud, AI and software right before they enter the job market. Put your internships and graduate roles directly in front of them.', tone: 'green' },
  { title: 'Take the stage', text: 'Speak on the main stage, sit on the industry panel or run a short spotlight, depending on your package.', tone: 'blue' },
  { title: 'Keep learning free', text: 'Your sponsorship keeps the event completely free for every student attending.', tone: 'purple' },
  { title: 'Meet the room', text: 'Other partners, people from industry, faculty and the AWS community, all in one hall for a day.', tone: 'pink' },
  { title: 'Stay visible after the event', text: 'Your brand stays featured in our post-event recaps, photo galleries and social media highlights long after the day ends.', tone: 'orange' },
];

/** Deck p11. Shares are the deck's preliminary estimates. */
export const SCD_BUDGET: { label: string; detail: string; share: number; tone: BrandTone }[] = [
  { label: 'Food and refreshments', detail: 'Meal boxes, snacks, drinks and water', share: 38, tone: 'orange' },
  { label: 'Printing and branding', detail: 'Stage backdrop, banners, badges and lanyards', share: 21, tone: 'purple' },
  { label: 'Hackathon and prizes', detail: 'Prizes, trophies and quiz prizes', share: 13, tone: 'green' },
  { label: 'Venue and internet', detail: 'Auditorium hire and connectivity', share: 11, tone: 'blue' },
  { label: 'Speaker logistics', detail: 'Transport and accommodation', share: 11, tone: 'pink' },
  { label: 'Photo and video', detail: 'Event photography and videography', share: 4, tone: 'orange' },
  { label: 'General logistics', detail: 'Transport, cleaning and security', share: 2, tone: 'purple' },
];

export type ScdPackage = { name: string; price: number; summary: string; includes: string | null; benefits: string[]; tone: BrandTone };

/** Deck p12 to p14, highest first. Prices in Ghana cedis. */
export const SCD_PACKAGES: ScdPackage[] = [
  {
    name: 'Headline Partner',
    price: 10000,
    summary: 'Top billing across the whole day, on stage and on the panel.',
    includes: 'Gold',
    benefits: [
      'Headline position on all event assets',
      '5-minute address on the main stage',
      'A seat on the industry panel',
      'Logo on lanyards and certificates',
      'Premium exhibition space',
      'Industry category exclusivity, by agreement',
    ],
    tone: 'orange',
  },
  {
    name: 'Gold',
    price: 6000,
    summary: 'Stage time, a table in the hall and a quiz round in your name.',
    includes: 'Silver',
    benefits: [
      'Logo on the main stage backdrop',
      '2-minute spotlight on the main stage',
      'Exhibition table at the venue',
      'A Kahoot quiz round in your name',
      'Dedicated post on our LinkedIn, Instagram and X',
    ],
    tone: 'purple',
  },
  {
    name: 'Silver',
    price: 3000,
    summary: 'Your logo in the room and your openings in students\u2019 hands.',
    includes: 'Supporter',
    benefits: [
      'Logo on roll-up banners at the venue',
      'Recognition at the opening session',
      'Share internship, graduate trainee and job openings with attendees',
      'Recognition post on our LinkedIn, Instagram and X, shared with other Silver partners',
    ],
    tone: 'blue',
  },
  {
    name: 'Supporter',
    price: 1000,
    summary: 'A way in for small businesses and local organisations.',
    includes: null,
    benefits: [
      'Logo on the event page and sponsor wall',
      'Thank-you from the host at closing',
      'Logo on pre-event digital flyers',
      'Post-event report with photos',
    ],
    tone: 'pink',
  },
];

/** Deck p15. Offered on its own or on top of a main package. */
export const SCD_HACKATHON_PARTNER = {
  name: 'Hackathon Partner',
  price: 7000,
  summary:
    'Your support pays for the prizes, the trophies and the quiz prizes. Teams build online from 11 to 24 January 2027, and the five finalists present on the day, with you on the judging panel.',
  benefits: [
    'Your name on all hackathon materials',
    'Input into the hackathon challenge theme',
    'A seat on the judging panel',
    'Present the prizes to the winners on stage',
    'Introduction to the five finalist teams, with the option to mentor them',
    'Recognition in the hackathon recap',
    'Exhibition table and a dedicated social media post',
  ],
};

/** Deck p16. Recognised at the package level that matches its value. */
export const SCD_IN_KIND = [
  'Internet connectivity for the venue',
  'Refreshments, drinks and bottled water',
  'Meal boxes for attendees',
  'Photography and video coverage',
  'Printing and branding materials',
  'Speaker transport and accommodation',
  'Job and internship opportunities',
  'Mentorship for hackathon teams',
];

/** How each speaker kind is named, in the dashboard and on /scd/speakers. */
export const SCD_SPEAKER_KIND_LABELS = {
  KEYNOTE: 'Keynote',
  SESSION: 'Focus session',
  PANELLIST: 'Panellist',
  MODERATOR: 'Panel moderator',
  JUDGE: 'Hackathon judge',
  HOST: 'Host',
} as const;

/** GH₵ 10,000 */
export function formatCedis(amount: number) {
  return `GH₵ ${new Intl.NumberFormat('en-GB').format(amount)}`;
}

type ScdSettings = { scdDate: Date | null; scdVenue: string | null; scdMapUrl: string | null; scdRegisterUrl: string | null };

/** Register once the dashboard has the link; until then, the Meetup group, where the opening is announced. */
export function scdAttend(settings: { scdRegisterUrl: string | null; meetupUrl: string }) {
  return settings.scdRegisterUrl ? { href: settings.scdRegisterUrl, label: 'Register' } : { href: settings.meetupUrl, label: 'Join us on Meetup' };
}

/** The day as published: dashboard settings first, the deck where a setting is empty. */
export function scdEvent(settings: ScdSettings) {
  const startsAt = settings.scdDate ?? SCD_STARTS_AT;
  return {
    startsAt,
    endsAt: new Date(startsAt.getTime() + SCD_LENGTH_HOURS * 3_600_000),
    venue: settings.scdVenue ?? SCD_VENUE,
    mapUrl: settings.scdMapUrl,
    registerUrl: settings.scdRegisterUrl,
  };
}
