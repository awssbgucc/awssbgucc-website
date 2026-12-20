import { z } from 'zod';
import { optionalHttpsUrl, optionalText, requiredText, status, checkbox, resolveSlug } from './shared';

const certLevelSchema = z.enum(['FOUNDATIONAL', 'ASSOCIATE', 'PROFESSIONAL', 'SPECIALTY']);

const intInRange = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value), `${label} must be a whole number.`)
    .transform((value) => Number(value))
    .refine((value) => value >= min && value <= max, `${label} must be between ${min} and ${max}.`);

const optionalPositiveInt = (label: string, max: number) =>
  z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((value) => value === '' || /^\d+$/.test(value), `${label} must be a whole number.`)
    .transform((value) => (value === '' ? null : Number(value)))
    .refine((value) => value === null || (value >= 1 && value <= max), `${label} must be between 1 and ${max}.`);

export const examTrackSchema = z
  .object({
    code: requiredText('Exam code')
      .transform((v) => v.toUpperCase())
      .refine((v) => /^[A-Z0-9-]{3,20}$/.test(v), 'Use letters, numbers, and hyphens only (for example CLF-C02).'),
    slug: z.string().trim().optional().default(''),
    title: requiredText('Title').refine((v) => v.length <= 120, 'Keep the title to 120 characters.'),
    certLevel: certLevelSchema,
    description: z.string().optional().default('').pipe(optionalText),
    defaultDurationMinutes: intInRange('Default duration', 5, 300),
    defaultPassingScorePct: intInRange('Default passing score', 1, 100),
    defaultQuestionCount: intInRange('Default question count', 1, 200),
    order: z
      .string()
      .trim()
      .optional()
      .default('0')
      .refine((v) => v === '' || /^\d+$/.test(v), 'Order must be a whole number.')
      .transform((v) => (v === '' ? 0 : Number(v))),
  })
  .transform((data) => ({
    ...data,
    slug: resolveSlug(data.slug, data.code),
  }));

export const examDomainSchema = z.object({
  name: requiredText('Domain name').refine((v) => v.length <= 120, 'Keep the domain name to 120 characters.'),
  weightPct: intInRange('Weight', 1, 100),
  order: z
    .string()
    .trim()
    .optional()
    .default('0')
    .refine((v) => v === '' || /^\d+$/.test(v), 'Order must be a whole number.')
    .transform((v) => (v === '' ? 0 : Number(v))),
});

export const examSetSchema = z
  .object({
    trackId: z.string().trim().min(1, 'Select a certification track.'),
    title: requiredText('Title').refine((v) => v.length <= 120, 'Keep the title to 120 characters.'),
    slug: z.string().trim().optional().default(''),
    description: z.string().optional().default('').pipe(optionalText),
    durationMinutes: intInRange('Duration', 5, 300),
    passingScorePct: intInRange('Passing score', 1, 100),
    questionCount: intInRange('Question count', 1, 200),
    allowPracticeMode: checkbox,
    shuffleQuestions: checkbox,
    shuffleOptions: checkbox,
    maxIntegrityStrikes: optionalPositiveInt('Strike limit', 50),
    status,
    order: z
      .string()
      .trim()
      .optional()
      .default('0')
      .refine((v) => v === '' || /^\d+$/.test(v), 'Order must be a whole number.')
      .transform((v) => (v === '' ? 0 : Number(v))),
  })
  .transform((data) => ({
    ...data,
    slug: resolveSlug(data.slug, data.title),
  }));

export const examOptionInputSchema = z.object({
  id: z.string().trim().optional(),
  text: z.string().trim().min(1, 'Option text is required.').max(1000, 'Option text is too long.'),
  isCorrect: z.boolean(),
  explanation: z
    .string()
    .trim()
    .max(1500, 'Option explanation is too long.')
    .optional()
    .default('')
    .transform((v) => v || null),
});

export const examQuestionInputSchema = z
  .object({
    domainId: z.string().trim().min(1, 'Select a domain.'),
    prompt: z.string().trim().min(5, 'Prompt must be at least 5 characters.').max(4000, 'Prompt is too long.'),
    type: z.enum(['SINGLE_CHOICE', 'MULTIPLE_RESPONSE']),
    explanation: z.string().trim().min(5, 'Explanation must be at least 5 characters.').max(5000, 'Explanation is too long.'),
    referenceUrl: z.string().optional().default('').pipe(optionalHttpsUrl),
    active: z.boolean().default(true),
    options: z.array(examOptionInputSchema).min(2, 'Provide at least 2 options.').max(6, 'Provide at most 6 options.'),
  })
  .superRefine((data, ctx) => {
    const correctCount = data.options.filter((o) => o.isCorrect).length;
    if (correctCount === 0) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Mark at least one option as correct.' });
      return;
    }
    if (data.type === 'SINGLE_CHOICE' && correctCount !== 1) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Single choice questions must have exactly 1 correct option.' });
    }
    if (data.type === 'MULTIPLE_RESPONSE' && correctCount < 2) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Multiple response questions must have at least 2 correct options.' });
    }
  })
  .transform((data) => ({
    ...data,
    selectCount: data.options.filter((o) => o.isCorrect).length,
  }));

export const grantAccessSchema = z.object({
  userId: z.string().trim().min(1, 'Select a member.'),
  note: z.string().optional().default('').pipe(optionalText),
  expiresAt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Choose a valid expiry date.')
    .transform((v) => (v ? new Date(`${v}T23:59:59Z`) : null)),
  sendNotification: checkbox,
});

export const answerSaveSchema = z.object({
  questionId: z.string().trim().min(1),
  selectedOptionIds: z.array(z.string().trim().min(1)).max(10).default([]),
  struckOptionIds: z.array(z.string().trim().min(1)).max(10).default([]),
  flagged: z.boolean().default(false),
  timeSpentSec: z.number().int().min(0).max(86_400).optional(),
});

export const checkAnswerSchema = z.object({
  questionId: z.string().trim().min(1),
  selectedOptionIds: z.array(z.string().trim().min(1)).min(1).max(10),
});

export const integrityEventSchema = z.object({
  type: z.enum([
    'TAB_SWITCH',
    'WINDOW_BLUR',
    'FULLSCREEN_EXIT',
    'COPY_ATTEMPT',
    'CONTEXT_MENU',
    'DEVTOOLS_SHORTCUT',
    'PRINT_ATTEMPT',
  ]),
  questionIndex: z.number().int().min(0).max(500).optional(),
  detail: z.string().trim().max(240).optional(),
});

export const startAttemptSchema = z.object({
  examSetId: z.string().trim().min(1, 'Exam set is required.'),
  mode: z.enum(['PRACTICE', 'EXAM']),
  domainFilterId: z
    .string()
    .trim()
    .optional()
    .default('')
    .transform((v) => v || null),
});
