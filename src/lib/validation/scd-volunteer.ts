import { z } from 'zod';

/**
 * The AWS Student Community Day volunteer application (Joel's form, 17 Dec 2026). The same rules run in the browser,
 * one step at a time, and on the server for the whole application, so an answer the form accepts is one the server
 * saves. Every question is required unless the form calls it optional.
 */

export const SCD_LEVELS = ['Level 100', 'Level 200', 'Level 300', 'Level 400', 'Postgraduate'] as const;
export const SCD_RESIDENCES = ['On-campus hall', 'Off-campus hostel', 'With family'] as const;
export const OTHER = 'Other';
export const NONE_YET = 'None of these yet';

export const SCD_SKILLS = [
  'Graphic design',
  'Photography',
  'Video recording',
  'Video editing',
  'Social media management',
  'Writing and content creation',
  'Public speaking',
  'Sound and audiovisual equipment',
  'Event coordination',
  'Working with people and assisting attendees',
  NONE_YET,
] as const;

export const SCD_TECH_AREAS = [
  'Sound systems',
  'Projectors and display equipment',
  'Wi-Fi and networking',
  'General computer troubleshooting',
  'Other technical equipment',
  NONE_YET,
] as const;

export const SCD_HEARD_FROM = [
  'WhatsApp',
  'Instagram',
  'LinkedIn',
  'X',
  'Class or departmental group',
  'A friend',
  'Campus club or association',
  OTHER,
] as const;

/** The community channels an applicant can tick. Each shows only when the dashboard has its link. */
export const SCD_COMMUNITY = [
  { value: 'whatsapp', label: 'I’ve joined the WhatsApp Community.' },
  { value: 'linkedin', label: 'I’ve followed us on LinkedIn.' },
  { value: 'instagram', label: 'I’ve followed us on Instagram.' },
] as const;
export type ScdCommunityChannel = (typeof SCD_COMMUNITY)[number]['value'];

/** The optional social profiles, one box each. They are saved together, one line per profile, in otherSocial. */
export const SCD_SOCIALS = [
  { key: 'x', label: 'X', placeholder: '@yourname' },
  { key: 'instagram', label: 'Instagram', placeholder: '@yourname' },
  { key: 'tiktok', label: 'TikTok', placeholder: '@yourname' },
  { key: 'facebook', label: 'Facebook', placeholder: 'facebook.com/yourname' },
  { key: 'github', label: 'GitHub', placeholder: 'github.com/yourname' },
] as const;
export type ScdSocialKey = (typeof SCD_SOCIALS)[number]['key'];

/** Teams whose applicants get an extra question. Matched by slug, as seeded (prisma/seed-data.ts). */
export const SCD_MEDIA_TEAM = 'scd-media';
export const SCD_TECH_TEAM = 'scd-technical';

export const LIMITS = {
  name: 100,
  email: 254,
  programme: 120,
  residence: 80,
  social: 100,
  volunteerDetail: 300,
  club: 120,
  motivation: 500,
  lead: 500,
  link: 300,
  links: 3,
} as const;

const MIN_WRITTEN = 20;

type YesNo = '' | 'yes' | 'no';

/** What the form holds and sends. Strings stay as typed; validateApplication() cleans them. */
export type ScdApplicationInput = {
  fullName: string;
  email: string;
  whatsapp: string;
  programme: string;
  programmeOther: string;
  level: string;
  residence: string;
  residenceOther: string;
  linkedinUrl: string;
  socials: Record<ScdSocialKey, string>;
  meetupMember: YesNo;
  meetupJoined: '' | 'yes' | 'not-yet';
  volunteeredBefore: YesNo;
  volunteerDetail: string;
  inClub: YesNo;
  clubName: string;
  skills: string[];
  communityJoined: string[];
  firstChoice: string;
  secondChoice: string;
  motivation: string;
  wantsLead: YesNo;
  leadExperience: string;
  portfolio: string[];
  techAreas: string[];
  agreedConduct: boolean;
  agreedPrivacy: boolean;
  mediaConsent: boolean;
  heardFrom: string;
};

export const EMPTY_APPLICATION: ScdApplicationInput = {
  fullName: '',
  email: '',
  whatsapp: '',
  programme: '',
  programmeOther: '',
  level: '',
  residence: '',
  residenceOther: '',
  linkedinUrl: '',
  socials: { x: '', instagram: '', tiktok: '', facebook: '', github: '' },
  meetupMember: '',
  meetupJoined: '',
  volunteeredBefore: '',
  volunteerDetail: '',
  inClub: '',
  clubName: '',
  skills: [],
  communityJoined: [],
  firstChoice: '',
  secondChoice: '',
  motivation: '',
  wantsLead: '',
  leadExperience: '',
  portfolio: [''],
  techAreas: [],
  agreedConduct: false,
  agreedPrivacy: false,
  mediaConsent: false,
  heardFrom: '',
};

/** The form's screens, in order, and the answers each one asks for. */
export const SCD_STEPS = [
  { id: 'about', title: 'About you', fields: ['fullName', 'email', 'whatsapp', 'programme', 'programmeOther', 'level', 'residence', 'residenceOther', 'linkedinUrl', 'socials'] },
  { id: 'meetup', title: 'Event registration', fields: ['meetupMember', 'meetupJoined'] },
  { id: 'experience', title: 'Experience and skills', fields: ['volunteeredBefore', 'volunteerDetail', 'inClub', 'clubName', 'skills'] },
  { id: 'community', title: 'Join our community', fields: ['communityJoined'] },
  { id: 'teams', title: 'Team preference', fields: ['firstChoice', 'secondChoice', 'motivation', 'wantsLead', 'leadExperience', 'portfolio', 'techAreas'] },
  { id: 'consent', title: 'Consent and final details', fields: ['agreedConduct', 'agreedPrivacy', 'mediaConsent', 'heardFrom'] },
] as const satisfies readonly { id: string; title: string; fields: readonly (keyof ScdApplicationInput)[] }[];
export type ScdStepId = (typeof SCD_STEPS)[number]['id'];

/** Errors are keyed by field; portfolio links by `portfolio.0`, `portfolio.1` and so on. */
export type ScdErrors = Partial<Record<string, string>>;

export function errorsForStep(errors: ScdErrors, step: ScdStepId): ScdErrors {
  const fields: readonly string[] = SCD_STEPS.find((s) => s.id === step)?.fields ?? [];
  return Object.fromEntries(Object.entries(errors).filter(([key]) => fields.includes(key.split('.')[0])));
}

/** Trims, and turns runs of spaces and line breaks inside a one-line answer into one space. */
export function oneLine(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

/** Trims a written answer and keeps at most one blank line between paragraphs. */
export function paragraph(value: string) {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Characters as a person counts them, so the counter and the limit agree for emoji-free text with accents. */
export function charCount(value: string) {
  return Array.from(value).length;
}

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;

export function nameError(raw: string) {
  const value = oneLine(raw);
  if (!value) return 'Enter your full name.';
  if (charCount(value) < 2) return 'Enter your full name, not just an initial.';
  if (charCount(value) > LIMITS.name) return `Keep your name under ${LIMITS.name} characters.`;
  if (!NAME_PATTERN.test(value)) return 'Use letters, spaces, hyphens and apostrophes only.';
  return null;
}

/** Spaces in an email address are always a slip, so they go, and the address is lower-cased. */
export function normaliseEmail(raw: string) {
  return raw.replace(/\s+/g, '').toLowerCase();
}

const emailSchema = z.email();

export function emailError(raw: string) {
  const value = normaliseEmail(raw);
  if (!value) return 'Enter your email address.';
  if (value.length > LIMITS.email || !emailSchema.safeParse(value).success) {
    return 'Check the address: it should look like name@example.com.';
  }
  return null;
}

/**
 * A WhatsApp number in international form, or null. Ghana is the default: 024 123 4567, 24 123 4567, 233 24 123 4567
 * and +233 24 123 4567 all give +233241234567. A number that starts with + and another country code is kept, for
 * applicants on a number from elsewhere.
 */
export function normaliseWhatsApp(raw: string): string | null {
  const value = raw.replace(/[\s().-]/g, '');
  if (!/^\+?\d+$/.test(value)) return null;
  let national: string;
  if (value.startsWith('+233')) national = value.slice(4);
  else if (value.startsWith('+')) {
    const digits = value.slice(1);
    return digits.length >= 8 && digits.length <= 15 && !digits.startsWith('0') ? `+${digits}` : null;
  } else if (value.startsWith('00233')) national = value.slice(5);
  else if (value.startsWith('233') && value.length === 12) national = value.slice(3);
  else if (value.startsWith('0')) national = value.slice(1);
  else national = value;
  if (national.length === 10 && national.startsWith('0')) national = national.slice(1);
  return /^[25]\d{8}$/.test(national) ? `+233${national}` : null;
}

export function whatsappError(raw: string) {
  const value = raw.trim();
  if (!value) return 'Enter your WhatsApp number.';
  if (/[^\d\s()+.-]/.test(value)) return 'Use numbers only, for example 024 123 4567.';
  if (!normaliseWhatsApp(value)) return 'Enter a 10-digit Ghana number starting 02 or 05, for example 024 123 4567, or +233 24 123 4567.';
  return null;
}

/** +233241234567 as +233 24 123 4567, for people to read. */
export function formatWhatsApp(e164: string) {
  const match = /^\+233(\d{2})(\d{3})(\d{4})$/.exec(e164);
  return match ? `+233 ${match[1]} ${match[2]} ${match[3]}` : e164;
}

/** +233241234567 as 024 123 4567, the way people in Ghana write it. Other numbers stay international. */
export function formatWhatsAppLocal(e164: string) {
  const match = /^\+233(\d{2})(\d{3})(\d{4})$/.exec(e164);
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : e164;
}

/** The wa.me link that opens a chat with the number. */
export function whatsappLink(e164: string) {
  return `https://wa.me/${e164.replace(/\D/g, '')}`;
}

/**
 * A LinkedIn profile link as https://www.linkedin.com/in/handle, or null. Takes the forms people paste: with or without
 * https:// and www, a country subdomain like gh.linkedin.com, a trailing slash or tracking query.
 */
export function normaliseLinkedIn(raw: string): string | null {
  let value = raw.replace(/\s+/g, '');
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) return null;
  const match = /^\/in\/([^/]+)\/?$/i.exec(url.pathname);
  if (!match) return null;
  let handle: string;
  try {
    handle = decodeURIComponent(match[1]);
  } catch {
    return null;
  }
  if (!/^[\p{L}\p{M}\p{N}_-]{2,100}$/u.test(handle)) return null;
  return `https://www.linkedin.com/in/${encodeURIComponent(handle)}`;
}

export function linkedinError(raw: string) {
  const value = raw.trim();
  if (!value) return 'Add your LinkedIn profile link.';
  if (!normaliseLinkedIn(value)) {
    return /linkedin\.com/i.test(value)
      ? 'That is not a profile link. Open your profile and copy the link, which looks like linkedin.com/in/your-name.'
      : 'Paste your LinkedIn profile link, for example https://www.linkedin.com/in/your-name.';
  }
  return null;
}

/** A web link with https:// added when it was left off, or null when it is not a link. */
export function normaliseLink(raw: string): string | null {
  let value = raw.trim();
  if (!value || /\s/.test(value) || value.length > LIMITS.link) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || !/\.[a-z]{2,}$/i.test(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Ticks a box in a list where "None of these yet" stands alone: ticking it clears the rest, and the reverse. */
export function toggleChoice(current: readonly string[], value: string, checked: boolean): string[] {
  if (!checked) return current.filter((item) => item !== value);
  if (value === NONE_YET) return [NONE_YET];
  return [...current.filter((item) => item !== NONE_YET && item !== value), value];
}

/** Keeps only known options, in the order the form lists them, so every application reads the same way. */
function choices(list: readonly string[], allowed: readonly string[]) {
  const picked = allowed.filter((item) => list.includes(item));
  return picked.includes(NONE_YET) ? [NONE_YET] : picked;
}

function written(raw: string, { required, max, label }: { required: boolean; max: number; label: string }) {
  const value = paragraph(raw);
  if (!value) return { value: null, error: required ? `Tell us ${label}.` : null };
  if (required && charCount(value) < MIN_WRITTEN) return { value, error: 'Write at least a sentence or two.' };
  if (charCount(value) > max) return { value, error: `Keep this under ${max} characters.` };
  return { value, error: null };
}

function short(raw: string, max: number, label: string) {
  const value = oneLine(raw);
  if (!value) return { value: null, error: null };
  if (charCount(value) > max) return { value, error: `Keep ${label} under ${max} characters.` };
  return { value, error: null };
}

export type ScdTeamChoice = { slug: string; name: string };

export type ScdApplicationContext = {
  /** The Community Day teams taking applications. */
  teams: readonly ScdTeamChoice[];
  programmes: readonly string[];
  /** Which community links the dashboard has, so only those can be ticked. */
  channels: readonly ScdCommunityChannel[];
};

/** A checked application, as it is saved. Teams are still slugs; the server swaps them for ids. */
export type ScdApplicationClean = {
  fullName: string;
  email: string;
  whatsapp: string;
  programme: string;
  level: string;
  residence: string | null;
  linkedinUrl: string;
  otherSocial: string | null;
  meetup: 'MEMBER' | 'JOINED' | 'NOT_YET';
  meetupSameName: boolean | null;
  meetupName: string | null;
  volunteeredBefore: boolean;
  volunteerDetail: string | null;
  inClub: boolean;
  clubName: string | null;
  skills: string[];
  communityJoined: string[];
  firstChoice: string;
  secondChoice: string;
  motivation: string;
  wantsLead: boolean;
  leadExperience: string | null;
  portfolio: string[];
  techAreas: string[];
  agreedConduct: boolean;
  agreedPrivacy: boolean;
  mediaConsent: boolean;
  heardFrom: string | null;
};

const yes = (value: string) => value === 'yes';

/**
 * Checks a whole application. Returns every error, keyed by field, and the cleaned answers when there are none. Answers
 * to questions the applicant was not shown (a club name after "no", a portfolio without the Media team) are
 * dropped, so what is saved is what they saw.
 */
export function validateApplication(input: ScdApplicationInput, ctx: ScdApplicationContext): { errors: ScdErrors; data: ScdApplicationClean | null } {
  const errors: ScdErrors = {};
  const set = (key: string, message: string | null) => {
    if (message && !errors[key]) errors[key] = message;
  };

  // About you
  set('fullName', nameError(input.fullName));
  set('email', emailError(input.email));
  set('whatsapp', whatsappError(input.whatsapp));

  let programme = '';
  if (!input.programme) set('programme', 'Choose your programme. If it is not listed, choose Other.');
  else if (input.programme === OTHER) {
    const typed = short(input.programmeOther, LIMITS.programme, 'your programme');
    if (!typed.value) set('programmeOther', 'Type the name of your programme.');
    set('programmeOther', typed.error);
    programme = typed.value ?? '';
  } else if (!ctx.programmes.includes(input.programme)) set('programme', 'Choose your programme from the list, or choose Other.');
  else programme = input.programme;

  if (!(SCD_LEVELS as readonly string[]).includes(input.level)) set('level', 'Choose your level.');

  let residence: string | null = null;
  if (input.residence === OTHER) {
    const typed = short(input.residenceOther, LIMITS.residence, 'this');
    set('residenceOther', typed.error);
    residence = typed.value ?? OTHER;
  } else if (input.residence) {
    if ((SCD_RESIDENCES as readonly string[]).includes(input.residence)) residence = input.residence;
    else set('residence', 'Choose one of the options, or leave it blank.');
  }

  set('linkedinUrl', linkedinError(input.linkedinUrl));
  const socialLines: string[] = [];
  for (const { key, label } of SCD_SOCIALS) {
    const typed = short(input.socials?.[key] ?? '', LIMITS.social, 'this');
    set(`socials.${key}`, typed.error);
    if (typed.value) socialLines.push(`${label}: ${typed.value}`);
  }
  const otherSocial = socialLines.length > 0 ? socialLines.join('\n') : null;

  // Event registration on Meetup. MEMBER means registered before applying, JOINED registered while applying.
  let meetup: ScdApplicationClean['meetup'] | null = null;
  if (input.meetupMember === 'yes') meetup = 'MEMBER';
  else if (input.meetupMember === 'no') {
    if (input.meetupJoined === 'yes') meetup = 'JOINED';
    else if (input.meetupJoined === 'not-yet') meetup = 'NOT_YET';
    else set('meetupJoined', 'Tell us whether you have registered now.');
  } else set('meetupMember', 'Tell us whether you have registered for the event.');

  // Experience and skills
  if (!input.volunteeredBefore) set('volunteeredBefore', 'Choose yes or no.');
  const detail = yes(input.volunteeredBefore) ? written(input.volunteerDetail, { required: false, max: LIMITS.volunteerDetail, label: '' }) : { value: null, error: null };
  set('volunteerDetail', detail.error);

  if (!input.inClub) set('inClub', 'Choose yes or no.');
  const club = yes(input.inClub) ? short(input.clubName, LIMITS.club, 'the name') : { value: null, error: null };
  set('clubName', club.error);

  const skills = choices(input.skills, SCD_SKILLS);
  if (skills.length === 0) set('skills', 'Tick at least one, or None of these yet. No experience is needed.');

  // Community: only channels with a link on the dashboard count.
  const communityJoined = ctx.channels.filter((item) => input.communityJoined.includes(item));

  // Team preference
  const slugs = ctx.teams.map((team) => team.slug);
  if (!input.firstChoice) set('firstChoice', 'Choose your first-choice team.');
  else if (!slugs.includes(input.firstChoice)) set('firstChoice', 'That team is not taking applications. Choose another.');
  if (!input.secondChoice) set('secondChoice', 'Choose your second-choice team.');
  else if (!slugs.includes(input.secondChoice)) set('secondChoice', 'That team is not taking applications. Choose another.');
  else if (input.secondChoice === input.firstChoice) set('secondChoice', 'Choose a different team from your first choice.');

  const motivation = written(input.motivation, { required: true, max: LIMITS.motivation, label: 'why you would like to volunteer' });
  set('motivation', motivation.error);

  if (!input.wantsLead) set('wantsLead', 'Choose yes or no.');
  const lead = yes(input.wantsLead) ? written(input.leadExperience, { required: true, max: LIMITS.lead, label: 'about a time you organised or led something' }) : { value: null, error: null };
  set('leadExperience', lead.error);

  const picked = [input.firstChoice, input.secondChoice];
  const portfolio: string[] = [];
  if (picked.includes(SCD_MEDIA_TEAM)) {
    input.portfolio.slice(0, LIMITS.links).forEach((raw, index) => {
      if (!raw.trim()) return;
      const link = normaliseLink(raw);
      if (link) portfolio.push(link);
      else set(`portfolio.${index}`, 'Check this link. It should look like behance.net/your-name or https://example.com/work.');
    });
  }
  const techAreas = picked.includes(SCD_TECH_TEAM) ? choices(input.techAreas, SCD_TECH_AREAS) : [];

  // Consent and final details
  if (input.agreedConduct !== true) set('agreedConduct', 'You need to agree to the code of conduct to apply.');
  if (input.agreedPrivacy !== true) set('agreedPrivacy', 'Tick this to confirm how we use your answers.');
  let heardFrom: string | null = null;
  if (input.heardFrom) {
    if ((SCD_HEARD_FROM as readonly string[]).includes(input.heardFrom)) heardFrom = input.heardFrom;
    else set('heardFrom', 'Choose one of the options, or leave it blank.');
  }

  if (Object.keys(errors).length > 0 || !meetup) return { errors, data: null };
  return {
    errors,
    data: {
      fullName: oneLine(input.fullName),
      email: normaliseEmail(input.email),
      whatsapp: normaliseWhatsApp(input.whatsapp) as string,
      programme,
      level: input.level,
      residence,
      linkedinUrl: normaliseLinkedIn(input.linkedinUrl) as string,
      otherSocial,
      meetup,
      meetupSameName: null,
      meetupName: null,
      volunteeredBefore: yes(input.volunteeredBefore),
      volunteerDetail: detail.value,
      inClub: yes(input.inClub),
      clubName: club.value,
      skills,
      communityJoined,
      firstChoice: input.firstChoice,
      secondChoice: input.secondChoice,
      motivation: motivation.value as string,
      wantsLead: yes(input.wantsLead),
      leadExperience: lead.value,
      portfolio,
      techAreas,
      agreedConduct: true,
      agreedPrivacy: true,
      mediaConsent: input.mediaConsent === true,
      heardFrom,
    },
  };
}

const text = z.string().max(2000).catch('');
const yesNo = z.enum(['', 'yes', 'no']).catch('');
const list = z.array(z.string().max(LIMITS.link)).max(20).catch([]);

/**
 * The request body: the answers, a key made once per attempt in the browser, how long the form has been open and a field
 * people never see. Anything malformed becomes an empty answer, which validateApplication() then reports.
 */
export const scdApplicationRequestSchema = z.object({
  submissionKey: z.string().regex(/^[A-Za-z0-9-]{16,64}$/),
  elapsedMs: z.number().int().nonnegative().catch(0),
  website: z.string().max(200).catch(''),
  answers: z.object({
    fullName: text,
    email: text,
    whatsapp: text,
    programme: text,
    programmeOther: text,
    level: text,
    residence: text,
    residenceOther: text,
    linkedinUrl: text,
    socials: z
      .object({ x: text, instagram: text, tiktok: text, facebook: text, github: text })
      .catch({ x: '', instagram: '', tiktok: '', facebook: '', github: '' }),
    meetupMember: yesNo,
    meetupJoined: z.enum(['', 'yes', 'not-yet']).catch(''),
    volunteeredBefore: yesNo,
    volunteerDetail: text,
    inClub: yesNo,
    clubName: text,
    skills: list,
    communityJoined: list,
    firstChoice: text,
    secondChoice: text,
    motivation: text,
    wantsLead: yesNo,
    leadExperience: text,
    portfolio: list,
    techAreas: list,
    agreedConduct: z.boolean().catch(false),
    agreedPrivacy: z.boolean().catch(false),
    mediaConsent: z.boolean().catch(false),
    heardFrom: text,
  }),
});

/** Labels for the dashboard and the export. */
export const MEETUP_LABELS = { MEMBER: 'Registered', JOINED: 'Registered while applying', NOT_YET: 'Not registered yet' } as const;
export const VERIFICATION_LABELS = { PENDING: 'Pending verification', VERIFIED: 'Verified', NOT_VERIFIED: 'Not verified' } as const;
export const APPLICATION_STATUS_LABELS = { NEW: 'New', SELECTED: 'Selected', WAITLISTED: 'Waitlisted', UNSUCCESSFUL: 'Unsuccessful' } as const;
export const COMMUNITY_LABELS: Record<ScdCommunityChannel, string> = { whatsapp: 'WhatsApp Community', linkedin: 'LinkedIn', instagram: 'Instagram' };

/** The review form on the dashboard. */
export const scdReviewSchema = z.object({
  status: z.enum(['NEW', 'SELECTED', 'WAITLISTED', 'UNSUCCESSFUL']),
  meetupVerification: z.enum(['PENDING', 'VERIFIED', 'NOT_VERIFIED']),
  assignedTeamId: z
    .string()
    .trim()
    .max(64)
    .transform((value) => value || null),
  notes: z
    .string()
    .max(4000, 'Keep notes under 4,000 characters.')
    .transform((value) => paragraph(value) || null),
});
