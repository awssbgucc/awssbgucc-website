import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LINK, PageHeader, Panel, TABLE, TableWrap, TD, TH } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { computeDomainBreakdown, formatDuration, INTEGRITY_EVENT_LABELS, isMajorIntegrityEvent } from '@/lib/exams/engine';
import { formatDate, formatTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Exam attempt audit' };

export default async function AdminExamAttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  await requireRole();
  const { attemptId } = await params;

  const attempt = await db.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      examSet: { include: { track: true } },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          profile: { select: { handle: true, displayName: true } },
        },
      },
      responses: true,
      integrityEvents: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!attempt) notFound();

  const questions = await db.examQuestion.findMany({
    where: { id: { in: attempt.questionOrder } },
    include: {
      domain: true,
      options: { orderBy: { order: 'asc' } },
    },
  });
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const responseMap = new Map(attempt.responses.map((r) => [r.questionId, r]));

  const domainBreakdown = computeDomainBreakdown(
    attempt.questionOrder
      .map((qid) => {
        const q = questionMap.get(qid);
        const r = responseMap.get(qid);
        if (!q || r?.isCorrect === null || r?.isCorrect === undefined) return null;
        return {
          domainId: q.domainId,
          domainName: q.domain.name,
          weightPct: q.domain.weightPct,
          order: q.domain.order,
          isCorrect: r.isCorrect,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null),
    attempt.examSet.passingScorePct,
  );

  const memberName = attempt.user.profile?.displayName ?? attempt.user.name;

  return (
    <>
      <Link href={`/admin/exams/sets/${attempt.examSetId}/results`} className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        Back to {attempt.examSet.title} results
      </Link>
      <PageHeader
        title={`Attempt: ${memberName}`}
        description={`${attempt.examSet.track.code} / ${attempt.examSet.title} | ${attempt.mode} mode | ${attempt.status.replace('_', ' ')}`}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          ['Score', attempt.scorePct !== null ? `${attempt.scorePct}%` : 'In progress'],
          ['Scaled', attempt.scaledScore !== null ? `${attempt.scaledScore} / 1000` : 'N/A'],
          ['Correct', attempt.correctCount !== null ? `${attempt.correctCount} / ${attempt.totalQuestions}` : `${attempt.answeredCount} answered`],
          ['Duration', formatDuration(attempt.durationSec)],
          ['Flags', `${attempt.integrityFlagsCount} (${attempt.majorStrikesCount} major)`],
        ].map(([label, value]) => (
          <div key={label} className="border border-border-strong bg-card p-4">
            <p className="text-xs uppercase tracking-wider text-text-muted">{label}</p>
            <p className="mt-1 font-display text-xl font-semibold text-text-strong">{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Domain breakdown">
          {domainBreakdown.length === 0 ? (
            <p className="text-sm text-text-muted">Domain breakdown appears after the attempt is graded.</p>
          ) : (
            <div className="space-y-3">
              {domainBreakdown.map((d) => (
                <div key={d.domainId}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-text-strong">{d.domainName}</span>
                    <span className={`font-display text-xs font-semibold ${d.isWeak ? 'text-warning' : 'text-lime'}`}>
                      {d.pct}% ({d.correct}/{d.total})
                    </span>
                  </div>
                  <div className="h-2 w-full bg-bg-alt">
                    <div className={`h-full ${d.isWeak ? 'bg-sbg-orange' : 'bg-sbg-green'}`} style={{ width: `${d.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={`Integrity timeline (${attempt.integrityEvents.length})`}
          description="Major strikes: tab switch, window blur, fullscreen exit."
        >
          {attempt.integrityEvents.length === 0 ? (
            <p className="text-sm text-text-muted">No integrity events recorded for this attempt.</p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {attempt.integrityEvents.map((ev) => {
                const major = isMajorIntegrityEvent(ev.type);
                return (
                  <li key={ev.id} className="flex items-start gap-2 border border-border bg-bg p-2.5">
                    <ShieldAlert size={14} className={`mt-0.5 shrink-0 ${major ? 'text-warning' : 'text-text-muted'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-text-strong">
                        {INTEGRITY_EVENT_LABELS[ev.type]}
                        {major && <span className="ml-2 font-display text-[10px] uppercase text-warning">Major</span>}
                      </p>
                      <p className="text-text-muted">
                        {formatDate(ev.createdAt)}, {formatTime(ev.createdAt)}
                        {ev.questionIndex !== null ? ` | Question ${ev.questionIndex + 1}` : ''}
                        {ev.detail ? ` | ${ev.detail}` : ''}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Question-by-question audit" bodyClassName="p-0">
        <TableWrap>
          <table className={TABLE}>
            <thead>
              <tr>
                <th className={TH}>#</th>
                <th className={TH}>Domain</th>
                <th className={TH}>Prompt</th>
                <th className={TH}>Result</th>
                <th className={TH}>Flagged</th>
                <th className={TH}>Time</th>
              </tr>
            </thead>
            <tbody>
              {attempt.questionOrder.map((qid, idx) => {
                const q = questionMap.get(qid);
                const r = responseMap.get(qid);
                return (
                  <tr key={qid}>
                    <td className={`${TD} font-display text-xs`}>{idx + 1}</td>
                    <td className={`${TD} text-xs text-text-muted`}>{q?.domain.name ?? 'Removed'}</td>
                    <td className={`${TD} max-w-md text-xs text-text-strong`}>{q?.prompt ?? 'Question removed'}</td>
                    <td className={TD}>
                      {r?.isCorrect === true ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-lime">
                          <CheckCircle2 size={14} /> Correct
                        </span>
                      ) : r?.isCorrect === false ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                          <XCircle size={14} /> {(r.selectedOptionIds.length ?? 0) === 0 ? 'Unanswered' : 'Incorrect'}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">Pending</span>
                      )}
                    </td>
                    <td className={`${TD} text-xs text-text-muted`}>{r?.flagged ? 'Yes' : 'No'}</td>
                    <td className={`${TD} font-display text-xs text-text-muted`}>{formatDuration(r?.timeSpentSec ?? 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      </Panel>
    </>
  );
}
