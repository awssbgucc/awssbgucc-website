'use client';

import { CheckCircle2, ExternalLink, Flag, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExamSecurityShield } from './ExamSecurityShield';
import { ExamWatermark } from './ExamWatermark';

export type ReviewOption = {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
};

export type ReviewQuestion = {
  index: number;
  id: string;
  domainId: string;
  domainName: string;
  prompt: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE';
  selectCount: number;
  explanation: string;
  referenceUrl: string | null;
  options: ReviewOption[];
  selectedOptionIds: string[];
  flagged: boolean;
  isCorrect: boolean;
};

export function ResultsReview({
  attemptId,
  memberHandle,
  memberEmail,
  domains,
  questions,
}: {
  attemptId: string;
  memberHandle: string;
  memberEmail: string;
  domains: { id: string; name: string }[];
  questions: ReviewQuestion[];
}) {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct' | 'flagged'>('wrong');
  const [domainFilter, setDomainFilter] = useState('');

  const wrongCount = useMemo(() => questions.filter((q) => !q.isCorrect).length, [questions]);
  const correctCount = useMemo(() => questions.filter((q) => q.isCorrect).length, [questions]);
  const flaggedCount = useMemo(() => questions.filter((q) => q.flagged).length, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (domainFilter && q.domainId !== domainFilter) return false;
      if (filter === 'wrong') return !q.isCorrect;
      if (filter === 'correct') return q.isCorrect;
      if (filter === 'flagged') return q.flagged;
      return true;
    });
  }, [questions, filter, domainFilter]);

  return (
    <div className="exam-shield exam-no-print relative">
      <ExamWatermark handle={memberHandle} email={memberEmail} attemptId={attemptId} />
      <ExamSecurityShield
        attemptId={attemptId}
        mode="PRACTICE"
        currentIndex={0}
        maxIntegrityStrikes={null}
        initialMajorStrikes={0}
        trackFocus={false}
      />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all' as const, label: `All (${questions.length})` },
              { key: 'wrong' as const, label: `Incorrect (${wrongCount})` },
              { key: 'correct' as const, label: `Correct (${correctCount})` },
              { key: 'flagged' as const, label: `Flagged (${flaggedCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`min-h-9 border px-3 font-display text-xs font-semibold uppercase ${
                  filter === tab.key
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter review by domain"
            className="min-h-9 border border-input-border bg-input px-3 text-xs text-text-strong"
          >
            <option value="">All domains</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="border border-dashed border-border-strong bg-card p-6 text-center text-sm text-text-muted">
            No questions match this filter.
          </p>
        ) : (
          <div className="space-y-4">
            {filtered.map((q) => {
              const selectedSet = new Set(q.selectedOptionIds);
              return (
                <article
                  key={q.id}
                  className={`border bg-card p-5 ${q.isCorrect ? 'border-lime/40' : 'border-danger/40'}`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2 font-display text-[11px] uppercase">
                    <span className="border border-border-strong bg-bg-alt px-2 py-0.5 text-text-strong">
                      Q{q.index + 1}
                    </span>
                    <span className="border border-border bg-bg-alt px-2 py-0.5 text-text-muted">
                      {q.domainName}
                    </span>
                    {q.isCorrect ? (
                      <span className="inline-flex items-center gap-1 border border-lime/40 bg-lime/10 px-2 py-0.5 text-lime">
                        <CheckCircle2 size={12} /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border border-danger/40 bg-danger/10 px-2 py-0.5 text-danger">
                        <XCircle size={12} /> {q.selectedOptionIds.length === 0 ? 'Unanswered' : 'Incorrect'}
                      </span>
                    )}
                    {q.flagged && (
                      <span className="inline-flex items-center gap-1 bg-sbg-orange px-2 py-0.5 text-black">
                        <Flag size={11} /> Flagged
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-text-strong whitespace-pre-wrap">
                    {q.prompt}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {q.options.map((opt, idx) => {
                      const chosen = selectedSet.has(opt.id);
                      let cls = 'border-border bg-bg';
                      if (opt.isCorrect) cls = 'border-lime/60 bg-lime/10';
                      else if (chosen) cls = 'border-danger/60 bg-danger/10';
                      return (
                        <li key={opt.id} className={`border px-3 py-2 text-xs ${cls}`}>
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-text-strong">
                              <strong className="mr-2 font-display">{String.fromCharCode(65 + idx)}.</strong>
                              {opt.text}
                            </span>
                            <span className="shrink-0 font-display text-[10px] font-semibold uppercase">
                              {opt.isCorrect && chosen
                                ? 'Your pick (correct)'
                                : opt.isCorrect
                                  ? 'Correct answer'
                                  : chosen
                                    ? 'Your pick'
                                    : ''}
                            </span>
                          </div>
                          {opt.explanation && (
                            <p className="mt-1 text-text-muted">{opt.explanation}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-text-muted">
                    <p className="whitespace-pre-wrap">
                      <strong className="text-text-strong">Explanation:</strong> {q.explanation}
                    </p>
                    {q.referenceUrl && (
                      <a
                        href={q.referenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 font-medium text-text-strong underline underline-offset-4 hover:text-lime"
                      >
                        Official AWS documentation <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
