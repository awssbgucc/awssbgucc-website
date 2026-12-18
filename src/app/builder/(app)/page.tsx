import type { Metadata } from 'next';
import { Board } from '@/components/builder/Board';
import { QuestList } from '@/components/builder/QuestList';
import { StampPass } from '@/components/builder/StampPass';
import { Ticket } from '@/components/builder/Ticket';
import { getSiteSettings } from '@/lib/content/queries';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { currentRecord, monthlyBoard, referralSummary } from '@/lib/platform/member-data';
import { buildQuests, daysUntil, greeting, monthBounds, rankBoard, stampSlots } from '@/lib/platform/portal';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = { title: 'Home' };

function nextLine(days: number | null) {
  if (days === null) return 'Earn XP with challenges and invites.';
  if (days === 0) return 'Meeting today. Check in with the code shown in the room.';
  if (days === 1) return 'Next meeting tomorrow. Until then, earn XP with challenges and invites.';
  return `Next meeting in ${days} days. Until then, earn XP with challenges and invites.`;
}

export default async function BuilderHome() {
  const { user, profile } = await requireMember();
  const now = new Date();
  const [record, next, challenges, rules, invites, draft, pending, board, settings] = await Promise.all([
    currentRecord(user.id),
    db.event.findFirst({ where: { status: 'PUBLISHED', endsAt: { gt: now } }, orderBy: { startsAt: 'asc' } }),
    db.challenge.findMany({
      where: { status: 'PUBLISHED', startsAt: { lte: now }, endsAt: { gte: now } },
      orderBy: { endsAt: 'asc' },
      select: { id: true, slug: true, title: true, endsAt: true, xp: true, submissions: { where: { userId: user.id }, select: { status: true } } },
    }),
    db.awardRule.findMany({ where: { active: true } }),
    referralSummary(user.id),
    db.project.findFirst({ where: { ownerId: user.id, status: 'DRAFT' }, orderBy: { updatedAt: 'desc' }, select: { id: true, title: true } }),
    db.project.findFirst({ where: { ownerId: user.id, status: 'PENDING' }, orderBy: { updatedAt: 'desc' }, select: { id: true, title: true } }),
    monthlyBoard(user.id, now),
    getSiteSettings(),
  ]);

  const xpFor = (reason: string) => rules.find((r) => r.reason === reason)?.xp ?? 0;
  const quests = buildQuests({
    challenges: challenges.map((c) => ({ slug: c.slug, title: c.title, endsAt: c.endsAt, xp: c.xp, status: c.submissions[0]?.status ?? null })),
    submissionXp: xpFor('SUBMISSION_APPROVED'),
    invites: { counted: invites.counted, joined: invites.joined, goal: invites.nextGoal, xpEach: xpFor('REFERRAL') },
    project: { draft, pending, xp: xpFor('PROJECT_APPROVED') },
  });
  const { rows, me } = rankBoard(board, user.id);
  const month = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'Africa/Accra' }).format(now);
  const slots = stampSlots(record.sessions, record.attended, now);
  const firstName = profile.displayName.split(/\s+/)[0];
  const days = next && next.startsAt > now ? daysUntil(next.startsAt, now) : next ? 0 : null;

  return (
    <div>
      <h1 className="font-display text-[26px] leading-[1.1] font-medium tracking-[-0.03em] text-text-strong sm:text-4xl">
        <span className="text-lime">&gt; </span>
        {greeting(now)}, {firstName}
      </h1>
      <p className="mt-2.5 text-[15px] text-text-muted sm:text-[17px]">{nextLine(days)}</p>

      <div className="mt-6 flex flex-col gap-8 sm:mt-9 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(330px,1fr)] lg:items-start lg:gap-9">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-10">
          <div className="order-2 lg:order-none">
            <QuestList quests={quests} inviteUrl={`${SITE_URL}/r/${profile.referralCode}`} resetsOn={formatDate(monthBounds(now).end)} />
          </div>
          <div className="order-4 lg:order-none">
            <Board month={month} rows={rows} me={me} optedIn={profile.showOnLeaderboards} />
          </div>
        </div>

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          <div className="order-1 lg:order-none">
            {next ? (
              <Ticket event={next} attended={record.attended.has(next.id)} now={now} />
            ) : (
              <section className="border border-border-strong bg-bg px-6 py-6">
                <p className="font-display text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">Next meeting</p>
                <p className="mt-3 text-text-strong">No meeting is scheduled yet. Meetup has the next date first.</p>
                <a href={settings.meetupUrl} className="mt-3 inline-block text-sm text-text-muted underline underline-offset-4 hover:text-text-strong">
                  Join on Meetup
                </a>
              </section>
            )}
          </div>
          <div className="order-3 lg:order-none">
            <StampPass profile={profile} slots={slots} stamps={record.counts.sessions} />
          </div>
        </div>
      </div>
    </div>
  );
}
