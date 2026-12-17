import { z } from 'zod';

export const VOLUNTEER_STATUS_VALUES = ['NEW', 'REVIEWED', 'ACCEPTED', 'ARCHIVED'] as const;
export type VolunteerStatusValue = (typeof VOLUNTEER_STATUS_VALUES)[number];

export const volunteerApplySchema = z.object({
  teamSlug: z.string().trim().min(1, 'Choose a team to join.'),
  name: z.string().trim().min(2, 'Enter your full name.').max(100, 'Keep your name to 100 characters.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')).refine((v) => v.length <= 160, 'Email address is too long.'),
  programme: z
    .string()
    .trim()
    .max(120, 'Keep your programme name to 120 characters.')
    .optional()
    .transform((v) => v || null),
  level: z
    .string()
    .trim()
    .max(40, 'Keep your level to 40 characters.')
    .optional()
    .transform((v) => v || null),
  phone: z
    .string()
    .trim()
    .max(40, 'Keep your phone number to 40 characters.')
    .optional()
    .transform((v) => v || null),
  note: z
    .string()
    .trim()
    .min(10, 'Write a short note (10 characters or more).')
    .max(1500, 'Keep your note to 1,500 characters.'),
  website: z.string().optional().default(''),
});

export type VolunteerApplyPayload = z.infer<typeof volunteerApplySchema>;

export const volunteerTeamCreateSchema = z.object({
  name: z.string().trim().min(2, 'Enter the team name.').max(80, 'Keep the name to 80 characters.'),
  leadRole: z
    .string()
    .trim()
    .max(80, 'Keep the lead role to 80 characters.')
    .optional()
    .transform((v) => v || null),
  summary: z.string().trim().min(10, 'Write a short summary of what this team helps with.').max(260, 'Keep the summary to 260 characters.'),
  scope: z.enum(['GROUP', 'SCD']).default('GROUP'),
  headcount: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 200), 'Use a whole number from 1 to 200.')
    .transform((v) => (v === '' ? null : Number(v))),
  open: z.boolean().optional().default(true),
});

export function volunteerSlugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
