'use client';

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Maximize2,
  Minimize2,
  Strikethrough,
  XCircle,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatDuration } from '@/lib/exams/engine';
import { ExamSecurityShield } from './ExamSecurityShield';
import { ExamWatermark } from './ExamWatermark';

export type RunnerOption = {
  id: string;
  text: string;
};

export type RunnerCheckedResult = {
  isCorrect: boolean;
  correctOptionIds: string[];
  explanation: string;
  referenceUrl: string | null;
  optionExplanations: Record<string, string | null>;
};

export type RunnerQuestion = {
  id: string;
  domainName: string;
  prompt: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE';
  selectCount: number;
  options: RunnerOption[];
  selectedOptionIds: string[];
  struckOptionIds: string[];
  flagged: boolean;
  timeSpentSec: number;
  checkedResult: RunnerCheckedResult | null;
};

export function ExamRunner({
  attemptId,
  examTitle,
  trackCode,
  mode,
  expiresAtIso,
  maxIntegrityStrikes,
  initialMajorStrikes,
  memberHandle,
  memberEmail,
  initialQuestions,
}: {
  attemptId: string;
  examTitle: string;
  trackCode: string;
  mode: 'PRACTICE' | 'EXAM';
  expiresAtIso: string | null;
  maxIntegrityStrikes: number | null;
  initialMajorStrikes: number;
  memberHandle: string;
  memberEmail: string;
  initialQuestions: RunnerQuestion[];
}) {
  const router = useRouter();
  const [questions, setQuestions] = useState<RunnerQuestion[]>(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [navFilter, setNavFilter] = useState<'all' | 'unanswered' | 'flagged'>('all');
  const [showTimer, setShowTimer] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number | null>(() => {
    if (!expiresAtIso) return null;
    return Math.max(0, Math.floor((new Date(expiresAtIso).getTime() - Date.now()) / 1000));
  });

  const enteredAtRef = useRef<number>(Date.now());
  const questionsRef = useRef(questions);
  questionsRef.current = questions;

  const current = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => q.selectedOptionIds.length > 0).length,
    [questions],
  );
  const flaggedCount = useMemo(() => questions.filter((q) => q.flagged).length, [questions]);
  const unansweredCount = questions.length - answeredCount;

  const handleTerminated = useCallback(() => {
    router.replace(`/builder/exams/attempts/${attemptId}/results`);
  }, [router, attemptId]);

  const finishAttempt = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/builder/exams/attempts/${attemptId}/submit`, { method: 'POST' });
      if (!res.ok) {
        setActionError('Could not submit your exam. Check your connection and try again.');
        setSubmitting(false);
        return;
      }
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
      router.replace(`/builder/exams/attempts/${attemptId}/results`);
    } catch {
      setActionError('Network error while submitting. Please try again.');
      setSubmitting(false);
    }
  }, [attemptId, router, submitting]);

  // Countdown timer synced against server deadline.
  useEffect(() => {
    if (!expiresAtIso || mode !== 'EXAM') return;
    const deadline = new Date(expiresAtIso).getTime();
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        window.clearInterval(timer);
        void finishAttempt();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAtIso, mode, finishAttempt]);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const persistQuestion = useCallback(
    async (q: RunnerQuestion) => {
      setSaveStatus('saving');
      try {
        const res = await fetch(`/api/builder/exams/attempts/${attemptId}/answer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: q.id,
            selectedOptionIds: q.selectedOptionIds,
            struckOptionIds: q.struckOptionIds,
            flagged: q.flagged,
            timeSpentSec: q.timeSpentSec,
          }),
        });
        if (!res.ok) {
          setSaveStatus('error');
          return;
        }
        const data = (await res.json()) as { ok: boolean; expired?: boolean };
        if (data.expired) {
          router.replace(`/builder/exams/attempts/${attemptId}/results`);
          return;
        }
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    },
    [attemptId, router],
  );

  function goToQuestion(nextIndex: number) {
    if (nextIndex === currentIndex || nextIndex < 0 || nextIndex >= questions.length) return;
    const elapsedSec = Math.max(0, Math.round((Date.now() - enteredAtRef.current) / 1000));
    enteredAtRef.current = Date.now();
    if (elapsedSec > 0 && current) {
      const updated = { ...current, timeSpentSec: current.timeSpentSec + elapsedSec };
      setQuestions((prev) => prev.map((item, idx) => (idx === currentIndex ? updated : item)));
      void persistQuestion(updated);
    }
    setActionError(null);
    setCurrentIndex(nextIndex);
  }

  function updateCurrent(updater: (q: RunnerQuestion) => RunnerQuestion) {
    setActionError(null);
    setQuestions((prev) => {
      const next = prev.map((q, idx) => (idx === currentIndex ? updater(q) : q));
      const updated = next[currentIndex];
      if (updated) void persistQuestion(updated);
      return next;
    });
  }

  function handleSelectOption(optionId: string) {
    if (!current) return;
    if (current.type === 'SINGLE_CHOICE') {
      updateCurrent((q) => ({
        ...q,
        selectedOptionIds: [optionId],
        struckOptionIds: q.struckOptionIds.filter((id) => id !== optionId),
      }));
      return;
    }

    const alreadySelected = current.selectedOptionIds.includes(optionId);
    if (!alreadySelected && current.selectedOptionIds.length >= current.selectCount) {
      setActionError(`This question asks you to select ${current.selectCount} answers. Deselect one first.`);
      return;
    }

    updateCurrent((q) => ({
      ...q,
      selectedOptionIds: alreadySelected
        ? q.selectedOptionIds.filter((id) => id !== optionId)
        : [...q.selectedOptionIds, optionId],
      struckOptionIds: q.struckOptionIds.filter((id) => id !== optionId),
    }));
  }

  function handleToggleStrike(optionId: string) {
    if (!current) return;
    updateCurrent((q) => {
      const struck = q.struckOptionIds.includes(optionId);
      return {
        ...q,
        struckOptionIds: struck
          ? q.struckOptionIds.filter((id) => id !== optionId)
          : [...q.struckOptionIds, optionId],
        selectedOptionIds: struck ? q.selectedOptionIds : q.selectedOptionIds.filter((id) => id !== optionId),
      };
    });
  }

  function handleToggleFlag() {
    if (!current) return;
    updateCurrent((q) => ({ ...q, flagged: !q.flagged }));
  }

  async function handleCheckAnswer() {
    if (!current || mode !== 'PRACTICE' || current.selectedOptionIds.length === 0) return;
    setChecking(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/builder/exams/attempts/${attemptId}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: current.id,
          selectedOptionIds: current.selectedOptionIds,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { message?: string } | null;
        setActionError(err?.message ?? 'Could not check answer right now.');
        return;
      }
      const result = (await res.json()) as RunnerCheckedResult;
      setQuestions((prev) =>
        prev.map((q, idx) => (idx === currentIndex ? { ...q, checkedResult: result } : q)),
      );
    } catch {
      setActionError('Network error while checking answer.');
    } finally {
      setChecking(false);
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  const navIndices = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (navFilter === 'unanswered') return q.selectedOptionIds.length === 0;
        if (navFilter === 'flagged') return q.flagged;
        return true;
      });
  }, [questions, navFilter]);

  if (!current) {
    return <p className="text-sm text-text-muted">No questions loaded for this attempt.</p>;
  }

  const isLowTime = remainingSec !== null && remainingSec <= 300;
  const checked = current.checkedResult;

  return (
    <div className="exam-shield exam-no-print relative">
      <ExamWatermark handle={memberHandle} email={memberEmail} attemptId={attemptId} />

      <div className="relative z-10">
        {/* Top bar */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-border-strong bg-card px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-lime/40 bg-lime/10 px-2 py-0.5 font-display text-[11px] font-semibold uppercase text-lime">
                {trackCode}
              </span>
              <span className="border border-border-strong bg-bg-alt px-2 py-0.5 font-display text-[11px] font-semibold uppercase text-text-strong">
                {mode === 'EXAM' ? 'Exam mode' : 'Practice mode'}
              </span>
              <span className="font-display text-xs text-text-muted">
                {answeredCount} / {questions.length} answered
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-text-strong">{examTitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'EXAM' && remainingSec !== null && (
              <div className={`flex items-center gap-2 border px-3 py-1.5 font-display text-sm font-semibold tabular-nums ${
                isLowTime ? 'border-danger/60 bg-danger/10 text-danger' : 'border-border-strong bg-bg text-text-strong'
              }`}>
                <Clock size={15} />
                <span>{showTimer ? formatDuration(remainingSec) : 'Hidden'}</span>
                <button
                  type="button"
                  onClick={() => setShowTimer((v) => !v)}
                  aria-label={showTimer ? 'Hide timer' : 'Show timer'}
                  className="text-text-muted hover:text-text-strong"
                >
                  {showTimer ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            )}

            {mode === 'EXAM' && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex min-h-9 items-center gap-1.5 border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong hover:bg-card-raised"
              >
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                <span className="hidden sm:inline">{isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="min-h-9 bg-primary px-4 text-xs font-semibold text-on-primary"
            >
              {mode === 'EXAM' ? 'Finish exam' : 'Finish practice'}
            </button>
          </div>
        </header>

        <ExamSecurityShield
          attemptId={attemptId}
          mode={mode}
          currentIndex={currentIndex}
          maxIntegrityStrikes={maxIntegrityStrikes}
          initialMajorStrikes={initialMajorStrikes}
          trackFocus={mode === 'EXAM'}
          onTerminated={handleTerminated}
        />

        {actionError && (
          <div role="alert" className="mb-4 border border-danger/50 bg-danger/10 px-4 py-2.5 text-sm text-danger">
            {actionError}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-start">
          {/* Active question card */}
          <section className="min-w-0 border border-border-strong bg-card p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex flex-wrap items-center gap-2 font-display text-xs">
                <span className="text-text-strong font-semibold">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="border border-border bg-bg-alt px-2 py-0.5 text-[11px] text-text-muted">
                  {current.domainName}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-[11px] text-text-muted">
                  {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'error' ? 'Save failed' : 'Saved'}
                </span>
                <button
                  type="button"
                  onClick={handleToggleFlag}
                  className={`inline-flex min-h-8 items-center gap-1.5 border px-2.5 font-display text-[11px] font-semibold uppercase ${
                    current.flagged
                      ? 'border-sbg-orange bg-sbg-orange text-black'
                      : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
                  }`}
                >
                  <Flag size={13} />
                  {current.flagged ? 'Flagged' : 'Flag'}
                </button>
              </div>
            </div>

            <p className="text-base leading-relaxed font-medium text-text-strong whitespace-pre-wrap">
              {current.prompt}
            </p>
            <p className="mt-2 font-display text-xs text-text-muted">
              {current.type === 'MULTIPLE_RESPONSE'
                ? `Select ${current.selectCount} answers.`
                : 'Select 1 answer.'}
            </p>

            <div className="mt-5 space-y-2.5">
              {current.options.map((opt, idx) => {
                const selected = current.selectedOptionIds.includes(opt.id);
                const struck = current.struckOptionIds.includes(opt.id);
                const isCorrectOpt = checked ? checked.correctOptionIds.includes(opt.id) : false;

                let stateClass = 'border-border-strong bg-bg hover:bg-card-raised';
                if (checked) {
                  if (isCorrectOpt) stateClass = 'border-lime bg-lime/10';
                  else if (selected && !isCorrectOpt) stateClass = 'border-danger bg-danger/10';
                } else if (selected) {
                  stateClass = 'border-lime bg-lime/10';
                }

                return (
                  <div
                    key={opt.id}
                    className={`flex items-start gap-2 border p-3 transition-colors ${stateClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectOption(opt.id)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center border font-display text-xs font-semibold ${
                          selected
                            ? 'border-lime bg-sbg-green text-black'
                            : 'border-border-strong bg-card text-text-muted'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm leading-snug ${
                            struck ? 'text-text-faint line-through' : 'text-text-strong'
                          }`}
                        >
                          {opt.text}
                        </span>
                        {checked?.optionExplanations[opt.id] && (
                          <span className="mt-1 block text-xs text-text-muted">
                            {checked.optionExplanations[opt.id]}
                          </span>
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleStrike(opt.id)}
                      aria-label={struck ? 'Restore option' : 'Cross out option'}
                      title={struck ? 'Restore option' : 'Eliminate option'}
                      className={`flex size-8 shrink-0 items-center justify-center border ${
                        struck
                          ? 'border-border-strong bg-card-raised text-text-strong'
                          : 'border-transparent text-text-faint hover:border-border hover:text-text-strong'
                      }`}
                    >
                      <Strikethrough size={14} />
                    </button>
                  </div>
                );
              })}
            </div>

            {mode === 'PRACTICE' && (
              <div className="mt-5">
                <button
                  type="button"
                  disabled={checking || current.selectedOptionIds.length === 0}
                  onClick={handleCheckAnswer}
                  className="min-h-10 border border-border-strong bg-card-raised px-4 text-sm font-medium text-text-strong hover:border-lime disabled:opacity-40"
                >
                  {checking ? 'Checking...' : checked ? 'Re-check answer' : 'Check answer'}
                </button>
              </div>
            )}

            {checked && (
              <div
                className={`mt-5 border p-4 ${
                  checked.isCorrect ? 'border-lime/50 bg-lime/10' : 'border-danger/50 bg-danger/10'
                }`}
              >
                <p className={`flex items-center gap-2 text-sm font-semibold ${checked.isCorrect ? 'text-lime' : 'text-danger'}`}>
                  {checked.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  {checked.isCorrect ? 'Correct' : 'Incorrect'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-strong whitespace-pre-wrap">
                  {checked.explanation}
                </p>
                {checked.referenceUrl && (
                  <a
                    href={checked.referenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-strong underline underline-offset-4 hover:text-lime"
                  >
                    Official AWS documentation
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}

            {/* Prev / Next */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(currentIndex - 1)}
                className="inline-flex min-h-10 items-center gap-1.5 border border-border-strong bg-bg px-4 text-sm font-medium text-text-strong disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  className="inline-flex min-h-10 items-center gap-1.5 bg-primary px-5 text-sm font-medium text-on-primary"
                >
                  Next <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="min-h-10 bg-sbg-green px-5 text-sm font-semibold text-black"
                >
                  Review and finish
                </button>
              )}
            </div>
          </section>

          {/* Question navigator */}
          <aside className="border border-border-strong bg-card p-4 lg:sticky lg:top-6">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-text-strong">
              Navigator
            </p>
            <div className="mt-3 grid grid-cols-3 gap-1">
              {[
                { key: 'all' as const, label: `All (${questions.length})` },
                { key: 'unanswered' as const, label: `Left (${unansweredCount})` },
                { key: 'flagged' as const, label: `Flag (${flaggedCount})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setNavFilter(tab.key)}
                  className={`min-h-8 border px-1 font-display text-[10px] font-semibold uppercase ${
                    navFilter === tab.key
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-bg text-text-muted hover:text-text-strong'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {navIndices.length === 0 ? (
              <p className="mt-4 text-xs text-text-muted">No questions in this view.</p>
            ) : (
              <div className="mt-4 grid max-h-[340px] grid-cols-6 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-8 lg:grid-cols-5">
                {navIndices.map(({ q, idx }) => {
                  const answered = q.selectedOptionIds.length > 0;
                  const active = idx === currentIndex;
                  let cls = 'border-border-strong bg-bg text-text-muted hover:text-text-strong';
                  if (q.flagged) cls = 'border-sbg-orange bg-sbg-orange text-black';
                  else if (answered) cls = 'border-sbg-green bg-sbg-green text-black';
                  if (active) cls += ' ring-2 ring-focus ring-offset-1 ring-offset-card';
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToQuestion(idx)}
                      className={`flex h-9 items-center justify-center border font-display text-xs font-semibold ${cls}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-3 text-[11px] text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <i className="block size-2.5 bg-sbg-green" /> Answered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="block size-2.5 bg-sbg-orange" /> Flagged
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="block size-2.5 border border-border-strong bg-bg" /> Unanswered
              </span>
            </div>
          </aside>
        </div>
      </div>

      {/* Finish confirmation modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md border border-border-strong bg-card p-6">
            <h2 className="font-display text-lg font-semibold text-text-strong">
              {mode === 'EXAM' ? 'Submit exam?' : 'Finish practice session?'}
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              {unansweredCount > 0
                ? `You still have ${unansweredCount} unanswered question(s). Unanswered questions are marked incorrect.`
                : 'You have answered every question.'}
              {flaggedCount > 0 ? ` ${flaggedCount} question(s) are flagged for review.` : ''}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="min-h-10 border border-border-strong bg-bg px-4 text-sm font-medium text-text-strong"
              >
                Keep reviewing
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={finishAttempt}
                className="min-h-10 bg-primary px-5 text-sm font-semibold text-on-primary disabled:opacity-50"
              >
                {submitting ? 'Grading...' : 'Submit and see score'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
