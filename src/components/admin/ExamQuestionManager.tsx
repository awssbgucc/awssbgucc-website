'use client';

import { CheckCircle2, Download, FileUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteExamQuestion,
  importExamQuestions,
  saveExamQuestion,
  toggleQuestionActive,
} from '@/app/admin/(protected)/exams/actions';
import {
  parseExamQuestionsCsv,
  parseExamQuestionsJson,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_JSON_TEMPLATE,
  type ImportParseResult,
} from '@/lib/exams/import';

type DomainInfo = {
  id: string;
  name: string;
  weightPct: number;
};

type OptionInfo = {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
  order: number;
};

type QuestionInfo = {
  id: string;
  domainId: string;
  prompt: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE';
  selectCount: number;
  explanation: string;
  referenceUrl: string | null;
  active: boolean;
  order: number;
  options: OptionInfo[];
};

type DraftOption = {
  id?: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
};

function emptyOptions(): DraftOption[] {
  return [
    { text: '', isCorrect: true, explanation: '' },
    { text: '', isCorrect: false, explanation: '' },
    { text: '', isCorrect: false, explanation: '' },
    { text: '', isCorrect: false, explanation: '' },
  ];
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const INPUT =
  'w-full border border-input-border bg-input px-3 py-2 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none';

export function ExamQuestionManager({
  examSetId,
  targetCount,
  domains,
  questions,
  canDelete,
}: {
  examSetId: string;
  targetCount: number;
  domains: DomainInfo[];
  questions: QuestionInfo[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<'bank' | 'editor' | 'import'>('bank');
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  // Filters
  const [filterDomain, setFilterDomain] = useState('');
  const [filterType, setFilterType] = useState('');
  const [search, setSearch] = useState('');

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [domainId, setDomainId] = useState(domains[0]?.id ?? '');
  const [prompt, setPrompt] = useState('');
  const [qType, setQType] = useState<'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE'>('SINGLE_CHOICE');
  const [explanation, setExplanation] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [active, setActive] = useState(true);
  const [options, setOptions] = useState<DraftOption[]>(emptyOptions());

  // Import state
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importRaw, setImportRaw] = useState('');

  const domainById = useMemo(() => new Map(domains.map((d) => [d.id, d])), [domains]);
  const domainNames = useMemo(() => domains.map((d) => d.name), [domains]);

  const activeTotal = useMemo(() => questions.filter((q) => q.active).length, [questions]);

  const domainCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      if (q.active) counts.set(q.domainId, (counts.get(q.domainId) ?? 0) + 1);
    }
    return counts;
  }, [questions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (filterDomain && item.domainId !== filterDomain) return false;
      if (filterType && item.type !== filterType) return false;
      if (q) {
        const hitPrompt = item.prompt.toLowerCase().includes(q);
        const hitOption = item.options.some((o) => o.text.toLowerCase().includes(q));
        if (!hitPrompt && !hitOption) return false;
      }
      return true;
    });
  }, [questions, filterDomain, filterType, search]);

  const importPreview: ImportParseResult | null = useMemo(() => {
    if (!importRaw.trim()) return null;
    return importFormat === 'json'
      ? parseExamQuestionsJson(importRaw, domainNames)
      : parseExamQuestionsCsv(importRaw, domainNames);
  }, [importFormat, importRaw, domainNames]);

  function openNewQuestion() {
    setEditingId(null);
    setDomainId(domains[0]?.id ?? '');
    setPrompt('');
    setQType('SINGLE_CHOICE');
    setExplanation('');
    setReferenceUrl('');
    setActive(true);
    setOptions(emptyOptions());
    setFeedback(null);
    setMode('editor');
  }

  function openEditQuestion(item: QuestionInfo) {
    setEditingId(item.id);
    setDomainId(item.domainId);
    setPrompt(item.prompt);
    setQType(item.type);
    setExplanation(item.explanation);
    setReferenceUrl(item.referenceUrl ?? '');
    setActive(item.active);
    setOptions(
      item.options.map((o) => ({
        id: o.id,
        text: o.text,
        isCorrect: o.isCorrect,
        explanation: o.explanation ?? '',
      })),
    );
    setFeedback(null);
    setMode('editor');
  }

  function handleOptionCorrectChange(index: number, checked: boolean) {
    setOptions((prev) =>
      prev.map((opt, idx) => {
        if (qType === 'SINGLE_CHOICE') {
          return { ...opt, isCorrect: idx === index };
        }
        return idx === index ? { ...opt, isCorrect: checked } : opt;
      }),
    );
  }

  function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveExamQuestion(examSetId, editingId, {
        domainId,
        prompt,
        type: qType,
        explanation,
        referenceUrl,
        active,
        options,
      });
      if (!res.ok) {
        setFeedback({ tone: 'err', text: res.error });
        return;
      }
      setFeedback({ tone: 'ok', text: editingId ? 'Question updated.' : 'Question added.' });
      setMode('bank');
      router.refresh();
    });
  }

  function handleToggleActive(q: QuestionInfo) {
    setFeedback(null);
    startTransition(async () => {
      await toggleQuestionActive(examSetId, q.id, !q.active);
      router.refresh();
    });
  }

  function handleDelete(q: QuestionInfo) {
    if (!window.confirm('Delete this question and all its options?')) return;
    setFeedback(null);
    startTransition(async () => {
      await deleteExamQuestion(examSetId, q.id);
      setFeedback({ tone: 'ok', text: 'Question deleted.' });
      router.refresh();
    });
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportRaw(text);
      if (file.name.toLowerCase().endsWith('.csv')) setImportFormat('csv');
      else if (file.name.toLowerCase().endsWith('.json')) setImportFormat('json');
    };
    reader.readAsText(file);
  }

  function handleConfirmImport() {
    setFeedback(null);
    startTransition(async () => {
      const res = await importExamQuestions(examSetId, importFormat, importRaw);
      if (!res.ok) {
        setFeedback({ tone: 'err', text: res.error });
        return;
      }
      setFeedback({ tone: 'ok', text: `Imported ${res.imported} question(s).` });
      setImportRaw('');
      setMode('bank');
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Domain coverage strip */}
      <section className="border border-border-strong bg-card p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-text-strong">Domain blueprint coverage</h2>
          <p className="font-display text-xs text-text-muted">
            {activeTotal} active / {targetCount} target per attempt
          </p>
        </div>
        {domains.length === 0 ? (
          <p className="text-sm text-warning">No domains configured on this certification track yet. Add domains on the track page before adding questions.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {domains.map((d) => {
              const count = domainCounts.get(d.id) ?? 0;
              const target = Math.max(1, Math.round((targetCount * d.weightPct) / 100));
              const pct = Math.min(100, Math.round((count / target) * 100));
              return (
                <div key={d.id} className="border border-border bg-bg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-text-strong">{d.name}</p>
                    <span className="shrink-0 font-display text-[11px] text-text-muted">{d.weightPct}%</span>
                  </div>
                  <p className="mt-2 font-display text-lg font-semibold text-text-strong">
                    {count} <span className="text-xs font-normal text-text-muted">/ ~{target}</span>
                  </p>
                  <div className="mt-2 h-1.5 w-full bg-card-raised">
                    <div className={`h-full ${count >= target ? 'bg-sbg-green' : 'bg-sbg-blue'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {feedback && (
        <div
          role={feedback.tone === 'err' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 border px-4 py-3 text-sm ${
            feedback.tone === 'err'
              ? 'border-danger/50 bg-danger/10 text-danger'
              : 'border-lime/40 bg-lime/10 text-lime'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Mode tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('bank')}
            className={`min-h-9 border px-3.5 text-sm font-medium ${
              mode === 'bank' ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
            }`}
          >
            Question bank ({questions.length})
          </button>
          <button
            type="button"
            onClick={openNewQuestion}
            disabled={domains.length === 0}
            className={`inline-flex min-h-9 items-center gap-1.5 border px-3.5 text-sm font-medium disabled:opacity-50 ${
              mode === 'editor' ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
            }`}
          >
            <Plus size={15} />
            {editingId ? 'Edit question' : 'Add question'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setMode('import');
            }}
            disabled={domains.length === 0}
            className={`inline-flex min-h-9 items-center gap-1.5 border px-3.5 text-sm font-medium disabled:opacity-50 ${
              mode === 'import' ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
            }`}
          >
            <FileUp size={15} />
            Bulk import (JSON / CSV)
          </button>
        </div>
      </div>

      {/* Bank view */}
      {mode === 'bank' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prompts or options"
              aria-label="Search questions"
              className="min-h-10 min-w-[220px] flex-1 border border-input-border bg-input px-3 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none"
            />
            <select
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
              aria-label="Filter by domain"
              className="min-h-10 border border-input-border bg-input px-3 text-sm text-text-strong"
            >
              <option value="">All domains</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              aria-label="Filter by question type"
              className="min-h-10 border border-input-border bg-input px-3 text-sm text-text-strong"
            >
              <option value="">All types</option>
              <option value="SINGLE_CHOICE">Single choice</option>
              <option value="MULTIPLE_RESPONSE">Multiple response</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="border border-dashed border-border-strong bg-card p-8 text-center text-sm text-text-muted">
              No questions match your current filter. Add a question manually or use Bulk import to load a set quickly.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((q, idx) => {
                const domainName = domainById.get(q.domainId)?.name ?? 'Unknown domain';
                return (
                  <article
                    key={q.id}
                    className={`border bg-card p-4 ${q.active ? 'border-border-strong' : 'border-border opacity-70'}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 font-display text-[11px] uppercase">
                          <span className="border border-border-strong bg-bg-alt px-2 py-0.5 text-text-strong">Q{idx + 1}</span>
                          <span className="border border-border bg-bg-alt px-2 py-0.5 text-text-muted">{domainName}</span>
                          <span className="border border-border bg-bg-alt px-2 py-0.5 text-text-muted">
                            {q.type === 'MULTIPLE_RESPONSE' ? `Select ${q.selectCount}` : 'Single choice'}
                          </span>
                          {!q.active && <span className="border border-warning/40 bg-warning/10 px-2 py-0.5 text-warning">Inactive</span>}
                        </div>
                        <p className="text-sm font-medium text-text-strong whitespace-pre-wrap">{q.prompt}</p>
                        <ul className="grid gap-1 text-xs sm:grid-cols-2">
                          {q.options.map((opt) => (
                            <li
                              key={opt.id}
                              className={`flex items-start gap-1.5 border px-2 py-1 ${
                                opt.isCorrect ? 'border-lime/40 bg-lime/10 text-text-strong' : 'border-border bg-bg text-text-muted'
                              }`}
                            >
                              {opt.isCorrect && <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-lime" />}
                              <span>{opt.text}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs text-text-muted">
                          <strong className="text-text-strong">Explanation:</strong> {q.explanation}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditQuestion(q)}
                          className="inline-flex min-h-8 items-center gap-1 border border-border-strong bg-bg px-2.5 text-xs font-medium text-text-strong hover:bg-card-raised"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleActive(q)}
                          className="min-h-8 border border-border-strong bg-bg px-2.5 text-xs font-medium text-text-muted hover:text-text-strong"
                        >
                          {q.active ? 'Disable' : 'Enable'}
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(q)}
                            aria-label="Delete question"
                            className="inline-flex size-8 items-center justify-center border border-border-strong bg-bg text-danger hover:bg-danger/10"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Manual editor */}
      {mode === 'editor' && (
        <form onSubmit={handleSaveQuestion} className="max-w-4xl space-y-5 border border-border-strong bg-card p-6">
          <h2 className="text-lg font-semibold text-text-strong">{editingId ? 'Edit question' : 'Add question'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-domain" className="mb-1.5 block text-sm font-medium text-text-strong">
                Domain
              </label>
              <select id="q-domain" value={domainId} onChange={(e) => setDomainId(e.target.value)} className={`${INPUT} min-h-10`}>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.weightPct}%)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="q-type" className="mb-1.5 block text-sm font-medium text-text-strong">
                Question type
              </label>
              <select
                id="q-type"
                value={qType}
                onChange={(e) => {
                  const next = e.target.value as 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE';
                  setQType(next);
                  if (next === 'SINGLE_CHOICE') {
                    const firstCorrect = Math.max(0, options.findIndex((o) => o.isCorrect));
                    setOptions((prev) => prev.map((o, idx) => ({ ...o, isCorrect: idx === firstCorrect })));
                  }
                }}
                className={`${INPUT} min-h-10`}
              >
                <option value="SINGLE_CHOICE">Single choice (1 correct)</option>
                <option value="MULTIPLE_RESPONSE">Multiple response (2 or more correct)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="q-prompt" className="mb-1.5 block text-sm font-medium text-text-strong">
              Question prompt
            </label>
            <textarea id="q-prompt" rows={4} required value={prompt} onChange={(e) => setPrompt(e.target.value)} className={INPUT} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-text-strong">Answer options</p>
              {options.length < 6 && (
                <button
                  type="button"
                  onClick={() => setOptions((prev) => [...prev, { text: '', isCorrect: false, explanation: '' }])}
                  className="inline-flex min-h-8 items-center gap-1 border border-border-strong bg-bg px-2.5 text-xs font-medium text-text-strong"
                >
                  <Plus size={13} /> Add option
                </button>
              )}
            </div>
            {options.map((opt, idx) => (
              <div key={opt.id ?? idx} className={`space-y-2 border p-3 ${opt.isCorrect ? 'border-lime/50 bg-lime/5' : 'border-border bg-bg'}`}>
                <div className="flex items-center gap-3">
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs font-medium text-text-strong">
                    <input
                      type={qType === 'SINGLE_CHOICE' ? 'radio' : 'checkbox'}
                      name="correct-option"
                      checked={opt.isCorrect}
                      onChange={(e) => handleOptionCorrectChange(idx, e.target.checked)}
                      className="size-4 accent-primary"
                    />
                    Correct
                  </label>
                  <input
                    type="text"
                    required
                    value={opt.text}
                    onChange={(e) =>
                      setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, text: e.target.value } : o)))
                    }
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className={`${INPUT} min-h-9 flex-1`}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove option ${String.fromCharCode(65 + idx)}`}
                      className="flex size-9 shrink-0 items-center justify-center border border-border bg-card text-text-muted hover:text-danger"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={opt.explanation}
                  onChange={(e) =>
                    setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, explanation: e.target.value } : o)))
                  }
                  placeholder="Optional rationale for why this option is right or wrong"
                  className={`${INPUT} min-h-8 text-xs`}
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="q-explanation" className="mb-1.5 block text-sm font-medium text-text-strong">
              Main explanation
            </label>
            <textarea
              id="q-explanation"
              rows={3}
              required
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className={INPUT}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-ref" className="mb-1.5 block text-sm font-medium text-text-strong">
                Reference URL (optional)
              </label>
              <input
                id="q-ref"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://docs.aws.amazon.com/..."
                className={`${INPUT} min-h-10`}
              />
            </div>
            <div className="flex items-end">
              <label className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 border border-border bg-bg px-3 text-sm text-text-strong">
                <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-primary" />
                Active in exam draws
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-10 bg-primary px-5 text-sm font-medium text-on-primary disabled:opacity-50"
            >
              {isPending ? 'Saving...' : editingId ? 'Save changes' : 'Add question'}
            </button>
            <button
              type="button"
              onClick={() => setMode('bank')}
              className="min-h-10 border border-border-strong bg-bg px-4 text-sm font-medium text-text-strong"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Bulk import */}
      {mode === 'import' && (
        <div className="max-w-4xl space-y-5 border border-border-strong bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-text-strong">Bulk import questions</h2>
              <p className="mt-1 text-sm text-text-muted">
                Domain names must match one of: {domains.map((d) => d.name).join(' | ')}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadText('exam-questions-template.json', SAMPLE_JSON_TEMPLATE, 'application/json')}
                className="inline-flex min-h-9 items-center gap-1.5 border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong"
              >
                <Download size={13} /> JSON template
              </button>
              <button
                type="button"
                onClick={() => downloadText('exam-questions-template.csv', SAMPLE_CSV_TEMPLATE, 'text/csv')}
                className="inline-flex min-h-9 items-center gap-1.5 border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong"
              >
                <Download size={13} /> CSV template
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setImportFormat('json')}
              className={`min-h-9 border px-3.5 text-sm font-medium ${
                importFormat === 'json' ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-bg text-text-muted'
              }`}
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => setImportFormat('csv')}
              className={`min-h-9 border px-3.5 text-sm font-medium ${
                importFormat === 'csv' ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-bg text-text-muted'
              }`}
            >
              CSV
            </button>
            <label className="ml-auto inline-flex min-h-9 cursor-pointer items-center gap-2 border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong hover:bg-card-raised">
              <FileUp size={13} /> Load file
              <input type="file" accept=".json,.csv,text/csv,application/json" onChange={handleImportFile} className="sr-only" />
            </label>
          </div>

          <textarea
            rows={10}
            value={importRaw}
            onChange={(e) => setImportRaw(e.target.value)}
            placeholder={importFormat === 'json' ? 'Paste JSON array of questions here...' : 'Paste CSV rows including the header row here...'}
            className={`${INPUT} font-display text-xs`}
          />

          {importPreview && (
            <div className="space-y-3 border border-border bg-bg p-4">
              <p className="text-sm font-medium text-text-strong">
                Preview: <span className="text-lime">{importPreview.questions.length} valid</span>
                {importPreview.errors.length > 0 && (
                  <span className="ml-3 text-danger">{importPreview.errors.length} error(s)</span>
                )}
              </p>
              {importPreview.errors.length > 0 && (
                <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-danger">
                  {importPreview.errors.map((err, i) => (
                    <li key={i}>
                      Row {err.row}: {err.message}
                    </li>
                  ))}
                </ul>
              )}
              {importPreview.questions.length > 0 && importPreview.errors.length === 0 && (
                <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-text-muted">
                  {importPreview.questions.slice(0, 10).map((q, i) => (
                    <li key={i}>
                      <span className="font-display text-text-strong">{q.domainName}</span>: {q.prompt.slice(0, 90)}
                      {q.prompt.length > 90 ? '...' : ''} ({q.options.length} options, {q.selectCount} correct)
                    </li>
                  ))}
                  {importPreview.questions.length > 10 && <li>...and {importPreview.questions.length - 10} more</li>}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={isPending || !importPreview || importPreview.questions.length === 0 || importPreview.errors.length > 0}
              onClick={handleConfirmImport}
              className="min-h-10 bg-primary px-5 text-sm font-medium text-on-primary disabled:opacity-40"
            >
              {isPending ? 'Importing...' : `Import ${importPreview?.questions.length ?? 0} question(s)`}
            </button>
            <button
              type="button"
              onClick={() => setMode('bank')}
              className="min-h-10 border border-border-strong bg-bg px-4 text-sm font-medium text-text-strong"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
