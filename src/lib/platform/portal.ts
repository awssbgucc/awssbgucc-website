import type { EventTag, SubmissionStatus } from '@/generated/prisma/enums';
import { formatDate } from '@/lib/format';

// Pure rules for the portal's Home, Sessions and Me pages: the month, quests, the monthly board and the stamp grid.
// Africa/Accra keeps GMT all year with no summer time, so its calendar is the UTC calendar.

const DAY = 86_400_000;

/** The calendar month that holds `now`: start inclusive, end exclusive. */
export function monthBounds(now: Date) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}

export function greeting(now: Date) {
  const hour = now.getUTCHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Whole calendar days from `now` to `target`, never below 0. */
export function daysUntil(target: Date, now: Date) {
  const day = (date: Date) => Math.floor(date.getTime() / DAY);
  return Math.max(0, day(target) - day(now));
}

/* Quests: what a member can do this month between meetings */

export type Cell = 'on' | 'half' | 'off';

export type Quest = {
  key: string;
  kind: 'challenge' | 'invite' | 'project';
  title: string;
  detail: string;
  xpLabel: string;
  done: boolean;
  href: string;
  cells?: Cell[];
};

export type QuestInput = {
  /** Open challenges with the member's submission status, if any. */
  challenges: { slug: string; title: string; endsAt: Date; xp: number | null; status: SubmissionStatus | null }[];
  /** XP from the SUBMISSION_APPROVED rule, for challenges without their own. */
  submissionXp: number;
  /** Friends counted, friends who joined but have not counted yet, and the next REFERRALS achievement. */
  invites: { counted: number; joined: number; goal: { threshold: number; title: string } | null; xpEach: number };
  project: { draft: { id: string; title: string } | null; pending: { id: string; title: string } | null; xp: number };
};

const STATUS_DETAIL: Record<SubmissionStatus, string> = {
  PENDING: 'In review',
  APPROVED: 'Approved',
  CHANGES_REQUESTED: 'Changes requested',
  REJECTED: 'Not accepted',
};

/** Goals bigger than this show as a count, not a row of cells. */
const MAX_CELLS = 10;

export function buildQuests({ challenges, submissionXp, invites, project }: QuestInput): Quest[] {
  const quests: Quest[] = [...challenges]
    .sort((a, b) => a.endsAt.getTime() - b.endsAt.getTime())
    .slice(0, 2)
    .map((challenge) => ({
      key: `challenge-${challenge.slug}`,
      kind: 'challenge',
      title: challenge.title,
      detail: challenge.status ? STATUS_DETAIL[challenge.status] : `Closes ${formatDate(challenge.endsAt)}`,
      xpLabel: `+${challenge.xp ?? submissionXp} XP`,
      done: challenge.status === 'APPROVED',
      href: `/builder/challenges/${challenge.slug}`,
    }));

  const { goal } = invites;
  if (goal) {
    const waiting = Math.max(0, Math.min(invites.joined, goal.threshold - invites.counted));
    const cells: Cell[] = Array.from({ length: goal.threshold }, (_, i) => (i < invites.counted ? 'on' : i < invites.counted + waiting ? 'half' : 'off'));
    quests.push({
      key: 'invite',
      kind: 'invite',
      title: goal.threshold === 1 ? 'Bring a friend' : `Bring ${goal.threshold} friends`,
      detail: `${invites.counted} of ${goal.threshold} so far, for the ${goal.title} achievement.`,
      xpLabel: `+${invites.xpEach} XP each`,
      done: false,
      href: '/builder/me?tab=rewards#invite',
      cells: goal.threshold <= MAX_CELLS ? cells : undefined,
    });
  } else {
    quests.push({
      key: 'invite',
      kind: 'invite',
      title: 'Invite friends',
      detail: 'A friend counts at their first meeting or first approved challenge.',
      xpLabel: `+${invites.xpEach} XP each`,
      done: false,
      href: '/builder/me?tab=rewards#invite',
    });
  }

  if (project.pending) {
    quests.push({ key: 'project', kind: 'project', title: project.pending.title, detail: 'In review', xpLabel: `+${project.xp} XP`, done: false, href: `/builder/projects/${project.pending.id}` });
  } else if (project.draft) {
    quests.push({
      key: 'project',
      kind: 'project',
      title: `Continue ${project.draft.title}`,
      detail: 'Draft. Send it for review when it is ready.',
      xpLabel: `+${project.xp} XP`,
      done: false,
      href: `/builder/projects/${project.draft.id}`,
    });
  } else {
    quests.push({
      key: 'project',
      kind: 'project',
      title: 'Add something you built',
      detail: 'Approved projects go on the public projects page.',
      xpLabel: `+${project.xp} XP`,
      done: false,
      href: '/builder/projects/new',
    });
  }
  return quests;
}

/* The monthly board */

export type BoardEntry = { userId: string; name: string; handle: string; xp: number };
export type Ranked = BoardEntry & { rank: number; me: boolean };

/** Ranks by XP, then name. Equal XP shares a rank (10, 10, 5 ranks 1, 1, 3). Members with no XP are left out, except me. */
export function rankBoard(entries: BoardEntry[], meId: string, top = 5) {
  const listed = entries.filter((e) => e.xp > 0 || e.userId === meId).sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name));
  const ranked: Ranked[] = listed.map((entry) => ({ ...entry, rank: 1 + listed.filter((other) => other.xp > entry.xp).length, me: entry.userId === meId }));
  return { rows: ranked.slice(0, top), me: ranked.find((r) => r.me) ?? null };
}

/* The stamp grid on the pass */

export type StampSession = { id: string; slug: string; title: string; tag: EventTag; startsAt: Date; checkInClosesAt: Date | null };
export type Slot = { kind: 'stamp' | 'missed' | 'open'; session: StampSession } | { kind: 'empty' };

/** One slot per meeting that ran check-in, oldest first, padded with empty slots to full rows. */
export function stampSlots(sessions: StampSession[], attended: Set<string>, now: Date, { min = 12, row = 6 } = {}): Slot[] {
  const slots: Slot[] = [...sessions]
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
    .map((session) => ({
      kind: attended.has(session.id) ? 'stamp' : session.checkInClosesAt !== null && session.checkInClosesAt <= now ? 'missed' : 'open',
      session,
    }));
  const total = Math.max(min, Math.ceil(slots.length / row) * row);
  while (slots.length < total) slots.push({ kind: 'empty' });
  return slots;
}
