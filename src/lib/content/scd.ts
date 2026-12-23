/**
 * Student Community Day Cape Coast 2027. Facts come from the partnership and sponsorship deck Joel supplied on
 * 14 Dec 2026 ("SCD Cape Coast 2027 Sponsorship Deck", 18 pages; replaced on 17 Dec 2026 by a 20-page version with
 * Platinum in place of Headline and new benefits, and on 18 Dec 2026 by the light version, which has the new date, no
 * places per package and a second phone number) and the team's plan draft of 24 Nov 2026; each block
 * names its source. The deck is a source of facts, never of copy: the words here are our own. Joel confirmed the date,
 * venue and time as final on 14 Dec 2026, then moved the day a week later on 16 Dec 2026, same time and venue. Site settings win where they exist (date, venue, map, register link, theme),
 * so the dashboard can correct the day without a code change.
 *
 * The theme is never written in this repository, which is public. It lives only in Site settings until the unveiling.
 */
import type { BrandTone } from '@/lib/brand';
import type { ScdSymbolName } from '@/lib/scd-symbols';

/**
 * Saturday 13 February 2027, 10:00 AM to 4:00 PM Ghana time (GMT, so UTC). Joel moved the day from 6 February to the
 * 13th on 16 Dec 2026, same time, same auditorium; the deck of 18 Dec 2026 (p1 and p9) has the new date.
 */
export const SCD_STARTS_AT = new Date('2027-02-13T10:00:00Z');
export const SCD_LENGTH_HOURS = 6;

/** Deck p1 and p9. */
export const SCD_VENUE = 'SGS Auditorium, University of Cape Coast';

/**
 * The event's own page on Meetup, where people register, and who helps when registering goes wrong (Joel, 23 Dec 2026).
 * Every register button uses the dashboard's register link instead when it has one (scdRegisterHref).
 */
export const SCD_MEETUP_EVENT_URL = 'https://www.meetup.com/aws-sbg-at-university-of-cape-coast/events/317929002/';
export const SCD_REGISTRATION_HELP = { text: '054 829 0986', href: 'tel:+233548290986' };

/** Deck p20. */
export const SCD_CONTACT = {
  email: 'awssbgucc@gmail.com',
  phones: [
    { text: '053 067 0895', href: 'tel:+233530670895' },
    { text: '059 189 4386', href: 'tel:+233591894386' },
  ],
  socials: '@awssbgucc on LinkedIn, X and Instagram',
};

export const SCD_DECK = { href: '/media/scd/scd-cape-coast-2027-sponsorship-deck.pdf', size: '6.3 MB', pages: 20 };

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
 * Volunteer applications close at the end of Sun 3 Jan 2027, Accra time, and selected volunteers hear by Sun 10 Jan 2027
 * (Joel's application form, 17 Dec 2026). The dashboard's deadline, when set, replaces the first date: see
 * scdVolunteerWindow(). Briefings are sent to volunteers directly, so the site does not list them.
 */
export const SCD_VOLUNTEER_CLOSES = new Date(Date.UTC(2027, 0, 3, 23, 59, 59));
export const SCD_VOLUNTEER_SELECTION = new Date(Date.UTC(2027, 0, 10, 12, 0, 0));

/** The form's own numbers (Joel, 17 Dec 2026). */
export const SCD_VOLUNTEER_TARGET = 30;
export const SCD_VOLUNTEER_FORM_MINUTES = '5 to 7 minutes';

/**
 * Whether the volunteer application form takes answers. It needs the dashboard switch on and the deadline not passed.
 * Organisers can still open and test it while it is off.
 */
export function scdVolunteerWindow(settings: { scdVolunteerFormOpen: boolean; scdVolunteerClosesAt: Date | null }, now = new Date()) {
  const closesAt = settings.scdVolunteerClosesAt ?? SCD_VOLUNTEER_CLOSES;
  const pastDeadline = now.getTime() > closesAt.getTime();
  return { closesAt, switchedOn: settings.scdVolunteerFormOpen, pastDeadline, accepting: settings.scdVolunteerFormOpen && !pastDeadline };
}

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
  { title: 'Be seen all day', text: 'Your brand on banners, screens, flyers and our online channels. Platinum and Gold partners also appear on the main stage backdrop.', tone: 'orange' },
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

export type ScdPackage = {
  name: string;
  price: number;
  summary: string;
  includes: string | null;
  /** How the partner is credited on the day. */
  credit: string;
  benefits: string[];
  tone: BrandTone;
};

/** Deck (18 Dec 2026) p12 to p16, highest first. Prices in Ghana cedis. */
export const SCD_PACKAGES: ScdPackage[] = [
  {
    name: 'Platinum Partner',
    price: 10000,
    summary: 'Our top-tier partners, leading visibility and engagement across the whole event.',
    includes: 'Gold',
    credit: 'Co-presented by',
    benefits: [
      'Largest logo on the backdrop, banners, lanyards and certificates',
      'A 10-minute address on the main stage on careers and open roles',
      'A seat on the industry panel, or a talk by a senior engineer, by agreement',
      'Premium exhibition space at the entrance of the hall',
      'A 60-second highlight clip of your stage slot',
      'A careers or internship link shown on screen during your slot',
      'No two Platinum partners from the same industry',
    ],
    tone: 'orange',
  },
  {
    name: 'Gold',
    price: 6000,
    summary: 'High-visibility partners with stage time and a presence in the hall.',
    includes: 'Silver',
    credit: 'Sponsored by',
    benefits: [
      'Logo on the main stage backdrop',
      'A 5-minute spotlight on the main stage',
      'Exhibition table at the venue',
      'A Kahoot quiz round in your name',
      'Flyers or stickers handed out at registration, supplied by you',
      'Dedicated post on LinkedIn, Instagram and X',
    ],
    tone: 'purple',
  },
  {
    name: 'Silver',
    price: 3000,
    summary: 'Partners supporting student learning and access to opportunity.',
    includes: 'Supporter',
    credit: 'Supported by',
    benefits: [
      'Logo on roll-up banners at the venue',
      'Recognition at the opening session',
      'A 60-second video played during a break, or a 2-minute MC mention',
      'Share internship, graduate trainee and job openings with attendees',
      'A student offer or voucher shared with attendees',
      'Recognition post on LinkedIn, Instagram and X, shared with other Silver partners',
    ],
    tone: 'blue',
  },
  {
    name: 'Supporter',
    price: 1000,
    summary: 'Ideal for small businesses and organisations giving back to students.',
    includes: null,
    credit: 'Special thanks',
    benefits: [
      'Logo and a link on the event website',
      'Logo on the sponsor wall and pre-event digital flyers',
      'Thank-you from the host at closing',
      'Your link in the post-event email to all attendees',
      'Post-event report with photos',
    ],
    tone: 'pink',
  },
];

/** Deck p17. Offered on its own or on top of a main package. */
export const SCD_HACKATHON_PARTNER = {
  name: 'Hackathon Partner',
  price: 7000,
  summary:
    'Covers prizes for the top three teams, trophies and quiz prizes. Teams build online from 11 to 24 January 2027, and the five finalist teams present on the day.',
  benefits: [
    'Your name on all hackathon materials',
    'Input into the hackathon challenge theme',
    'A seat on the judging panel',
    'Present the prizes to the winners on stage',
    'Meet the five finalist teams, with the option to mentor them',
    'Access to opt-in finalist profiles for hiring',
    'Recognition in the hackathon recap',
    'Exhibition table and a dedicated social media post',
  ],
};

/** Deck p18. Recognised at the package level that matches its value. */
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

/** Where people register: the dashboard's link when it has one, else the event's Meetup page (Joel, 23 Dec 2026). */
export function scdRegisterHref(settings: { scdRegisterUrl: string | null }) {
  return settings.scdRegisterUrl ?? SCD_MEETUP_EVENT_URL;
}

/** Register until the day ends; after it, the Meetup group, where the next event is posted. */
export function scdAttend(settings: ScdSettings & { meetupUrl: string }, now = new Date()) {
  return now < scdEvent(settings).endsAt
    ? { href: scdRegisterHref(settings), label: 'Register for free' }
    : { href: settings.meetupUrl, label: 'Join us on Meetup' };
}

/** The day as published: dashboard settings first, the deck where a setting is empty. */
export function scdEvent(settings: ScdSettings) {
  const startsAt = settings.scdDate ?? SCD_STARTS_AT;
  return {
    startsAt,
    endsAt: new Date(startsAt.getTime() + SCD_LENGTH_HOURS * 3_600_000),
    venue: settings.scdVenue ?? SCD_VENUE,
    mapUrl: settings.scdMapUrl,
    registerUrl: scdRegisterHref(settings),
  };
}
