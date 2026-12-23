import { describe, expect, it } from 'vitest';
import {
  EMPTY_APPLICATION,
  NONE_YET,
  OTHER,
  SCD_MEDIA_TEAM,
  SCD_TECH_TEAM,
  errorsForStep,
  formatWhatsApp,
  formatWhatsAppLocal,
  nameError,
  normaliseEmail,
  normaliseLink,
  normaliseLinkedIn,
  normaliseWhatsApp,
  scdApplicationRequestSchema,
  toggleChoice,
  validateApplication,
  whatsappError,
  whatsappLink,
  type ScdApplicationInput,
} from './scd-volunteer';

const ctx = {
  teams: [
    { slug: SCD_MEDIA_TEAM, name: 'Media' },
    { slug: 'scd-registration', name: 'Registration' },
    { slug: SCD_TECH_TEAM, name: 'Technical' },
  ],
  programmes: ['BSc Computer Science', 'BCom Accounting'],
  channels: ['whatsapp', 'instagram'] as const,
};

const valid: ScdApplicationInput = {
  ...EMPTY_APPLICATION,
  fullName: '  Ama   Mensah-Owusu ',
  email: ' Ama.Mensah @Example.com ',
  whatsapp: '024 123 4567',
  programme: 'BSc Computer Science',
  level: 'Level 200',
  linkedinUrl: 'gh.linkedin.com/in/ama-mensah/?trk=x',
  meetupMember: 'yes',
  volunteeredBefore: 'no',
  inClub: 'no',
  skills: ['Photography'],
  communityJoined: ['whatsapp', 'linkedin'],
  firstChoice: 'scd-registration',
  secondChoice: SCD_MEDIA_TEAM,
  motivation: 'I want to help run a big tech day on campus and meet people who build things.',
  wantsLead: 'no',
  agreedConduct: true,
  agreedPrivacy: true,
};

describe('names', () => {
  it('accepts hyphens, apostrophes and accents', () => {
    expect(nameError("Kofi O'Neil-Asante")).toBeNull();
    expect(nameError('Efua Ab’ena')).toBeNull();
    expect(nameError('Adwoa Séwa')).toBeNull();
  });
  it('rejects blanks, digits and one letter', () => {
    expect(nameError('   ')).toMatch(/full name/);
    expect(nameError('A')).toMatch(/initial/);
    expect(nameError('Kwame 2')).toMatch(/letters/);
  });
});

describe('email', () => {
  it('drops stray spaces and lower-cases', () => {
    expect(normaliseEmail(' Ama.Mensah @Example.com ')).toBe('ama.mensah@example.com');
  });
});

describe('WhatsApp numbers', () => {
  it.each([
    ['024 123 4567', '+233241234567'],
    ['0241234567', '+233241234567'],
    ['+233 24 123 4567', '+233241234567'],
    ['+233 024 123 4567', '+233241234567'],
    ['233241234567', '+233241234567'],
    ['00233 55 123 4567', '+233551234567'],
    ['24-123-4567', '+233241234567'],
    ['+44 7700 900123', '+447700900123'],
  ])('%s becomes %s', (raw, e164) => {
    expect(normaliseWhatsApp(raw)).toBe(e164);
  });
  it.each(['024 123 456', '024 123 45678', '0312345678', '+233 31 234 5678', '+0 123', ''])('rejects %s', (raw) => {
    expect(normaliseWhatsApp(raw)).toBeNull();
  });
  it('explains letters and wrong lengths apart', () => {
    expect(whatsappError('024 ABC 4567')).toMatch(/numbers only/);
    expect(whatsappError('024 123 456')).toMatch(/10-digit/);
    expect(whatsappError('024 123 4567')).toBeNull();
  });
  it('formats for reading and for a chat link', () => {
    expect(formatWhatsApp('+233241234567')).toBe('+233 24 123 4567');
    expect(whatsappLink('+233241234567')).toBe('https://wa.me/233241234567');
    expect(formatWhatsAppLocal('+233241234567')).toBe('024 123 4567');
    expect(formatWhatsAppLocal('+447700900123')).toBe('+447700900123');
  });
});

describe('LinkedIn', () => {
  it.each([
    ['https://www.linkedin.com/in/ama-mensah', 'https://www.linkedin.com/in/ama-mensah'],
    ['linkedin.com/in/ama-mensah/', 'https://www.linkedin.com/in/ama-mensah'],
    ['www.linkedin.com/in/ama-mensah?utm_source=share', 'https://www.linkedin.com/in/ama-mensah'],
    ['https://gh.linkedin.com/in/ama_mensah-123', 'https://www.linkedin.com/in/ama_mensah-123'],
  ])('%s', (raw, clean) => {
    expect(normaliseLinkedIn(raw)).toBe(clean);
  });
  it.each(['https://www.linkedin.com/feed/', 'https://evil.com/in/ama', 'linkedin.com/in/', 'ama mensah', 'https://notlinkedin.com/in/ama'])('rejects %s', (raw) => {
    expect(normaliseLinkedIn(raw)).toBeNull();
  });
});

describe('links', () => {
  it('adds https and rejects things that are not links', () => {
    expect(normaliseLink('behance.net/ama')).toBe('https://behance.net/ama');
    expect(normaliseLink('my portfolio')).toBeNull();
    expect(normaliseLink('javascript:alert(1)')).toBeNull();
    expect(normaliseLink('localhost')).toBeNull();
  });
});

describe('None of these yet', () => {
  it('stands alone both ways', () => {
    expect(toggleChoice(['Photography', 'Public speaking'], NONE_YET, true)).toEqual([NONE_YET]);
    expect(toggleChoice([NONE_YET], 'Photography', true)).toEqual(['Photography']);
    expect(toggleChoice(['Photography'], 'Photography', false)).toEqual([]);
  });
});

describe('validateApplication', () => {
  it('keeps ticked answers in the order the form lists them', () => {
    const { data } = validateApplication(
      { ...valid, skills: ['Event coordination', 'Photography', 'Graphic design'], communityJoined: ['instagram', 'whatsapp'] },
      ctx,
    );
    expect(data?.skills).toEqual(['Graphic design', 'Photography', 'Event coordination']);
    expect(data?.communityJoined).toEqual(['whatsapp', 'instagram']);
  });

  it('cleans a complete application', () => {
    const { errors, data } = validateApplication(valid, ctx);
    expect(errors).toEqual({});
    expect(data).toMatchObject({
      fullName: 'Ama Mensah-Owusu',
      email: 'ama.mensah@example.com',
      whatsapp: '+233241234567',
      linkedinUrl: 'https://www.linkedin.com/in/ama-mensah',
      meetup: 'MEMBER',
      meetupSameName: null,
      meetupName: null,
      otherSocial: null,
      residence: null,
      communityJoined: ['whatsapp'],
      portfolio: [],
      techAreas: [],
      mediaConsent: false,
      heardFrom: null,
    });
  });

  it('reports every missing required answer on an empty form', () => {
    const { errors, data } = validateApplication(EMPTY_APPLICATION, ctx);
    expect(data).toBeNull();
    for (const key of ['fullName', 'email', 'whatsapp', 'programme', 'level', 'linkedinUrl', 'meetupMember', 'volunteeredBefore', 'inClub', 'skills', 'firstChoice', 'secondChoice', 'motivation', 'wantsLead', 'agreedConduct', 'agreedPrivacy']) {
      expect(errors[key], key).toBeTruthy();
    }
    for (const key of ['residence', 'socials.x', 'socials.github', 'communityJoined', 'mediaConsent', 'heardFrom']) {
      expect(errors[key], key).toBeUndefined();
    }
  });

  it('splits errors by step', () => {
    const { errors } = validateApplication(EMPTY_APPLICATION, ctx);
    expect(Object.keys(errorsForStep(errors, 'meetup'))).toEqual(['meetupMember']);
    expect(errorsForStep(errors, 'community')).toEqual({});
  });

  it('asks for the programme when Other is picked', () => {
    expect(validateApplication({ ...valid, programme: OTHER }, ctx).errors.programmeOther).toBeTruthy();
    expect(validateApplication({ ...valid, programme: OTHER, programmeOther: ' MPhil Data Science ' }, ctx).data?.programme).toBe('MPhil Data Science');
    expect(validateApplication({ ...valid, programme: 'Made Up Degree' }, ctx).errors.programme).toBeTruthy();
  });

  it('follows the event registration questions', () => {
    expect(validateApplication({ ...valid, meetupMember: 'no', meetupJoined: 'not-yet' }, ctx).data).toMatchObject({ meetup: 'NOT_YET', meetupSameName: null, meetupName: null });
    expect(validateApplication({ ...valid, meetupMember: 'no' }, ctx).errors.meetupJoined).toBeTruthy();
    expect(validateApplication({ ...valid, meetupMember: 'no', meetupJoined: 'yes' }, ctx).data).toMatchObject({ meetup: 'JOINED', meetupSameName: null, meetupName: null });
  });

  it('saves the social profiles given, one line each, in the form order', () => {
    const socials = { ...EMPTY_APPLICATION.socials, github: ' github.com/ama ', x: '@ama_m' };
    expect(validateApplication({ ...valid, socials }, ctx).data?.otherSocial).toBe('X: @ama_m\nGitHub: github.com/ama');
    const long = validateApplication({ ...valid, socials: { ...socials, tiktok: 'a'.repeat(101) } }, ctx);
    expect(long.errors['socials.tiktok']).toBeTruthy();
    expect(Object.keys(errorsForStep(long.errors, 'about'))).toEqual(['socials.tiktok']);
  });

  it('keeps the two team choices apart', () => {
    expect(validateApplication({ ...valid, secondChoice: 'scd-registration' }, ctx).errors.secondChoice).toMatch(/different/);
    expect(validateApplication({ ...valid, firstChoice: 'scd-closed' }, ctx).errors.firstChoice).toBeTruthy();
  });

  it('needs lead experience only from those who want to lead', () => {
    expect(validateApplication({ ...valid, wantsLead: 'yes' }, ctx).errors.leadExperience).toBeTruthy();
    expect(validateApplication({ ...valid, wantsLead: 'yes', leadExperience: 'x'.repeat(501) }, ctx).errors.leadExperience).toMatch(/500/);
    expect(validateApplication({ ...valid, wantsLead: 'no', leadExperience: 'Something I typed earlier' }, ctx).data?.leadExperience).toBeNull();
  });

  it('limits the motivation to 500 characters and needs more than a word', () => {
    expect(validateApplication({ ...valid, motivation: 'x'.repeat(501) }, ctx).errors.motivation).toMatch(/500/);
    expect(validateApplication({ ...valid, motivation: '   ' }, ctx).errors.motivation).toBeTruthy();
    expect(validateApplication({ ...valid, motivation: 'Because.' }, ctx).errors.motivation).toMatch(/sentence/);
  });

  it('keeps portfolio links only for Media, and checks them', () => {
    const media = validateApplication({ ...valid, portfolio: ['behance.net/ama', '', 'not a link'] }, ctx);
    expect(media.errors['portfolio.2']).toBeTruthy();
    const ok = validateApplication({ ...valid, portfolio: ['behance.net/ama', ''] }, ctx);
    expect(ok.data?.portfolio).toEqual(['https://behance.net/ama']);
    const noMedia = validateApplication({ ...valid, secondChoice: SCD_TECH_TEAM, portfolio: ['not a link'], techAreas: ['Sound systems', NONE_YET] }, ctx);
    expect(noMedia.errors).toEqual({});
    expect(noMedia.data?.portfolio).toEqual([]);
    expect(noMedia.data?.techAreas).toEqual([NONE_YET]);
  });

  it('drops a skill that is not on the list', () => {
    expect(validateApplication({ ...valid, skills: ['Hacking'] }, ctx).errors.skills).toBeTruthy();
  });

  it('does not need photo consent', () => {
    expect(validateApplication({ ...valid, mediaConsent: false }, ctx).data).not.toBeNull();
    expect(validateApplication({ ...valid, agreedPrivacy: false }, ctx).errors.agreedPrivacy).toBeTruthy();
  });
});

describe('request body', () => {
  it('turns malformed answers into empty ones instead of failing', () => {
    const parsed = scdApplicationRequestSchema.safeParse({
      submissionKey: 'abcdefgh-1234-5678',
      elapsedMs: 60000,
      website: '',
      answers: { ...valid, skills: 'Photography', agreedConduct: 'yes' },
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.answers.skills).toEqual([]);
    expect(parsed.data?.answers.agreedConduct).toBe(false);
  });
  it('needs a submission key', () => {
    expect(scdApplicationRequestSchema.safeParse({ submissionKey: 'x', answers: valid }).success).toBe(false);
  });
});
