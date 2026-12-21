import { ArrowRight, Clock, PlayCircle, RotateCcw, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PageHead, Pill, SectionHead } from '@/components/builder/ui';
import { formatDuration } from '@/lib/exams/engine';
import { getMemberExamHub } from '@/lib/exams/access';
import { formatDate } from '@/lib/format';
import { requireMember } from '@/lib/member';
import { startExamAttempt } from './actions';

export const metadata: Metadata = { title: 'Practice exams' };

const EXAM_ERRORS: Record<string, string> = {
  invalid: 'Could not start exam. Please try again.',
  no_access: 'You do not have access to this exam.',
  unavailable: 'This exam set is not available right now.',
  practice_disabled: 'Practice mode is disabled for this exam set.',
  no_questions: 'This exam set has no active questions yet.',
  invalid_domain: 'Selected domain does not belong to this certification track.',
  empty_domain: 'No active questions are available for the selected domain.',
  failed: 'Could not start exam. Please try again.',
};

export default async function BuilderExamsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await requireMember();
  const { error } = await searchParams;
  const errorMessage = error ? (Object.hasOwn(EXAM_ERRORS, error) ? EXAM_ERRORS[error] : EXAM_ERRORS.failed) : null;
  const grants = await getMemberExamHub(user.id);

  // Completely gated: members without active track access are redirected back to portal home.
  if (grants.length === 0) {
    redirect('/builder');
  }

  return (
    <div>
      <PageHead
        title="Practice exams"
        sub="Timed AWS certification simulations and Practice Mode sets assigned to your account. Every retake reshuffles questions and answer choices."
      />

      {errorMessage && (
        <p role="alert" className="mb-6 border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </p>
      )}

      <div className="space-y-12">
        {grants.map(({ track, expiresAt }) => (
          <section key={track.id} className="space-y-6">
            <SectionHead
              title={`${track.code}: ${track.title}`}
              meta={expiresAt ? `Access until ${formatDate(expiresAt)}` : `${track.sets.length} set(s)`}
            />

            {track.sets.length === 0 ? (
              <p className="border border-dashed border-border-strong bg-card p-6 text-sm text-text-muted">
                No published practice sets are ready for {track.code} yet. Check back soon.
              </p>
            ) : (
              <div className="space-y-6">
                {track.sets.map((set) => {
                  const activeCount = set.questions.length;
                  const drawnCount = Math.min(activeCount, set.questionCount);
                  const inProgress = set.attempts.find((a) => a.status === 'IN_PROGRESS');
                  const completed = set.attempts.filter((a) => a.status !== 'IN_PROGRESS');
                  const bestExam = completed
                    .filter((a) => a.mode === 'EXAM' && a.scorePct !== null)
                    .reduce<number | null>((best, a) => (best === null ? a.scorePct : Math.max(best, a.scorePct ?? 0)), null);

                  return (
                    <article key={set.id} className="border border-border-strong bg-card p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-semibold text-text-strong">{set.title}</h3>
                            {bestExam !== null && (
                              <Pill tone={bestExam >= set.passingScorePct ? 'ok' : 'warn'}>
                                Best exam {bestExam}%
                              </Pill>
                            )}
                          </div>
                          {set.description && <p className="mt-1.5 text-sm text-text-muted">{set.description}</p>}
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 font-display text-xs text-text-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock size={13} /> {set.durationMinutes} min
                            </span>
                            <span>{drawnCount} questions per attempt</span>
                            <span>Pass: {set.passingScorePct}%</span>
                            <span className="inline-flex items-center gap-1.5">
                              <ShieldCheck size={13} /> Watermarked and copy-protected
                            </span>
                          </div>
                        </div>
                      </div>

                      {inProgress && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-lime/40 bg-lime/10 px-4 py-3">
                          <div className="text-sm text-text-strong">
                            <strong className="font-semibold">In progress:</strong> {inProgress.mode === 'EXAM' ? 'Exam mode' : 'Practice mode'} ({inProgress.answeredCount} / {inProgress.totalQuestions} answered)
                          </div>
                          <Link
                            href={`/builder/exams/attempts/${inProgress.id}`}
                            className="inline-flex min-h-9 items-center gap-1.5 bg-sbg-green px-4 text-xs font-semibold text-black"
                          >
                            Resume <ArrowRight size={14} />
                          </Link>
                        </div>
                      )}

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col justify-between border border-border-strong bg-bg p-4">
                          <div>
                            <p className="font-display text-xs font-semibold uppercase tracking-wider text-lime">Exam mode</p>
                            <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                              Timed {set.durationMinutes}-minute simulation with full solutions revealed after submission. Tab switches, focus loss, and copy attempts are logged
                              {set.maxIntegrityStrikes ? ` (auto-submits at ${set.maxIntegrityStrikes} strikes).` : '.'}
                            </p>
                          </div>
                          <form action={startExamAttempt} className="mt-4">
                            <input type="hidden" name="examSetId" value={set.id} />
                            <input type="hidden" name="mode" value="EXAM" />
                            <button
                              type="submit"
                              disabled={activeCount === 0}
                              className="inline-flex min-h-10 w-full items-center justify-center gap-2 bg-primary px-4 text-xs font-semibold text-on-primary disabled:opacity-40"
                            >
                              <PlayCircle size={15} />
                              {completed.some((a) => a.mode === 'EXAM') ? 'Retake exam (reshuffled)' : 'Start exam mode'}
                            </button>
                          </form>
                        </div>

                        {set.allowPracticeMode && (
                          <div className="flex flex-col justify-between border border-border-strong bg-bg p-4">
                            <div>
                              <p className="font-display text-xs font-semibold uppercase tracking-wider text-text-strong">Practice mode</p>
                              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                                Untimed study mode. Check each answer immediately with explanations, or focus on one specific domain.
                              </p>
                            </div>
                            <form action={startExamAttempt} className="mt-4 space-y-2.5">
                              <input type="hidden" name="examSetId" value={set.id} />
                              <input type="hidden" name="mode" value="PRACTICE" />
                              <select
                                name="domainFilterId"
                                aria-label="Domain focus"
                                className="min-h-9 w-full border border-input-border bg-input px-2.5 text-xs text-text-strong"
                              >
                                <option value="">All domains ({drawnCount} questions)</option>
                                {track.domains.map((d) => {
                                  const dCount = set.questions.filter((q) => q.domainId === d.id).length;
                                  if (dCount === 0) return null;
                                  return (
                                    <option key={d.id} value={d.id}>
                                      {d.name} ({dCount} questions)
                                    </option>
                                  );
                                })}
                              </select>
                              <button
                                type="submit"
                                disabled={activeCount === 0}
                                className="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-border-strong bg-card px-4 text-xs font-semibold text-text-strong hover:bg-card-raised disabled:opacity-40"
                              >
                                <RotateCcw size={14} /> Start practice mode
                              </button>
                            </form>
                          </div>
                        )}
                      </div>

                      {completed.length > 0 && (
                        <div className="mt-5 border-t border-border pt-4">
                          <p className="mb-2.5 font-display text-xs font-semibold uppercase tracking-wider text-text-muted">
                            Recent attempts
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                              <thead>
                                <tr className="border-b border-border text-text-muted">
                                  <th className="py-2 pr-3 font-medium">Date</th>
                                  <th className="py-2 pr-3 font-medium">Mode</th>
                                  <th className="py-2 pr-3 font-medium">Score</th>
                                  <th className="py-2 pr-3 font-medium">Duration</th>
                                  <th className="py-2 font-medium text-right">Review</th>
                                </tr>
                              </thead>
                              <tbody>
                                {completed.slice(0, 6).map((a) => (
                                  <tr key={a.id} className="border-b border-border last:border-b-0">
                                    <td className="py-2.5 pr-3 text-text-muted">{formatDate(a.startedAt)}</td>
                                    <td className="py-2.5 pr-3 font-display uppercase text-text-strong">{a.mode}</td>
                                    <td className="py-2.5 pr-3 font-display">
                                      <span className={a.passed ? 'font-semibold text-lime' : 'text-warning'}>
                                        {a.scorePct}% ({a.scaledScore}/1000)
                                      </span>
                                    </td>
                                    <td className="py-2.5 pr-3 font-display text-text-muted">{formatDuration(a.durationSec)}</td>
                                    <td className="py-2.5 text-right">
                                      <Link
                                        href={`/builder/exams/attempts/${a.id}/results`}
                                        className="font-medium text-text-strong underline underline-offset-4 hover:text-lime"
                                      >
                                        View solutions
                                      </Link>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
