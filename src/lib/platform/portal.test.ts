import { describe, expect, it } from 'vitest';
import { buildQuests, daysUntil, greeting, monthBounds, rankBoard, stampSlots, type QuestInput, type StampSession } from './portal';

const at = (iso: string) => new Date(iso);

describe('monthBounds', () => {
  it('gives the calendar month in Ghana time', () => {
    const { start, end } = monthBounds(at('2026-12-18T10:00:00Z'));
    expect(start.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });

  it('keeps the last minute of the month in that month', () => {
    expect(monthBounds(at('2026-12-31T23:59:00Z')).start.toISOString()).toBe('2026-12-01T00:00:00.000Z');
  });
});

describe('greeting', () => {
  it('follows the hour in Ghana', () => {
    expect(greeting(at('2026-12-18T08:00:00Z'))).toBe('Good morning');
    expect(greeting(at('2026-12-18T13:00:00Z'))).toBe('Good afternoon');
    expect(greeting(at('2026-12-18T19:00:00Z'))).toBe('Good evening');
  });
});

describe('daysUntil', () => {
  it('counts calendar days, not 24-hour blocks', () => {
    expect(daysUntil(at('2027-01-10T16:30:00Z'), at('2026-12-18T22:00:00Z'))).toBe(23);
  });

  it('is 0 on the day and after it', () => {
    expect(daysUntil(at('2026-12-18T16:30:00Z'), at('2026-12-18T08:00:00Z'))).toBe(0);
    expect(daysUntil(at('2026-12-01T16:30:00Z'), at('2026-12-18T08:00:00Z'))).toBe(0);
  });
});

const base: QuestInput = {
  challenges: [],
  submissionXp: 150,
  invites: { counted: 0, joined: 0, goal: null, xpEach: 25 },
  project: { draft: null, pending: null, xp: 100 },
};

describe('buildQuests', () => {
  it('lists at most two challenges, soonest closing first, then invites and a project', () => {
    const quests = buildQuests({
      ...base,
      challenges: [
        { slug: 'late', title: 'Late', endsAt: at('2027-01-20T00:00:00Z'), xp: null, status: null },
        { slug: 'soon', title: 'Soon', endsAt: at('2026-12-28T00:00:00Z'), xp: 200, status: null },
        { slug: 'later', title: 'Later', endsAt: at('2027-02-01T00:00:00Z'), xp: null, status: null },
      ],
    });
    expect(quests.map((q) => q.key)).toEqual(['challenge-soon', 'challenge-late', 'invite', 'project']);
    expect(quests[0].xpLabel).toBe('+200 XP');
    expect(quests[1].xpLabel).toBe('+150 XP');
    expect(quests[0].detail).toBe('Closes Mon 28 Dec 2026');
  });

  it('shows where a submission is', () => {
    const quests = buildQuests({
      ...base,
      challenges: [
        { slug: 'a', title: 'A', endsAt: at('2026-12-28T00:00:00Z'), xp: null, status: 'PENDING' },
        { slug: 'b', title: 'B', endsAt: at('2026-12-29T00:00:00Z'), xp: null, status: 'APPROVED' },
      ],
    });
    expect(quests[0]).toMatchObject({ detail: 'In review', done: false });
    expect(quests[1]).toMatchObject({ detail: 'Approved', done: true });
  });

  it('fills invite cells: counted friends whole, joined friends half', () => {
    const invite = buildQuests({ ...base, invites: { counted: 1, joined: 1, goal: { threshold: 3, title: 'Sticker pack' }, xpEach: 25 } }).find((q) => q.kind === 'invite')!;
    expect(invite.title).toBe('Bring 3 friends');
    expect(invite.cells).toEqual(['on', 'half', 'off']);
    expect(invite.xpLabel).toBe('+25 XP each');
  });

  it('never adds cells past the goal', () => {
    const invite = buildQuests({ ...base, invites: { counted: 1, joined: 5, goal: { threshold: 2, title: 'Sticker pack' }, xpEach: 25 } }).find((q) => q.kind === 'invite')!;
    expect(invite.cells).toEqual(['on', 'half']);
  });

  it('asks for any friends when no goal is left', () => {
    const invite = buildQuests(base).find((q) => q.kind === 'invite')!;
    expect(invite.title).toBe('Invite friends');
    expect(invite.cells).toBeUndefined();
  });

  it('points to a draft, or a project in review', () => {
    expect(buildQuests({ ...base, project: { draft: { id: 'p1', title: 'Lost and found' }, pending: null, xp: 100 } }).at(-1)).toMatchObject({
      title: 'Continue Lost and found',
      href: '/builder/projects/p1',
    });
    expect(buildQuests({ ...base, project: { draft: null, pending: { id: 'p2', title: 'Bot' }, xp: 100 } }).at(-1)).toMatchObject({ title: 'Bot', detail: 'In review' });
    expect(buildQuests(base).at(-1)).toMatchObject({ title: 'Add something you built', href: '/builder/projects/new', xpLabel: '+100 XP' });
  });
});

describe('rankBoard', () => {
  const entries = [
    { userId: 'c', name: 'Cee', handle: 'c', xp: 10 },
    { userId: 'a', name: 'Ama', handle: 'a', xp: 10 },
    { userId: 'b', name: 'Bee', handle: 'b', xp: 5 },
    { userId: 'z', name: 'Zero', handle: 'z', xp: 0 },
    { userId: 'd', name: 'Dee', handle: 'd', xp: 1 },
  ];

  it('ranks by XP then name, sharing a rank on equal XP', () => {
    const { rows } = rankBoard(entries, 'nobody');
    expect(rows.map((r) => [r.userId, r.rank])).toEqual([
      ['a', 1],
      ['c', 1],
      ['b', 3],
      ['d', 4],
    ]);
  });

  it('cuts to the top rows but still finds me', () => {
    const { rows, me } = rankBoard(entries, 'd', 2);
    expect(rows).toHaveLength(2);
    expect(me).toMatchObject({ userId: 'd', rank: 4, me: true });
  });

  it('keeps me with no XP, and leaves others with none out', () => {
    expect(rankBoard(entries, 'z').me).toMatchObject({ userId: 'z', rank: 5 });
    expect(rankBoard(entries, 'a').rows.some((r) => r.userId === 'z')).toBe(false);
  });
});

describe('stampSlots', () => {
  const session = (id: string, day: number, closesDay: number | null): StampSession => ({
    id,
    slug: id,
    title: id,
    tag: 'TALK',
    startsAt: at(`2026-12-${String(day).padStart(2, '0')}T16:00:00Z`),
    checkInClosesAt: closesDay === null ? null : at(`2026-12-${String(closesDay).padStart(2, '0')}T19:00:00Z`),
  });
  const now = at('2026-12-18T12:00:00Z');

  it('marks stamps, misses and meetings still to come, oldest first', () => {
    const slots = stampSlots([session('b', 10, 10), session('a', 1, 1), session('c', 20, 20)], new Set(['a']), now);
    expect(slots.slice(0, 3).map((s) => (s.kind === 'empty' ? 'empty' : `${s.kind}:${s.session.id}`))).toEqual(['stamp:a', 'missed:b', 'open:c']);
  });

  it('pads to at least twelve, in full rows of six', () => {
    expect(stampSlots([], new Set(), now)).toHaveLength(12);
    const many = Array.from({ length: 13 }, (_, i) => session(`s${i}`, 1, 1));
    expect(stampSlots(many, new Set(), now)).toHaveLength(18);
  });
});
