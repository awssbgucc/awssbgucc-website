import { ArrowUpRight, Award, BookOpen, CalendarPlus, CheckCircle2, Circle, Flame, FolderGit2, MessageSquare, QrCode, Sparkles, Trophy } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { BuilderPass } from '@/components/builder/BuilderPass';
import { CountdownBadge } from '@/components/builder/CountdownBadge';
import { Panel, TextLink } from '@/components/builder/ui';
import { XpRing } from '@/components/builder/XpRing';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ParticipationGrid } from '@/components/ui/ParticipationGrid';
import { Progress } from '@/components/ui/Progress';
import { Stat } from '@/components/ui/Stat';
import { getSiteSettings } from '@/lib/content/queries';
import { db } from '@/lib/db';
import { formatDate, formatTimeRange } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { ACCENT_CLASSES, DEFAULTS, optionLabel } from '@/lib/platform/customise';
import { activeAnnouncements, memberRecord, openChallenges } from '@/lib/platform/member-data';
import { computeGettingStarted, getRoadmapTrack, recommendForInterests, ROADMAP_TRACKS } from '@/lib/platform/roadmaps';
import { checkInState } from '@/lib/platform/rules';
import { SITE_URL } from '@/lib/site';
import { CopyButton } from './CopyButton';

export const metadata: Metadata = { title: 'Home' };

const REASON_LABELS: Record<string, string> = {
  CHECK_IN: 'Checked in',
  SUBMISSION_APPROVED: 'Submission approved',
  PROJECT_APPROVED: 'Project approved',
  REFERRAL: 'Referral',
  ACHIEVEMENT: 'Achievement',
  ADJUSTMENT: 'Adjustment',
  REDEMPTION: 'Redeemed',
  REFUND: 'Refund',
};

export default async function BuilderHome() {
  const { user, profile } = await requireMember();
  const now = new Date();
  const [record, nextEvents, challenges, announcements, recent, lastCheckIn, settings, trackProgress, anyProjects, anySubmissions] = await Promise.all([
    memberRecord(user.id, now),
    db.event.findMany({ where: { status: 'PUBLISHED', endsAt: { gt: now } }, orderBy: { startsAt: 'asc' }, take: 3 }),
    openChallenges(now),
    activeAnnouncements(now),
    db.ledgerEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
    db.checkIn.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, include: { event: { include: { resources: { orderBy: { order: 'asc' } } } } } }),
    getSiteSettings(),
    profile.activeTrackKey
      ? db.studyTrackProgress.findUnique({ where: { userId_trackKey: { userId: user.id, trackKey: profile.activeTrackKey } } })
      : Promise.resolve(null),
    db.project.count({ where: { ownerId: user.id } }),
    db.submission.count({ where: { userId: user.id } }),
  ]);

  const [mySubmissions, lastFeedback] = await Promise.all([
    challenges.length > 0
      ? db.submission.findMany({ where: { userId: user.id, challengeId: { in: challenges.map((c) => c.id) } }, select: { challengeId: true, status: true } })
      : Promise.resolve([]),
    lastCheckIn
      ? db.sessionFeedback.findUnique({ where: { eventId_userId: { eventId: lastCheckIn.eventId, userId: user.id } }, select: { id: true } })
      : Promise.resolve(null),
  ]);

  const next = nextEvents[0];
  const nextState = next ? checkInState(next, now) : null;
  const openCheckInSession = nextEvents.find((e) => checkInState(e, now) === 'open' && !record.attended.has(e.id));
  const firstName = profile.displayName.split(/\s+/)[0];
  const accent = ACCENT_CLASSES[profile.accentKey] ?? ACCENT_CLASSES.lime;
  const titleLabel = optionLabel('TITLE', profile.titleKey);

  const shareUrl = profile.visibility === 'PUBLIC' ? `${SITE_URL}/builders/${profile.handle}` : `${SITE_URL}/sign-in`;
  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(shareUrl, { margin: 1, width: 220, color: { dark: '#161d26', light: '#ffffff' } });
  } catch {
    qrDataUrl = null;
  }

  const hasCustomised =
    profile.bannerKey !== DEFAULTS.bannerKey ||
    profile.accentKey !== DEFAULTS.accentKey ||
    profile.frameKey !== DEFAULTS.frameKey ||
    !!profile.titleKey ||
    !!profile.activeTrackKey;

  const checklist = computeGettingStarted({
    hasBioOrLinks: Boolean(profile.bio || profile.githubUrl || profile.linkedinUrl || profile.openToCollaborate),
    sessionsAttended: record.counts.sessions,
    submissionsOrProjects: anyProjects + anySubmissions,
    hasCustomisedOrTrack: hasCustomised,
    checkInOpen: Boolean(openCheckInSession),
  });
  const checklistDoneCount = checklist.filter((step) => step.done).length;
  const recommendations = recommendForInterests(profile.interests, settings.builderCenterUrl, 4);
  const activeTrack = getRoadmapTrack(profile.activeTrackKey) ?? ROADMAP_TRACKS[0];
  const activeTrackCompleted = trackProgress?.completedIds.length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Personalised Hero Banner */}
      <header className="portal-hero-card">
        <div className={`banner-${profile.bannerKey} portal-hero-backdrop p-5 sm:p-7`}>
          <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar name={profile.displayName} accent={profile.accentKey} frame={profile.frameKey} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="type-label text-text-muted">{formatDate(now)}</p>
                  {titleLabel && (
                    <span className={`rounded-full border bg-bg/85 px-2.5 py-0.5 font-display text-[11px] font-medium ${accent.border} ${accent.text}`}>
                      {titleLabel}
                    </span>
                  )}
                  {profile.openToCollaborate && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 text-xs font-medium text-lime">
                      <Sparkles size={11} aria-hidden />
                      Study buddy active
                    </span>
                  )}
                </div>
                <h1 className="type-section mt-1.5 text-text-strong">Welcome back, {firstName}.</h1>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {openCheckInSession ? (
                    <Button href={`/builder/check-in?event=${openCheckInSession.slug}`}>
                      <QrCode size={16} aria-hidden />
                      Check in now
                    </Button>
                  ) : next ? (
                    <Button href={`/builder/sessions/${next.slug}`}>View next session</Button>
                  ) : (
                    <Button href="/builder/projects/new">Add a project</Button>
                  )}
                  <Button href="/builder/progress#roadmap" variant="secondary">
                    <Award size={15} aria-hidden />
                    {activeTrack.code} roadmap ({activeTrackCompleted}/{activeTrack.milestones.length})
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-5 rounded-md border border-border-strong bg-bg/90 p-4 backdrop-blur-xs sm:justify-start">
              <XpRing level={record.level.level} progress={record.level.progress} xp={record.xp} toNext={record.level.toNext} />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-text-strong">Level {record.level.level}</p>
                <p className="mt-0.5 font-display text-xs text-text-muted">
                  {record.level.next === null ? 'Top level reached' : `${record.level.toNext} XP to Level ${record.level.level + 1}`}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-display text-xs">
                  <span>
                    <strong className="text-text-strong">{record.xp}</strong> <span className="text-text-muted">XP</span>
                  </span>
                  <span>
                    <strong className="text-lime">{record.credits}</strong> <span className="text-text-muted">cr</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Flame size={12} aria-hidden className={record.streak.current > 0 ? 'text-lime' : 'text-text-muted'} />
                    <strong className="text-text-strong">{record.streak.current}</strong> <span className="text-text-muted">streak</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Dynamic Getting Started Checklist for newer builders */}
      {checklistDoneCount < checklist.length && (
        <Panel
          tone="mint"
          title="Getting started"
          action={
            <span className="font-display text-xs text-lime">
              {checklistDoneCount} of {checklist.length} completed
            </span>
          }
        >
          <Progress value={checklistDoneCount / checklist.length} label={`Getting started progress: ${checklistDoneCount} of ${checklist.length}`} className="mb-4" />
          <ul className="grid gap-3 md:grid-cols-2">
            {checklist.map((step) => (
              <li
                key={step.id}
                className={`flex items-start justify-between gap-3 rounded-md border p-3.5 transition-colors ${step.done ? 'border-lime/35 bg-lime/5' : 'border-border-strong bg-bg'}`}
              >
                <div className="flex min-w-0 gap-3">
                  {step.done ? (
                    <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-lime" />
                  ) : (
                    <Circle size={18} aria-hidden className="mt-0.5 shrink-0 text-text-muted" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${step.done ? 'text-text-muted line-through' : 'text-text-strong'}`}>{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{step.detail}</p>
                  </div>
                </div>
                {!step.done && (
                  <Link href={step.href} className="shrink-0 self-center rounded-sm border border-border-strong px-2.5 py-1.5 text-xs font-medium text-text-strong hover:border-text-muted">
                    {step.cta}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          {/* Next session spotlight */}
          <Panel tone="blue" title="Next session" action={<TextLink href="/builder/sessions">All sessions</TextLink>}>
            {next ? (
              <div className="grid gap-5 sm:grid-cols-[112px_1fr]">
                <div className="flex flex-col justify-center rounded-sm border border-border-strong bg-bg p-3 text-center">
                  <p className="type-label text-lime">{formatDate(next.startsAt).split(' ')[0]}</p>
                  <p className="font-display text-3xl font-medium text-text-strong">{formatDate(next.startsAt).split(' ')[1]}</p>
                  <p className="type-label text-text-muted">{formatDate(next.startsAt).split(' ')[2]}</p>
                </div>
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <CountdownBadge startsAtIso={next.startsAt.toISOString()} initialNowMs={now.getTime()} />
                    {record.attended.has(next.id) && <Badge tone="lime">Checked in</Badge>}
                  </div>
                  <h3 className="text-lg font-semibold text-text-strong">
                    <Link href={`/builder/sessions/${next.slug}`} className="underline-offset-4 hover:underline">
                      {next.title}
                    </Link>
                  </h3>
                  <p className="mt-1 font-display text-sm text-text-muted">
                    {formatTimeRange(next.startsAt, next.endsAt)}, {next.venue ?? 'Online'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {nextState === 'open' && !record.attended.has(next.id) && <Button href={`/builder/check-in?event=${next.slug}`}>Check in now</Button>}
                    {next.meetupUrl && (
                      <Button href={next.meetupUrl} variant={nextState === 'open' ? 'secondary' : 'primary'}>
                        RSVP on Meetup
                      </Button>
                    )}
                    <a
                      href={`/api/sessions/${next.slug}/ics`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-sm font-medium text-text-strong transition-colors hover:border-text-muted"
                    >
                      <CalendarPlus size={15} aria-hidden />
                      <span>Add to calendar</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 rounded-sm border border-border bg-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-text-strong">No session is live right now</p>
                  <p className="mt-0.5 text-sm text-text-muted">Catch up on past session slides and lab guides, or join Meetup for announcements.</p>
                </div>
                <Button href="/builder/sessions" variant="secondary" className="shrink-0">
                  Browse past sessions
                </Button>
              </div>
            )}
          </Panel>

          {/* Open challenges */}
          <Panel tone="purple" title="Open challenges" action={<TextLink href="/builder/challenges">All challenges</TextLink>}>
            {challenges.length === 0 ? (
              <div className="flex flex-col gap-3 rounded-sm border border-border bg-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-text-strong">No active challenge window</p>
                  <p className="mt-0.5 text-sm text-text-muted">Submit an independent AWS build in Projects anytime to earn XP and get featured.</p>
                </div>
                <Button href="/builder/projects/new" variant="secondary" className="shrink-0">
                  <FolderGit2 size={15} aria-hidden />
                  Add project
                </Button>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {challenges.slice(0, 3).map((challenge) => {
                  const mine = mySubmissions.find((s) => s.challengeId === challenge.id);
                  return (
                    <li key={challenge.id}>
                      <Link
                        href={`/builder/challenges/${challenge.slug}`}
                        className="portal-card-interactive flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-strong bg-bg p-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Trophy size={15} aria-hidden className="text-purple" />
                            <span className="font-semibold text-text-strong">{challenge.title}</span>
                          </div>
                          <p className="type-label mt-1.5 text-text-muted">Closes {formatDate(challenge.endsAt)}</p>
                        </div>
                        {mine ? <StatusBadge status={mine.status} /> : <Badge tone="cyan">Open</Badge>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Interest-matched shelf + Active AWS Track */}
          <Panel
            tone="magenta"
            title={profile.interests.length > 0 ? 'Matched to your interests' : 'Recommended learning picks'}
            action={<TextLink href="/builder/progress#roadmap">Study roadmap</TextLink>}
          >
            <div className="mb-4 rounded-md border border-border-strong bg-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="type-label text-lime">{activeTrack.code} track</p>
                  <p className="mt-0.5 font-semibold text-text-strong">{activeTrack.title}</p>
                </div>
                <span className="font-display text-xs text-text-muted">
                  {activeTrackCompleted} / {activeTrack.milestones.length} milestones
                </span>
              </div>
              <Progress value={activeTrackCompleted / activeTrack.milestones.length} label={`${activeTrack.title} progress`} className="mt-3" />
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {recommendations.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portal-card-interactive flex h-full flex-col justify-between gap-2 rounded-md border border-border-strong bg-bg p-3.5"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 font-display text-[11px] text-lime">
                        <BookOpen size={11} aria-hidden />
                        {item.matchLabel}
                      </span>
                      <p className="mt-1 font-semibold text-text-strong">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-text-muted">{item.description}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-text-muted">
                      <span>Open resource</span>
                      <ArrowUpRight size={13} aria-hidden />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Last session & quick feedback */}
          {lastCheckIn && (
            <Panel title="From your last session" action={<TextLink href={`/builder/sessions/${lastCheckIn.event.slug}`}>Session page</TextLink>}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-text-strong">{lastCheckIn.event.title}</p>
                  <p className="type-label mt-1 text-text-muted">{formatDate(lastCheckIn.event.startsAt)}</p>
                </div>
                {!lastFeedback && (
                  <Link
                    href={`/builder/sessions/${lastCheckIn.event.slug}#feedback`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 text-xs font-medium text-lime hover:bg-lime/15"
                  >
                    <MessageSquare size={13} aria-hidden />
                    <span>Rate session</span>
                  </Link>
                )}
              </div>
              {lastCheckIn.event.resources.length > 0 ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {lastCheckIn.event.resources.map((resource) => (
                    <li key={resource.id}>
                      <a href={resource.url} className="inline-flex min-h-10 items-center gap-3 text-sm font-medium underline-offset-4 hover:underline">
                        <Badge>{resource.kind.toLowerCase()}</Badge>
                        {resource.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-text-muted">No materials have been added for this session yet.</p>
              )}
            </Panel>
          )}

          {/* Participation record */}
          <Panel title="Your record" action={<TextLink href="/builder/progress">Progress and rules</TextLink>}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-sm border border-border bg-bg p-3.5">
                <Stat value={record.counts.sessions} label="Sessions" />
              </div>
              <div className="rounded-sm border border-border bg-bg p-3.5">
                <Stat value={record.counts.approvedSubmissions} label="Challenges" />
              </div>
              <div className="rounded-sm border border-border bg-bg p-3.5">
                <Stat value={record.counts.approvedProjects} label="Projects" />
              </div>
              <div className="rounded-sm border border-border bg-bg p-3.5">
                <Stat value={record.counts.achievements} label="Achievements" />
              </div>
            </div>
            {record.sessions.length > 0 && (
              <div className="mt-5 border-t border-border pt-5">
                <ParticipationGrid sessions={record.sessions} attended={record.attended} />
              </div>
            )}
          </Panel>
        </div>

        {/* Right rail: Interactive Builder Pass, Announcements, Activity, Referral */}
        <div className="flex min-w-0 flex-col gap-6">
          <BuilderPass
            displayName={profile.displayName}
            handle={profile.handle}
            programme={profile.programme}
            levelOfStudy={profile.level}
            bannerKey={profile.bannerKey}
            accentKey={profile.accentKey}
            frameKey={profile.frameKey}
            titleLabel={titleLabel}
            level={record.level.level}
            xp={record.xp}
            sessionsCount={record.counts.sessions}
            projectsCount={record.counts.approvedProjects}
            qrDataUrl={qrDataUrl}
            shareUrl={shareUrl}
            openToCollaborate={profile.openToCollaborate}
            collabFocus={profile.collabFocus}
            showActions
            compact
          />

          <Panel title="Announcements">
            {announcements.length === 0 ? (
              <p className="text-sm text-text-muted">No announcements right now.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {announcements.map((a) => (
                  <li key={a.id} className="border-b border-border pb-3 last:border-b-0 last:pb-0">
                    {a.publishedAt && <p className="type-label text-text-muted">{formatDate(a.publishedAt)}</p>}
                    <p className="mt-1 font-semibold text-text-strong">{a.title}</p>
                    <p className="mt-1 text-sm text-text-muted">{a.body}</p>
                    {a.href && (
                      <a href={a.href} className="mt-1 inline-flex min-h-9 items-center text-sm font-medium text-lime underline underline-offset-4">
                        Read more
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Recent activity" action={<TextLink href="/builder/progress#history">Full log</TextLink>}>
            {recent.length === 0 ? (
              <p className="text-sm text-text-muted">XP and credit awards will show up here after your first session check-in.</p>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text-strong">{entry.note ?? REASON_LABELS[entry.reason]}</p>
                      <p className="type-label text-[11px] text-text-muted">
                        {REASON_LABELS[entry.reason]}, {formatDate(entry.createdAt)}
                      </p>
                    </div>
                    <p className="shrink-0 text-right font-display text-xs">
                      {entry.xp !== 0 && <span className="block text-lime">{entry.xp > 0 ? '+' : ''}{entry.xp} XP</span>}
                      {entry.credits !== 0 && <span className="block text-text-muted">{entry.credits > 0 ? '+' : ''}{entry.credits} cr</span>}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Invite a classmate">
            <p className="text-sm text-text-muted">Share your referral code. Credit is awarded once a friend attends their first session.</p>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-sm border border-border-strong bg-bg px-4 py-2">
              <span className="font-display text-lg tracking-wider text-text-strong">{profile.referralCode}</span>
              <CopyButton value={profile.referralCode} label="Copy code" />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
