'use client';

import { ArrowUpRight, Award, CheckCircle2, Circle, Plus, ShieldCheck } from 'lucide-react';
import { useActionState, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Progress } from '@/components/ui/Progress';
import { StatusBadge } from '@/components/ui/Badge';
import type { FormState } from '@/lib/admin/forms';
import { ROADMAP_TRACKS } from '@/lib/platform/roadmaps';
import { CERT_LEVELS, CERT_PATHWAYS } from '@/lib/validation/certification';
import { selectStudyTrack, submitMemberCertification, toggleTrackMilestone } from '../../actions/roadmap';

type TrackProgressMap = Record<string, string[]>;

type SubmittedCert = {
  id: string;
  certName: string;
  certCode: string | null;
  credlyUrl: string;
  status: string;
  createdAt: string;
};

const INPUT = 'w-full min-h-10 rounded-sm border border-input-border bg-input px-3 py-2 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none';

function SubmitCertButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-10 items-center rounded-sm bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-60"
    >
      {pending ? 'Submitting' : 'Submit certification'}
    </button>
  );
}

export function RoadmapPanel({
  initialActiveKey,
  initialProgress,
  submittedCerts,
  defaultName,
}: {
  initialActiveKey: string;
  initialProgress: TrackProgressMap;
  submittedCerts: SubmittedCert[];
  defaultName: string;
}) {
  const [activeKey, setActiveKey] = useState(initialActiveKey);
  const [progress, setProgress] = useState<TrackProgressMap>(initialProgress);
  const [showCertForm, setShowCertForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [certState, certAction] = useActionState<FormState, FormData>(submitMemberCertification, {});

  const track = ROADMAP_TRACKS.find((t) => t.key === activeKey) ?? ROADMAP_TRACKS[0];
  const completed = progress[track.key] ?? [];
  const completedSet = new Set(completed);

  function handleSelectTrack(key: string) {
    setActiveKey(key);
    startTransition(async () => {
      await selectStudyTrack(key);
    });
  }

  function handleToggleMilestone(milestoneId: string) {
    const current = new Set(progress[track.key] ?? []);
    if (current.has(milestoneId)) {
      current.delete(milestoneId);
    } else {
      current.add(milestoneId);
    }
    setProgress((prev) => ({ ...prev, [track.key]: [...current] }));

    startTransition(async () => {
      const res = await toggleTrackMilestone(track.key, milestoneId);
      if (res.ok && res.completedIds) {
        setProgress((prev) => ({ ...prev, [track.key]: res.completedIds! }));
      }
    });
  }

  return (
    <section id="roadmap" className="scroll-mt-20 rounded-md border border-border-strong border-t-2 border-t-sbg-blue bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="type-label text-lime">AWS Certification Roadmap</p>
          <h2 className="mt-1 text-xl font-semibold text-text-strong">Study tracks and Credly submission</h2>
          <p className="mt-1 max-w-[60ch] text-sm text-text-muted">
            Pick a certification track, check off study topics as you prepare, and submit your verified Credly badge once you pass an AWS exam.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCertForm((v) => !v)}
          className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-border-strong bg-bg px-3.5 text-sm font-medium text-text-strong hover:border-text-muted"
        >
          <Plus size={15} aria-hidden />
          <span>{showCertForm ? 'Hide Credly form' : 'Submit earned Credly badge'}</span>
        </button>
      </div>

      {/* Track selector tabs */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3" role="tablist" aria-label="AWS certification tracks">
        {ROADMAP_TRACKS.map((item) => {
          const count = (progress[item.key] ?? []).length;
          const selected = item.key === track.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => handleSelectTrack(item.key)}
              className={`rounded-md border p-3.5 text-left transition-colors ${
                selected ? 'border-lime bg-lime/8' : 'border-border-strong bg-bg hover:border-text-muted'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`font-display text-xs font-medium ${selected ? 'text-lime' : 'text-text-muted'}`}>{item.code}</span>
                <span className="font-display text-xs text-text-muted">
                  {count}/{item.milestones.length}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-text-strong">{item.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active track milestones */}
      <div className="mt-5 rounded-md border border-border-strong bg-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-text-strong">{track.title}</p>
            <p className="mt-0.5 text-xs text-text-muted sm:text-sm">{track.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={track.skillBuilderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong px-3 text-xs font-medium text-text-strong hover:border-text-muted"
            >
              <span>Skill Builder</span>
              <ArrowUpRight size={13} aria-hidden />
            </a>
            <a
              href={track.examUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-border-strong px-3 text-xs font-medium text-text-strong hover:border-text-muted"
            >
              <span>Exam guide</span>
              <ArrowUpRight size={13} aria-hidden />
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Progress value={completed.length / track.milestones.length} label={`${track.code} study progress`} className="flex-1" />
          <span className="font-display text-xs text-lime">
            {completed.length} / {track.milestones.length} {isPending ? 'saving' : 'done'}
          </span>
        </div>

        <ul className="mt-4 grid gap-2.5 md:grid-cols-2">
          {track.milestones.map((m) => {
            const done = completedSet.has(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => handleToggleMilestone(m.id)}
                  className={`flex h-full w-full items-start gap-3 rounded-sm border p-3 text-left transition-colors ${
                    done ? 'border-lime/40 bg-lime/8' : 'border-border bg-card hover:border-border-strong'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-lime" />
                  ) : (
                    <Circle size={18} aria-hidden className="mt-0.5 shrink-0 text-text-muted" />
                  )}
                  <span className="min-w-0">
                    <span className={`block text-sm font-medium ${done ? 'text-text-strong line-through' : 'text-text-strong'}`}>{m.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-text-muted">{m.detail}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Submit Credly form */}
      {showCertForm && (
        <form action={certAction} className="mt-5 rounded-md border border-border-strong bg-bg p-5">
          <div className="mb-4 flex items-center gap-2">
            <Award size={18} aria-hidden className="text-lime" />
            <p className="font-semibold text-text-strong">Submit your earned AWS certification ({defaultName})</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="certName" className="mb-1 block text-xs font-medium text-text-strong">
                Certification name
              </label>
              <input id="certName" name="certName" required defaultValue={track.title} className={INPUT} />
              {certState.errors?.certName && <p className="mt-1 text-xs text-danger">{certState.errors.certName}</p>}
            </div>
            <div>
              <label htmlFor="certCode" className="mb-1 block text-xs font-medium text-text-strong">
                Exam code
              </label>
              <input id="certCode" name="certCode" defaultValue={track.code} placeholder="e.g. CLF-C02" className={INPUT} />
            </div>
            <div>
              <label htmlFor="certLevel" className="mb-1 block text-xs font-medium text-text-strong">
                Level
              </label>
              <select id="certLevel" name="certLevel" defaultValue={track.level} className={INPUT}>
                {CERT_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pathway" className="mb-1 block text-xs font-medium text-text-strong">
                Preparation pathway
              </label>
              <select id="pathway" name="pathway" defaultValue="BOOTCAMP_VOUCHER" className={INPUT}>
                {CERT_PATHWAYS.map((p) => (
                  <option key={p.value || 'none'} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="credlyUrl" className="mb-1 block text-xs font-medium text-text-strong">
                Public Credly badge link
              </label>
              <input id="credlyUrl" name="credlyUrl" type="url" required placeholder="https://www.credly.com/badges/..." className={INPUT} />
              {certState.errors?.credlyUrl && <p className="mt-1 text-xs text-danger">{certState.errors.credlyUrl}</p>}
            </div>
            <div>
              <label htmlFor="earnedAt" className="mb-1 block text-xs font-medium text-text-strong">
                Date earned (optional)
              </label>
              <input id="earnedAt" name="earnedAt" type="date" className={INPUT} />
            </div>
          </div>

          {certState.message && (
            <p role="alert" className="mt-3 text-sm font-medium text-danger">
              {certState.message}
            </p>
          )}
          {certState.saved && (
            <p role="status" className="mt-3 text-sm font-medium text-lime">
              Submitted for review. Once verified, it will appear on the public certifications page.
            </p>
          )}

          <div className="mt-4">
            <SubmitCertButton />
          </div>
        </form>
      )}

      {/* Member's submitted certifications */}
      {submittedCerts.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="type-label mb-3 text-text-muted">Your submitted AWS certifications</p>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {submittedCerts.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-bg p-3">
                <div className="min-w-0">
                  <a href={c.credlyUrl} target="_blank" rel="noopener noreferrer" className="truncate font-medium text-text-strong underline-offset-4 hover:underline">
                    {c.certName}
                  </a>
                  <p className="font-display text-xs text-text-muted">
                    {c.certCode ? `${c.certCode} · ` : ''}
                    {c.createdAt}
                  </p>
                </div>
                {c.status === 'PUBLISHED' ? <StatusBadge status="PUBLISHED" /> : <StatusBadge status="PENDING" />}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs text-text-muted">
        <ShieldCheck size={14} aria-hidden className="mt-0.5 shrink-0" />
        <span>Study roadmaps track personal prep. Official AWS certifications are earned through AWS exams and verified via Credly, separate from group XP and titles.</span>
      </p>
    </section>
  );
}
