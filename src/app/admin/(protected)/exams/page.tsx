import { CheckCircle2, ClipboardCheck, FileQuestion, Layers, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Empty, LINK, PageHeader, StatCard, StatusPill, TABLE, TableWrap, TD, TH } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { CERT_LEVEL_LABELS } from '@/lib/exams/presets';

export const metadata: Metadata = { title: 'Practice exams' };

export default async function AdminExamsPage() {
  await requireRole();

  const [tracks, totalQuestions, totalGrants, completedExamAttempts] = await Promise.all([
    db.examTrack.findMany({
      orderBy: [{ order: 'asc' }, { code: 'asc' }],
      include: {
        _count: { select: { domains: true, accessGrants: true } },
        sets: {
          orderBy: [{ order: 'asc' }, { title: 'asc' }],
          include: {
            _count: { select: { questions: true, attempts: true } },
            attempts: {
              where: { mode: 'EXAM', status: { in: ['SUBMITTED', 'EXPIRED', 'TERMINATED'] } },
              select: { passed: true, scorePct: true },
            },
          },
        },
      },
    }),
    db.examQuestion.count(),
    db.examTrackAccess.count(),
    db.examAttempt.findMany({
      where: { mode: 'EXAM', status: { in: ['SUBMITTED', 'EXPIRED', 'TERMINATED'] } },
      select: { passed: true },
    }),
  ]);

  const totalSets = tracks.reduce((sum, t) => sum + t.sets.length, 0);
  const passCount = completedExamAttempts.filter((a) => a.passed).length;
  const passRate = completedExamAttempts.length > 0 ? Math.round((passCount / completedExamAttempts.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title="Practice exams"
        description="Manage AWS certification tracks, 65-question practice sets, member access grants, and performance analytics."
        secondaryAction={tracks.length > 0 ? { href: '/admin/exams/sets/new', label: 'New exam set' } : undefined}
        action={{ href: '/admin/exams/tracks/new', label: 'New track' }}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Tracks" value={tracks.length} hint={`${totalSets} exam sets`} icon={<Layers size={18} />} tone="blue" />
        <StatCard label="Questions" value={totalQuestions} hint="Across all sets" icon={<FileQuestion size={18} />} tone="purple" />
        <StatCard label="Active grants" value={totalGrants} hint="Track access rows" icon={<Users size={18} />} tone="neutral" />
        <StatCard
          label="Exam pass rate"
          value={completedExamAttempts.length > 0 ? `${passRate}%` : 'N/A'}
          hint={`${completedExamAttempts.length} completed exam(s)`}
          icon={<CheckCircle2 size={18} />}
          tone="lime"
        />
      </div>

      {tracks.length === 0 ? (
        <Empty
          icon={<ClipboardCheck size={20} />}
          action={{ href: '/admin/exams/tracks/new', label: 'Create first track' }}
        >
          No certification tracks yet. Create one from an AWS preset such as CLF-C02, AIF-C01, or SAA-C03 to load official domains and weights automatically.
        </Empty>
      ) : (
        <div className="space-y-8">
          {tracks.map((track) => (
            <section key={track.id} className="overflow-hidden border border-border-strong bg-card">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-lime/40 bg-lime/10 px-2 py-0.5 font-display text-xs font-semibold text-lime">
                      {track.code}
                    </span>
                    <h2 className="text-base font-semibold text-text-strong">{track.title}</h2>
                    <span className="border border-border bg-bg-alt px-2 py-0.5 font-display text-[11px] uppercase text-text-muted">
                      {CERT_LEVEL_LABELS[track.certLevel]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-text-muted">
                    {track._count.domains} domains | {track.defaultQuestionCount} questions, {track.defaultDurationMinutes} min, {track.defaultPassingScorePct}% pass | {track._count.accessGrants} member(s) with access
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/exams/tracks/${track.id}/access`}
                    className="inline-flex min-h-9 items-center border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong hover:bg-card-raised"
                  >
                    Access ({track._count.accessGrants})
                  </Link>
                  <Link
                    href={`/admin/exams/tracks/${track.id}`}
                    className="inline-flex min-h-9 items-center border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong hover:bg-card-raised"
                  >
                    Track & domains
                  </Link>
                  <Link
                    href={`/admin/exams/sets/new?trackId=${track.id}`}
                    className="inline-flex min-h-9 items-center bg-primary px-3 text-xs font-medium text-on-primary"
                  >
                    Add set
                  </Link>
                </div>
              </header>

              {track.sets.length === 0 ? (
                <p className="px-5 py-6 text-sm text-text-muted">
                  No exam sets in this track yet. Click Add set to create a practice exam set.
                </p>
              ) : (
                <TableWrap>
                  <table className={TABLE}>
                    <thead>
                      <tr>
                        <th className={TH}>Set</th>
                        <th className={TH}>Status</th>
                        <th className={TH}>Questions</th>
                        <th className={TH}>Rules</th>
                        <th className={TH}>Exam results</th>
                        <th className={TH}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {track.sets.map((set) => {
                        const graded = set.attempts;
                        const avg =
                          graded.length > 0
                            ? Math.round(graded.reduce((sum, a) => sum + (a.scorePct ?? 0), 0) / graded.length)
                            : null;
                        const passed = graded.filter((a) => a.passed).length;
                        return (
                          <tr key={set.id}>
                            <td className={TD}>
                              <Link href={`/admin/exams/sets/${set.id}/questions`} className={LINK}>
                                {set.title}
                              </Link>
                            </td>
                            <td className={TD}>
                              <StatusPill published={set.status === 'PUBLISHED'} />
                            </td>
                            <td className={`${TD} font-display text-xs`}>
                              {set._count.questions} in bank / {set.questionCount} drawn
                            </td>
                            <td className={`${TD} text-xs text-text-muted`}>
                              {set.durationMinutes} min, {set.passingScorePct}% pass
                              {set.maxIntegrityStrikes ? `, ${set.maxIntegrityStrikes} strike limit` : ''}
                            </td>
                            <td className={`${TD} font-display text-xs`}>
                              {graded.length > 0 ? `${graded.length} graded, avg ${avg}%, ${passed} passed` : 'No exam attempts'}
                            </td>
                            <td className={TD}>
                              <div className="flex flex-wrap gap-3 text-xs">
                                <Link href={`/admin/exams/sets/${set.id}/questions`} className={LINK}>
                                  Questions
                                </Link>
                                <Link href={`/admin/exams/sets/${set.id}/results`} className={LINK}>
                                  Results
                                </Link>
                                <Link href={`/admin/exams/sets/${set.id}`} className={LINK}>
                                  Settings
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </TableWrap>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
