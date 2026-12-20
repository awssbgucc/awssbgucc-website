import { AlertTriangle, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ResultsReview, type ReviewQuestion } from '@/components/builder/exams/ResultsReview';
import { PageHead, Pill, SectionHead } from '@/components/builder/ui';
import { db } from '@/lib/db';
import { assertMemberExamSetAccess } from '@/lib/exams/access';
import { computeDomainBreakdown, formatDuration, getWeakDomains } from '@/lib/exams/engine';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { startExamAttempt } from '../../../actions';

export const metadata: Metadata = { title: 'Exam results' };

export default async function BuilderExamResultsPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { user, profile } = await requireMember();
  const { attemptId } = await params;

  const attempt = await db.examAttempt.findFirst({
    where: { id: attemptId, userId: user.id },
    include: {
      examSet: {
        include: {
          track: {
            include: { domains: { orderBy: [{ order: 'asc' }, { name: 'asc' }] } },
          },
        },
      },
      responses: true,
    },
  });
  if (!attempt) notFound();

  const access = await assertMemberExamSetAccess(user.id, attempt.examSetId);
  if (!access) redirect('/builder');

  if (attempt.status === 'IN_PROGRESS') {
    redirect(`/builder/exams/attempts/${attempt.id}`);
  }

  const [questions, previousAttempts] = await Promise.all([
    db.examQuestion.findMany({
      where: { id: { in: attempt.questionOrder } },
      include: {
        domain: { select: { id: true, name: true, weightPct: true, order: true } },
        options: { orderBy: { order: 'asc' } },
      },
    }),
    db.examAttempt.findMany({
      where: {
        userId: user.id,
        examSetId: attempt.examSetId,
        status: { not: 'IN_PROGRESS' },
      },
      orderBy: { startedAt: 'asc' },
      select: { id: true, mode: true, scorePct: true, passed: true, startedAt: true },
    }),
  ]);

  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const responseMap = new Map(attempt.responses.map((r) => [r.questionId, r]));
  const optionOrderMap = (attempt.optionOrder ?? {}) as Record<string, string[]>;

  const reviewQuestions: ReviewQuestion[] = attempt.questionOrder
    .map((qid, index) => {
      const q = questionMap.get(qid);
      if (!q) return null;
      const r = responseMap.get(qid);
      const frozenIds = optionOrderMap[qid];
      const optMap = new Map(q.options.map((o) => [o.id, o]));
      const orderedOptions = frozenIds
        ? frozenIds.map((oid) => optMap.get(oid)).filter((o): o is NonNullable<typeof o> => Boolean(o))
        : q.options;

      return {
        index,
        id: q.id,
        domainId: q.domainId,
        domainName: q.domain.name,
        prompt: q.prompt,
        type: q.type,
        selectCount: q.selectCount,
        explanation: q.explanation,
        referenceUrl: q.referenceUrl,
        options: orderedOptions.map((o) => ({
          id: o.id,
          text: o.text,
          isCorrect: o.isCorrect,
          explanation: o.explanation,
        })),
        selectedOptionIds: r?.selectedOptionIds ?? [],
        flagged: r?.flagged ?? false,
        isCorrect: Boolean(r?.isCorrect),
      };
    })
    .filter((item): item is ReviewQuestion => item !== null);

  const domainBreakdown = computeDomainBreakdown(
    reviewQuestions.map((rq) => {
      const q = questionMap.get(rq.id)!;
      return {
        domainId: q.domain.id,
        domainName: q.domain.name,
        weightPct: q.domain.weightPct,
        order: q.domain.order,
        isCorrect: rq.isCorrect,
      };
    }),
    attempt.examSet.passingScorePct,
  );
  const weakDomains = getWeakDomains(domainBreakdown);
  const passed = Boolean(attempt.passed);

  return (
    <div className="space-y-10">
      <PageHead
        crumb={{ href: '/builder/exams', label: 'Practice exams' }}
        title={attempt.examSet.title}
        sub={`${attempt.examSet.track.code} | ${attempt.mode === 'EXAM' ? 'Exam mode' : 'Practice mode'} | Completed ${attempt.submittedAt ? formatDate(attempt.submittedAt) : ''}`}
        action={
          <form action={startExamAttempt}>
            <input type="hidden" name="examSetId" value={attempt.examSetId} />
            <input type="hidden" name="mode" value={attempt.mode} />
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-2 bg-primary px-5 text-xs font-semibold text-on-primary"
            >
              <RotateCcw size={14} /> Retake (reshuffled)
            </button>
          </form>
        }
      />

      {attempt.status !== 'SUBMITTED' && (
        <div className="flex items-start gap-2.5 border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-text-strong">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" />
          <span>
            {attempt.status === 'EXPIRED'
              ? 'Time expired and your attempt was submitted automatically.'
              : 'This exam was submitted automatically after reaching the maximum focus warning limit.'}
          </span>
        </div>
      )}

      {/* Scorecard */}
      <section className={`border p-6 ${passed ? 'border-lime bg-lime/5' : 'border-warning bg-warning/5'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {passed ? (
              <CheckCircle2 size={32} className="shrink-0 text-lime" />
            ) : (
              <XCircle size={32} className="shrink-0 text-warning" />
            )}
            <div>
              <p className="font-display text-2xl font-semibold text-text-strong">
                {passed ? 'Passed' : 'Did not pass yet'}
              </p>
              <p className="text-sm text-text-muted">
                Passing threshold: {attempt.examSet.passingScorePct}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            <div>
              <p className="font-display text-[11px] uppercase text-text-muted">Score</p>
              <p className="font-display text-2xl font-semibold text-text-strong">{attempt.scorePct ?? 0}%</p>
            </div>
            <div>
              <p className="font-display text-[11px] uppercase text-text-muted">Scaled</p>
              <p className="font-display text-2xl font-semibold text-text-strong">{attempt.scaledScore ?? 100}</p>
            </div>
            <div>
              <p className="font-display text-[11px] uppercase text-text-muted">Correct</p>
              <p className="font-display text-2xl font-semibold text-text-strong">
                {attempt.correctCount ?? 0}/{attempt.totalQuestions}
              </p>
            </div>
            <div>
              <p className="font-display text-[11px] uppercase text-text-muted">Duration</p>
              <p className="font-display text-2xl font-semibold text-text-strong">{formatDuration(attempt.durationSec)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Weaknesses & Domain Breakdown */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <SectionHead title="Domain performance" meta={`Target ${attempt.examSet.passingScorePct}%`} />
          <div className="space-y-4 border border-border-strong bg-card p-5">
            {domainBreakdown.map((d) => (
              <div key={d.domainId}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-text-strong">{d.domainName}</span>
                  <span className="flex items-center gap-2 font-display text-xs">
                    <span className={d.isWeak ? 'font-semibold text-warning' : 'font-semibold text-lime'}>
                      {d.pct}% ({d.correct}/{d.total})
                    </span>
                    <Pill tone={d.isWeak ? 'warn' : 'ok'}>{d.isWeak ? 'Review' : 'Strong'}</Pill>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-bg-alt">
                  <div
                    className={`h-full ${d.isWeak ? 'bg-sbg-orange' : 'bg-sbg-green'}`}
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <SectionHead title="Focus areas" meta={weakDomains.length > 0 ? `${weakDomains.length} domain(s)` : 'On target'} />
          <div className="space-y-3 border border-border-strong bg-card p-5">
            {weakDomains.length === 0 ? (
              <p className="text-sm text-text-muted">
                You met the {attempt.examSet.passingScorePct}% target across every domain in this attempt.
              </p>
            ) : (
              <>
                <p className="text-sm text-text-muted">
                  Review these domains first before retaking the exam:
                </p>
                {weakDomains.map((d) => (
                  <div key={d.domainId} className="flex flex-wrap items-center justify-between gap-3 border border-border bg-bg p-3">
                    <div>
                      <p className="text-sm font-medium text-text-strong">{d.domainName}</p>
                      <p className="font-display text-xs text-warning">
                        {d.pct}% ({d.correct}/{d.total} correct)
                      </p>
                    </div>
                    {attempt.examSet.allowPracticeMode && (
                      <form action={startExamAttempt}>
                        <input type="hidden" name="examSetId" value={attempt.examSetId} />
                        <input type="hidden" name="mode" value="PRACTICE" />
                        <input type="hidden" name="domainFilterId" value={d.domainId} />
                        <button
                          type="submit"
                          className="min-h-8 border border-border-strong bg-card px-3 text-xs font-medium text-text-strong hover:bg-card-raised"
                        >
                          Practice domain
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </>
            )}

            {previousAttempts.length > 1 && (
              <div className="border-t border-border pt-4">
                <p className="mb-2 font-display text-xs font-semibold uppercase text-text-muted">
                  Score progression
                </p>
                <div className="flex flex-wrap gap-2">
                  {previousAttempts.map((pa, idx) => (
                    <Link
                      key={pa.id}
                      href={`/builder/exams/attempts/${pa.id}/results`}
                      className={`border px-2.5 py-1 font-display text-xs ${
                        pa.id === attempt.id
                          ? 'border-primary bg-primary text-on-primary'
                          : pa.passed
                            ? 'border-lime/40 bg-lime/10 text-lime'
                            : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
                      }`}
                    >
                      #{idx + 1}: {pa.scorePct ?? 0}%
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Solution Review */}
      <section className="space-y-4">
        <SectionHead title="Solutions and explanations" meta={`${reviewQuestions.length} questions`} />
        <ResultsReview
          attemptId={attempt.id}
          memberHandle={profile.handle}
          memberEmail={user.email}
          domains={domainBreakdown.map((d) => ({ id: d.domainId, name: d.domainName }))}
          questions={reviewQuestions}
        />
      </section>
    </div>
  );
}
