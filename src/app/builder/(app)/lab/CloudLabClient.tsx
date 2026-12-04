'use client';

import { AlertTriangle, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Layers, RotateCcw, Terminal, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ARCHITECTURE_BLUEPRINTS, INCIDENT_SCENARIOS, type LabTone } from '@/lib/platform/cloud-lab';

const TONE_BORDER: Record<LabTone, string> = {
  purple: 'border-sbg-purple',
  blue: 'border-sbg-blue',
  magenta: 'border-sbg-magenta',
  mint: 'border-sbg-mint',
};

const TONE_DOT: Record<LabTone, string> = {
  purple: 'bg-sbg-purple',
  blue: 'bg-sbg-blue',
  magenta: 'bg-sbg-magenta',
  mint: 'bg-sbg-mint',
};

export function CloudLabClient() {
  const [mode, setMode] = useState<'architecture' | 'incident'>('architecture');

  // Architecture Explorer state
  const [blueprintKey, setBlueprintKey] = useState(ARCHITECTURE_BLUEPRINTS[0].key);
  const [nodeIndex, setNodeIndex] = useState(0);

  // Incident Drill state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const blueprint = ARCHITECTURE_BLUEPRINTS.find((b) => b.key === blueprintKey) ?? ARCHITECTURE_BLUEPRINTS[0];
  const activeNode = blueprint.nodes[nodeIndex] ?? blueprint.nodes[0];

  const scenario = INCIDENT_SCENARIOS[scenarioIdx] ?? INCIDENT_SCENARIOS[0];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === scenario.correctIndex;

  function selectBlueprint(key: string) {
    setBlueprintKey(key);
    setNodeIndex(0);
  }

  function pickOption(index: number) {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setAnsweredCount((c) => c + 1);
    if (index === scenario.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  }

  function nextScenario() {
    if (scenarioIdx >= INCIDENT_SCENARIOS.length - 1) {
      setCompleted(true);
      return;
    }
    setScenarioIdx((i) => i + 1);
    setSelectedOption(null);
  }

  function restartDrill() {
    setScenarioIdx(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setAnsweredCount(0);
    setCompleted(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mode switcher */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Cloud lab modes">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'architecture'}
          onClick={() => setMode('architecture')}
          className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
            mode === 'architecture'
              ? 'border-lime bg-lime/12 text-text-strong'
              : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
          }`}
        >
          <Layers size={16} aria-hidden className={mode === 'architecture' ? 'text-lime' : ''} />
          <span>Architecture explorer</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'incident'}
          onClick={() => setMode('incident')}
          className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
            mode === 'incident'
              ? 'border-lime bg-lime/12 text-text-strong'
              : 'border-border-strong bg-card text-text-muted hover:text-text-strong'
          }`}
        >
          <Terminal size={16} aria-hidden className={mode === 'incident' ? 'text-lime' : ''} />
          <span>Incident drill ({INCIDENT_SCENARIOS.length})</span>
        </button>
      </div>

      {mode === 'architecture' ? (
        <div className="flex flex-col gap-6">
          {/* Blueprint tabs */}
          <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="AWS architecture blueprints">
            {ARCHITECTURE_BLUEPRINTS.map((bp) => {
              const selected = bp.key === blueprint.key;
              return (
                <button
                  key={bp.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectBlueprint(bp.key)}
                  className={`rounded-md border p-4 text-left transition-colors ${
                    selected ? 'border-lime bg-card-raised' : 'border-border-strong bg-card hover:border-text-muted'
                  }`}
                >
                  <p className={`font-display text-xs ${selected ? 'text-lime' : 'text-text-muted'}`}>{bp.code}</p>
                  <p className="mt-1 font-semibold text-text-strong">{bp.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">{bp.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Clickable node flow */}
          <div className="rounded-md border border-border-strong bg-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="type-label text-text-muted">Click any step in the request path</p>
              <span className="font-display text-xs text-lime">
                Step {nodeIndex + 1} of {blueprint.nodes.length}
              </span>
            </div>

            <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
              {blueprint.nodes.map((node, index) => {
                const active = index === nodeIndex;
                return (
                  <div key={node.id} className="flex flex-1 flex-col gap-2 lg:flex-row lg:items-center">
                    <button
                      type="button"
                      onClick={() => setNodeIndex(index)}
                      aria-current={active ? 'step' : undefined}
                      className={`flex w-full flex-col gap-1.5 rounded-md border p-3.5 text-left transition-colors ${
                        active
                          ? `border-lime bg-lime/10 ${TONE_BORDER[node.tone]} border-t-2`
                          : 'border-border-strong bg-bg hover:border-text-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[11px] text-text-muted">0{index + 1}</span>
                        <span aria-hidden className={`size-2 rounded-full ${TONE_DOT[node.tone]}`} />
                      </div>
                      <span className="text-sm font-semibold text-text-strong">{node.service}</span>
                      <span className="text-xs text-text-muted">{node.shortLabel}</span>
                    </button>
                    {index < blueprint.nodes.length - 1 && (
                      <ArrowRight
                        size={16}
                        aria-hidden
                        className="mx-auto shrink-0 rotate-90 text-text-faint lg:mx-0 lg:rotate-0"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Node inspector */}
          <div className="rounded-md border border-border-strong bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="type-label text-lime">Step 0{nodeIndex + 1} inspector</p>
                <h2 className="mt-1 text-xl font-semibold text-text-strong">{activeNode.service}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={nodeIndex === 0}
                  onClick={() => setNodeIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong disabled:opacity-40"
                >
                  <ChevronLeft size={14} aria-hidden />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={nodeIndex === blueprint.nodes.length - 1}
                  onClick={() => setNodeIndex((i) => Math.min(blueprint.nodes.length - 1, i + 1))}
                  className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} aria-hidden />
                </button>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-sm border border-border bg-bg p-4">
                <dt className="type-label text-text-muted">What it does</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-text-strong">{activeNode.role}</dd>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <dt className="type-label text-text-muted">Why it is used here</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-text-strong">{activeNode.whyItIsHere}</dd>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <dt className="type-label text-magenta">Common mistake</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-text-muted">{activeNode.commonMistake}</dd>
              </div>
              <div className="rounded-sm border border-border bg-bg p-4">
                <dt className="type-label text-lime">Certification note</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-text-muted">{activeNode.examTip}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : completed ? (
        <div className="portal-hero-card p-6 sm:p-8">
          <p className="type-label text-lime">Drill complete</p>
          <h2 className="mt-2 font-display text-2xl font-medium text-text-strong">
            You resolved {score} of {INCIDENT_SCENARIOS.length} cloud incidents
          </h2>
          <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-text-muted">
            Practice drills like S3 OAC bucket policies, Lambda IAM execution roles, VPC Security Groups and IAM key rotation come up frequently during build sessions and AWS certification exams.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={restartDrill}
              className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary/90"
            >
              <RotateCcw size={15} aria-hidden />
              Restart drill
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Stats strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-strong bg-card px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-display">
              <span className="text-lime">
                {scenario.code} / {INCIDENT_SCENARIOS.length}
              </span>
              <span className="text-text-muted">{scenario.severity}</span>
              <span className="text-text-strong">{scenario.service}</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-display">
              <span className="text-text-muted">
                Score: <strong className="text-text-strong">{score}/{answeredCount}</strong>
              </span>
              <span className="text-text-muted">
                Streak: <strong className="text-lime">{streak}</strong>
              </span>
            </div>
          </div>

          {/* Active incident card */}
          <div className="rounded-md border border-border-strong bg-card p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} aria-hidden className="mt-1 shrink-0 text-magenta" />
              <div>
                <h2 className="text-lg font-semibold text-text-strong sm:text-xl">{scenario.title}</h2>
                <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-text-muted">{scenario.symptom}</p>
              </div>
            </div>

            <pre className="mt-4 overflow-x-auto rounded-sm border border-border-strong bg-grey-900 p-3.5 font-display text-xs text-lime">
              <code>{scenario.logLine}</code>
            </pre>

            <fieldset className="mt-5">
              <legend className="type-label mb-3 text-text-muted">Pick the best remediation step</legend>
              <div className="grid gap-2.5">
                {scenario.options.map((opt, index) => {
                  const chosen = selectedOption === index;
                  const rightOption = index === scenario.correctIndex;
                  let stateClasses = 'border-border-strong bg-bg hover:border-text-muted';
                  if (hasAnswered) {
                    if (rightOption) {
                      stateClasses = 'border-lime bg-lime/10';
                    } else if (chosen) {
                      stateClasses = 'border-danger bg-danger/10';
                    } else {
                      stateClasses = 'border-border bg-bg opacity-65';
                    }
                  }
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => pickOption(index)}
                      className={`flex items-start gap-3 rounded-sm border p-3.5 text-left text-sm transition-colors ${stateClasses}`}
                    >
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border border-border-strong font-display text-xs text-text-muted">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1 text-text-strong">{opt.label}</span>
                      {hasAnswered && rightOption && <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-lime" />}
                      {hasAnswered && chosen && !rightOption && <XCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-danger" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {hasAnswered && (
              <div
                role="status"
                className={`mt-5 rounded-sm border p-4 ${isCorrect ? 'border-lime/40 bg-lime/8' : 'border-danger/40 bg-danger/8'}`}
              >
                <p className={`font-display text-xs uppercase ${isCorrect ? 'text-lime' : 'text-danger'}`}>
                  {isCorrect ? 'Resolved cleanly' : 'Not quite right'}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-text-strong">
                  {scenario.options[scenario.correctIndex].explanation}
                </p>
                {!isCorrect && selectedOption !== null && (
                  <p className="mt-1.5 text-xs text-text-muted">
                    Why option {String.fromCharCode(65 + selectedOption)} misses: {scenario.options[selectedOption].explanation}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={nextScenario}
                    className="inline-flex min-h-9 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary/90"
                  >
                    <span>{scenarioIdx >= INCIDENT_SCENARIOS.length - 1 ? 'See summary' : 'Next incident'}</span>
                    <ArrowRight size={15} aria-hidden />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
