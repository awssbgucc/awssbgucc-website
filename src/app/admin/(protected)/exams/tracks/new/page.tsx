import type { Metadata } from 'next';
import Link from 'next/link';
import { ExamTrackForm } from '@/components/admin/ExamTrackForm';
import { LINK, PageHeader, Panel } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { AWS_EXAM_PRESETS, CERT_LEVEL_LABELS } from '@/lib/exams/presets';
import { createTrackFromPreset, saveExamTrack } from '../../actions';

export const metadata: Metadata = { title: 'New certification track' };

export default async function NewExamTrackPage() {
  await requireRole();
  const existing = await db.examTrack.findMany({ select: { code: true, id: true } });
  const existingByCode = new Map(existing.map((e) => [e.code, e.id]));

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader
        title="New certification track"
        description="Start from an official AWS certification blueprint preset (domains and weights included) or create a custom track below."
      />

      <Panel
        title="Quick create from AWS preset"
        description="Creates the track with official question count, duration, passing score, and weighted domains."
        className="mb-8"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AWS_EXAM_PRESETS.map((preset) => {
            const existingId = existingByCode.get(preset.code);
            return (
              <div key={preset.code} className="flex flex-col justify-between gap-3 border border-border-strong bg-bg p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-lime/40 bg-lime/10 px-2 py-0.5 font-display text-xs font-semibold text-lime">
                      {preset.code}
                    </span>
                    <span className="font-display text-[11px] uppercase text-text-muted">
                      {CERT_LEVEL_LABELS[preset.certLevel]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-text-strong">{preset.title}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {preset.questionCount} questions, {preset.durationMinutes} min, {preset.passingScorePct}% pass, {preset.domains.length} domains
                  </p>
                </div>
                {existingId ? (
                  <Link
                    href={`/admin/exams/tracks/${existingId}`}
                    className="inline-flex min-h-9 items-center justify-center border border-border-strong bg-card px-3 text-xs font-medium text-text-strong hover:bg-card-raised"
                  >
                    Open existing track
                  </Link>
                ) : (
                  <form action={async () => { 'use server'; await createTrackFromPreset(preset.code); }}>
                    <button
                      type="submit"
                      className="min-h-9 w-full bg-primary px-3 text-xs font-medium text-on-primary"
                    >
                      Create {preset.code}
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Custom certification track">
        <ExamTrackForm action={saveExamTrack.bind(null, null)} />
      </Panel>
    </>
  );
}
