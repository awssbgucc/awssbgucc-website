import { cache } from 'react';
import { db } from '@/lib/db';
import { balances } from './engine';
import { monthBounds, type BoardEntry } from './portal';
import { levelFor, sessionStreak } from './rules';

// Read-only views of a member's own record, for the portal. Everything is computed from stored records.

/** Sessions that ran check-in, oldest first. These are the cells of the participation grid. */
export function checkInSessions() {
  return db.event.findMany({
    where: { status: 'PUBLISHED', checkInOpensAt: { not: null } },
    orderBy: { startsAt: 'asc' },
    select: { id: true, slug: true, title: true, tag: true, startsAt: true, endsAt: true, checkInClosesAt: true },
  });
}

export async function memberRecord(userId: string, now = new Date()) {
  const [totals, sessions, checkIns, approvedSubmissions, approvedProjects, achievements] = await Promise.all([
    balances(userId),
    checkInSessions(),
    db.checkIn.findMany({ where: { userId }, select: { eventId: true, createdAt: true } }),
    db.submission.count({ where: { userId, status: 'APPROVED' } }),
    db.project.count({ where: { ownerId: userId, status: 'APPROVED' } }),
    db.memberAchievement.count({ where: { userId } }),
  ]);
  const attended = new Set(checkIns.map((c) => c.eventId));
  return {
    ...totals,
    level: levelFor(totals.xp),
    sessions,
    attended,
    streak: sessionStreak(sessions, attended, now),
    counts: { sessions: attended.size, approvedSubmissions, approvedProjects, achievements },
  };
}

/** The member's record for this request, shared by the layout and the page so it is read once. */
export const currentRecord = cache((userId: string) => memberRecord(userId, new Date()));

/** Rewards the member owns and can use: fulfilled redemptions of digital kinds. */
export async function ownedRewardValues(userId: string) {
  const owned = await db.redemption.findMany({ where: { userId, status: 'FULFILLED' }, select: { reward: { select: { kind: true, value: true } } } });
  return owned.map((r) => r.reward);
}

/** XP each member earned this calendar month: active members who show on leaderboards, plus the member asking. */
export async function monthlyBoard(meId: string, now = new Date()): Promise<BoardEntry[]> {
  const { start, end } = monthBounds(now);
  const sums = await db.ledgerEntry.groupBy({ by: ['userId'], where: { createdAt: { gte: start, lt: end } }, _sum: { xp: true } });
  const xpBy = new Map(sums.map((s) => [s.userId, s._sum.xp ?? 0]));
  const profiles = await db.memberProfile.findMany({
    where: { userId: { in: [...xpBy.keys(), meId] }, status: 'ACTIVE', OR: [{ showOnLeaderboards: true }, { userId: meId }] },
    select: { userId: true, displayName: true, handle: true },
  });
  return profiles.map((p) => ({ userId: p.userId, name: p.displayName, handle: p.handle, xp: xpBy.get(p.userId) ?? 0 }));
}

/** The friends a member brought, which of them counted, and the invite goals (REFERRALS achievements). */
export async function referralSummary(userId: string) {
  const [referred, counted, goals, owned] = await Promise.all([
    db.memberProfile.findMany({ where: { referredById: userId }, select: { userId: true, displayName: true, createdAt: true }, orderBy: { createdAt: 'desc' } }),
    db.ledgerEntry.findMany({ where: { userId, reason: 'REFERRAL' }, select: { sourceId: true, createdAt: true } }),
    db.achievement.findMany({ where: { active: true, criterion: 'REFERRALS' }, orderBy: [{ threshold: 'asc' }, { order: 'asc' }] }),
    db.memberAchievement.findMany({ where: { userId, achievement: { criterion: 'REFERRALS' } }, select: { achievementId: true } }),
  ]);
  const countedAt = new Map(counted.map((c) => [c.sourceId, c.createdAt]));
  const earned = new Set(owned.map((o) => o.achievementId));
  const friends = referred.map((r) => ({ userId: r.userId, name: r.displayName, joinedAt: r.createdAt, countedAt: countedAt.get(r.userId) ?? null }));
  const goalRows = goals.map((g) => ({ id: g.id, title: g.title, description: g.description, threshold: g.threshold, earned: earned.has(g.id) }));
  const next = goalRows.find((g) => !g.earned);
  return {
    friends,
    counted: counted.length,
    joined: friends.filter((f) => !f.countedAt).length,
    goals: goalRows,
    nextGoal: next ? { threshold: next.threshold, title: next.title } : null,
  };
}

/** Published meetings that have ended, newest first, with the member's check-in and rating. */
export async function pastMeetings(userId: string, now = new Date()) {
  const events = await db.event.findMany({
    where: { status: 'PUBLISHED', endsAt: { lt: now } },
    orderBy: { startsAt: 'desc' },
    select: {
      id: true,
      slug: true,
      title: true,
      tag: true,
      startsAt: true,
      venue: true,
      checkInOpensAt: true,
      _count: { select: { resources: true } },
      checkIns: { where: { userId }, select: { id: true } },
      feedback: { where: { userId }, select: { rating: true } },
    },
  });
  return events.map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    tag: e.tag,
    startsAt: e.startsAt,
    venue: e.venue,
    ranCheckIn: e.checkInOpensAt !== null,
    attended: e.checkIns.length > 0,
    rating: e.feedback[0]?.rating ?? null,
    resources: e._count.resources,
  }));
}
