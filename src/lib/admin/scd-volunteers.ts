import type { Prisma } from '@/generated/prisma/client';
import { escapeCsvCell } from '@/lib/validation/newsletter';
import {
  APPLICATION_STATUS_LABELS,
  COMMUNITY_LABELS,
  MEETUP_LABELS,
  VERIFICATION_LABELS,
  formatWhatsAppLocal,
  whatsappLink,
  type ScdCommunityChannel,
} from '@/lib/validation/scd-volunteer';

/**
 * Filters for the Community Day volunteer applications in the dashboard. The list page and the CSV export read the same
 * query string, so an export holds exactly what the list shows.
 */
export type ScdApplicationFilters = {
  q: string;
  first: string;
  second: string;
  lead: '' | 'yes' | 'no';
  meetup: '' | keyof typeof MEETUP_LABELS;
  verified: '' | keyof typeof VERIFICATION_LABELS;
  status: '' | keyof typeof APPLICATION_STATUS_LABELS;
};

type Params = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';
const pick = <T extends string>(value: string, allowed: readonly T[]): T | '' => ((allowed as readonly string[]).includes(value) ? (value as T) : '');

export function readFilters(params: Params): ScdApplicationFilters {
  return {
    q: one(params.q).trim().slice(0, 80),
    first: one(params.first).slice(0, 64),
    second: one(params.second).slice(0, 64),
    lead: pick(one(params.lead), ['yes', 'no'] as const),
    meetup: pick(one(params.meetup), Object.keys(MEETUP_LABELS) as (keyof typeof MEETUP_LABELS)[]),
    verified: pick(one(params.verified), Object.keys(VERIFICATION_LABELS) as (keyof typeof VERIFICATION_LABELS)[]),
    status: pick(one(params.status), Object.keys(APPLICATION_STATUS_LABELS) as (keyof typeof APPLICATION_STATUS_LABELS)[]),
  };
}

export function filtersWhere(f: ScdApplicationFilters): Prisma.ScdVolunteerApplicationWhereInput {
  return {
    ...(f.q ? { OR: [{ fullName: { contains: f.q, mode: 'insensitive' } }, { email: { contains: f.q, mode: 'insensitive' } }] } : {}),
    ...(f.first ? { firstChoiceId: f.first } : {}),
    ...(f.second ? { secondChoiceId: f.second } : {}),
    ...(f.lead ? { wantsLead: f.lead === 'yes' } : {}),
    ...(f.meetup ? { meetup: f.meetup } : {}),
    ...(f.verified ? { meetupVerification: f.verified } : {}),
    ...(f.status ? { status: f.status } : {}),
  };
}

/** The filters as a query string, without the empty ones. */
export function filtersQuery(f: ScdApplicationFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(f)) if (value) params.set(key, value);
  const text = params.toString();
  return text ? `?${text}` : '';
}

export const hasFilters = (f: ScdApplicationFilters) => Object.values(f).some(Boolean);

type Row = Prisma.ScdVolunteerApplicationGetPayload<{
  include: { firstChoice: { select: { name: true } }; secondChoice: { select: { name: true } }; assignedTeam: { select: { name: true } } };
}>;

/** Ghana time, which is UTC all year: 2026-12-20 14:05. */
const stamp = (date: Date) => date.toISOString().slice(0, 16).replace('T', ' ');
const yesNo = (value: boolean | null) => (value === null ? '' : value ? 'Yes' : 'No');

const COLUMNS: [string, (row: Row) => string][] = [
  ['Submitted (GMT)', (r) => stamp(r.createdAt)],
  ['Status', (r) => APPLICATION_STATUS_LABELS[r.status]],
  ['Assigned team', (r) => r.assignedTeam?.name ?? ''],
  ['Full name', (r) => r.fullName],
  ['Email', (r) => r.email],
  // Written 024 123 4567, so a spreadsheet neither drops the leading zero nor reads a leading + as a formula.
  ['WhatsApp', (r) => formatWhatsAppLocal(r.whatsapp)],
  ['WhatsApp chat link', (r) => whatsappLink(r.whatsapp)],
  ['Programme', (r) => r.programme],
  ['Level', (r) => r.level],
  ['Where they stay', (r) => r.residence ?? ''],
  ['LinkedIn', (r) => r.linkedinUrl],
  ['Other profiles', (r) => (r.otherSocial ?? '').replace(/\n/g, '; ')],
  ['Event registration', (r) => MEETUP_LABELS[r.meetup]],
  ['Meetup shows the same name', (r) => yesNo(r.meetupSameName)],
  ['Name on Meetup', (r) => r.meetupName ?? ''],
  ['Meetup verification', (r) => VERIFICATION_LABELS[r.meetupVerification]],
  ['Volunteered before', (r) => yesNo(r.volunteeredBefore)],
  ['Volunteering details', (r) => r.volunteerDetail ?? ''],
  ['In another club', (r) => yesNo(r.inClub)],
  ['Club', (r) => r.clubName ?? ''],
  ['Skills', (r) => r.skills.join('; ')],
  ['Community channels joined', (r) => r.communityJoined.map((c) => COMMUNITY_LABELS[c as ScdCommunityChannel] ?? c).join('; ')],
  ['First choice', (r) => r.firstChoice.name],
  ['Second choice', (r) => r.secondChoice.name],
  ['Why they want to volunteer', (r) => r.motivation],
  ['Wants to lead', (r) => yesNo(r.wantsLead)],
  ['Leadership example', (r) => r.leadExperience ?? ''],
  ['Portfolio', (r) => r.portfolio.join(' ')],
  ['Technical areas', (r) => r.techAreas.join('; ')],
  ['Agreed to code of conduct', (r) => yesNo(r.agreedConduct)],
  ['Agreed to use of information', (r) => yesNo(r.agreedPrivacy)],
  ['Photo and video consent', (r) => yesNo(r.mediaConsent)],
  ['Heard about it from', (r) => r.heardFrom ?? ''],
  ['Internal notes', (r) => r.notes ?? ''],
  ['Last reviewed by', (r) => r.reviewedBy ?? ''],
  ['Application id', (r) => r.id],
];

/**
 * The applications as CSV. It starts with a byte order mark so Excel reads names with accents and curly apostrophes
 * correctly, and cells that start like a formula are made safe (escapeCsvCell).
 */
export function applicationsCsv(rows: Row[]) {
  const header = COLUMNS.map(([title]) => escapeCsvCell(title)).join(',');
  const lines = rows.map((row) => COLUMNS.map(([, get]) => escapeCsvCell(get(row))).join(','));
  return `﻿${[header, ...lines].join('\r\n')}\r\n`;
}
