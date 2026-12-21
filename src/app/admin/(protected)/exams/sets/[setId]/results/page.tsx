import { AlertTriangle, CheckCircle2, ClipboardCheck, TrendingUp, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LINK, PageHeader, Panel, StatCard, TABLE, TableWrap, TD, TH } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { computeDomainBreakdown, formatDuration } from '@/lib/exams/engine';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = { title: 'Exam results' };

export default async function ExamSetResultsPage({ params }: { params: Promise<{ setId: string }> }) {
  const admin = await requireRole();
  const { setId } = await params;

  const examSet = await db.examSet.findUnique({
    where: { id: setId },
    include: {
      track: {
        include: {
          domains: { orderBy: [{ order: 'asc' }, { name: 'asc' }] },
          _count: { select: { accessGrants: true } },
        },
      },
      questions: {
        select: { id: true, prompt: true, domainId: true },
      },
    },
  });
  if (!examSet) notFound();

  const attempts = await db.examAttempt.findMany({
    where: { examSetId: setId },
    orderBy: { startedAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          profile: { select: { handle: true, displayName: true } },
        },
      },
      responses: {
        select: { questionId: true, isCorrect: true },
      },
    },
  });

  const gradedExams = attempts.filter((a) => a.mode === 'EXAM' && a.status !== 'IN_PROGRESS');
  const uniqueMembersAttempted = new Set(attempts.map((a) => a.userId)).size;
  const passCount = gradedExams.filter((a) => a.passed).length;
  const passRate = gradedExams.length > 0 ? Math.round((passCount / gradedExams.length) * 100) : 0;
  const avgScore =
    gradedExams.length > 0
      ? Math.round(gradedExams.reduce((sum, a) => sum + (a.scorePct ?? 0), 0) / gradedExams.length)
      : 0;
  const flaggedCount = gradedExams.filter((a) => a.integrityFlagsCount > 0).length;

  const domainMap = new Map(examSet.track.domains.map((d) => [d.id, d]));
  const questionMap = new Map(examSet.questions.map((q) => [q.id, q]));

  // Cohort domain accuracy across graded Exam Mode attempts.
  const domainItems = [];
  const questionStats = new Map<string, { total: number; wrong: number }>();

  for (const a of gradedExams) {
    for (const r of a.responses) {
      if (r.isCorrect === null) continue;
      const q = questionMap.get(r.questionId);
      if (!q) continue;
      const d = domainMap.get(q.domainId);
      if (d) {
        domainItems.push({
          domainId: d.id,
          domainName: d.name,
          weightPct: d.weightPct,
          order: d.order,
          isCorrect: r.isCorrect,
        });
      }
      const stat = questionStats.get(r.questionId) ?? { total: 0, wrong: 0 };
      stat.total += 1;
      if (!r.isCorrect) stat.wrong += 1;
      questionStats.set(r.questionId, stat);
    }
  }

  const cohortDomains = computeDomainBreakdown(domainItems, examSet.passingScorePct).sort((a, b) => a.pct - b.pct);
  const hardestQuestions = Array.from(questionStats.entries())
    .map(([questionId, s]) => ({
      questionId,
      prompt: questionMap.get(questionId)?.prompt ?? 'Question removed',
      domainName: domainMap.get(questionMap.get(questionId)?.domainId ?? '')?.name ?? '',
      total: s.total,
      wrong: s.wrong,
      missPct: s.total > 0 ? Math.round((s.wrong / s.total) * 100) : 0,
    }))
    .filter((q) => q.total > 0)
    .sort((a, b) => b.missPct - a.missPct || b.wrong - a.wrong)
    .slice(0, 5);

  // Per-member summary
  const byMember = new Map<
    string,
    {
      userId: string;
      name: string;
      email: string;
      handle: string | null;
      totalAttempts: number;
      examAttempts: number;
      bestExamScore: number | null;
      latestExamScore: number | null;
      passedAny: boolean;
      totalFlags: number;
      latestAttemptId: string;
      latestAt: Date;
    }
  >();

  for (const a of attempts) {
    const existing = byMember.get(a.userId);
    const name = a.user.profile?.displayName ?? a.user.name;
    const isGradedExam = a.mode === 'EXAM' && a.status !== 'IN_PROGRESS' && a.scorePct !== null;
    if (!existing) {
      byMember.set(a.userId, {
        userId: a.userId,
        name,
        email: a.user.email,
        handle: a.user.profile?.handle ?? null,
        totalAttempts: 1,
        examAttempts: isGradedExam ? 1 : 0,
        bestExamScore: isGradedExam ? a.scorePct : null,
        latestExamScore: isGradedExam ? a.scorePct : null,
        passedAny: Boolean(isGradedExam && a.passed),
        totalFlags: a.integrityFlagsCount,
        latestAttemptId: a.id,
        latestAt: a.startedAt,
      });
    } else {
      existing.totalAttempts += 1;
      existing.totalFlags += a.integrityFlagsCount;
      if (isGradedExam && a.scorePct !== null) {
        existing.examAttempts += 1;
        existing.bestExamScore = existing.bestExamScore === null ? a.scorePct : Math.max(existing.bestExamScore, a.scorePct);
        if (existing.latestExamScore === null) existing.latestExamScore = a.scorePct;
        if (a.passed) existing.passedAny = true;
      }
    }
  }

  const memberRows = Array.from(byMember.values()).sort((a, b) => (b.bestExamScore ?? -1) - (a.bestExamScore ?? -1));

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader
        title={`${examSet.title}: results`}
        description={`${examSet.track.code} | ${examSet.passingScorePct}% pass threshold | ${examSet.track._count.accessGrants} member(s) granted track access`}
        secondaryAction={
          admin.role === 'ADMIN'
            ? { href: `/api/admin/exams/${examSet.id}/export`, label: 'Export CSV', external: true }
            : undefined
        }
        action={{ href: `/admin/exams/sets/${examSet.id}/questions`, label: 'Manage questions' }}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Members started" value={uniqueMembersAttempted} hint={`${attempts.length} total attempt(s)`} icon={<Users size={18} />} tone="blue" />
        <StatCard label="Average exam score" value={gradedExams.length > 0 ? `${avgScore}%` : 'N/A'} hint={`${gradedExams.length} graded exam(s)`} icon={<TrendingUp size={18} />} tone="purple" />
        <StatCard label="Exam pass rate" value={gradedExams.length > 0 ? `${passRate}%` : 'N/A'} hint={`${passCount} passed`} icon={<CheckCircle2 size={18} />} tone="lime" />
        <StatCard label="Flagged exams" value={flaggedCount} hint="With integrity events" icon={<AlertTriangle size={18} />} tone="neutral" />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Cohort domain performance" description="Graded Exam Mode attempts, weakest domains first.">
          {cohortDomains.length === 0 ? (
            <p className="text-sm text-text-muted">No graded Exam Mode attempts yet.</p>
          ) : (
            <div className="space-y-4">
              {cohortDomains.map((d) => (
                <div key={d.domainId}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-text-strong">{d.domainName}</span>
                    <span className={`font-display text-xs font-semibold ${d.isWeak ? 'text-warning' : 'text-lime'}`}>
                      {d.pct}% ({d.correct}/{d.total})
                    </span>
                  </div>
                  <div className="h-2 w-full bg-bg-alt">
                    <div
                      className={`h-full ${d.isWeak ? 'bg-sbg-orange' : 'bg-sbg-green'}`}
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Most missed questions" description="Top 5 questions missed across graded Exam Mode attempts.">
          {hardestQuestions.length === 0 ? (
            <p className="text-sm text-text-muted">No graded Exam Mode responses yet.</p>
          ) : (
            <ul className="space-y-3">
              {hardestQuestions.map((q) => (
                <li key={q.questionId} className="border border-border bg-bg p-3 text-sm">
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-display text-text-muted">{q.domainName}</span>
                    <span className="font-display font-semibold text-warning">
                      {q.missPct}% missed ({q.wrong}/{q.total})
                    </span>
                  </div>
                  <p className="line-clamp-2 text-text-strong">{q.prompt}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Per-member summary" className="mb-8" bodyClassName="p-0">
        {memberRows.length === 0 ? (
          <p className="p-5 text-sm text-text-muted">No member has started this exam set yet.</p>
        ) : (
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Member</th>
                  <th className={TH}>Attempts</th>
                  <th className={TH}>Best exam</th>
                  <th className={TH}>Latest exam</th>
                  <th className={TH}>Integrity flags</th>
                  <th className={TH}>Last active</th>
                </tr>
              </thead>
              <tbody>
                {memberRows.map((row) => (
                  <tr key={row.userId}>
                    <td className={TD}>
                      <Link href={`/admin/members/${row.userId}`} className={LINK}>
                        {row.name}
                      </Link>
                      <span className="block text-xs text-text-muted">
                        {row.handle ? `@${row.handle} | ` : ''}
                        {row.email}
                      </span>
                    </td>
                    <td className={`${TD} font-display text-xs`}>
                      {row.totalAttempts} ({row.examAttempts} exam)
                    </td>
                    <td className={`${TD} font-display text-xs`}>
                      {row.bestExamScore !== null ? (
                        <span className={row.passedAny ? 'font-semibold text-lime' : 'text-warning'}>
                          {row.bestExamScore}% ({row.passedAny ? 'Pass' : 'Fail'})
                        </span>
                      ) : (
                        'Practice only'
                      )}
                    </td>
                    <td className={`${TD} font-display text-xs`}>
                      {row.latestExamScore !== null ? `${row.latestExamScore}%` : 'N/A'}
                    </td>
                    <td className={`${TD} font-display text-xs`}>
                      {row.totalFlags > 0 ? <span className="text-warning">{row.totalFlags}</span> : '0'}
                    </td>
                    <td className={`${TD} text-xs text-text-muted`}>
                      <Link href={`/admin/exams/attempts/${row.latestAttemptId}`} className={LINK}>
                        {formatDate(row.latestAt)}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Panel>

      <Panel title={`All attempts (${attempts.length})`} bodyClassName="p-0">
        {attempts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center text-sm text-text-muted">
            <ClipboardCheck size={20} />
            <p>No attempts recorded yet.</p>
          </div>
        ) : (
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Member</th>
                  <th className={TH}>Mode</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Score</th>
                  <th className={TH}>Duration</th>
                  <th className={TH}>Flags</th>
                  <th className={TH}>Audit</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className={TD}>{a.user.profile?.displayName ?? a.user.name}</td>
                    <td className={`${TD} font-display text-xs uppercase`}>{a.mode}</td>
                    <td className={`${TD} font-display text-xs uppercase`}>{a.status.replace('_', ' ')}</td>
                    <td className={`${TD} font-display text-xs`}>
                      {a.scorePct !== null ? (
                        <span className={a.passed ? 'text-lime' : 'text-warning'}>
                          {a.scorePct}% ({a.scaledScore}/1000)
                        </span>
                      ) : (
                        'In progress'
                      )}
                    </td>
                    <td className={`${TD} font-display text-xs`}>{formatDuration(a.durationSec)}</td>
                    <td className={`${TD} font-display text-xs`}>
                      {a.integrityFlagsCount > 0 ? (
                        <span className="text-warning">
                          {a.integrityFlagsCount} ({a.majorStrikesCount} major)
                        </span>
                      ) : (
                        '0'
                      )}
                    </td>
                    <td className={TD}>
                      <Link href={`/admin/exams/attempts/${a.id}`} className={`${LINK} text-xs`}>
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Panel>
    </>
  );
}
