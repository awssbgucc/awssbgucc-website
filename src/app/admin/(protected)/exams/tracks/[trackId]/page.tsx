import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminForm } from '@/components/admin/AdminForm';
import { ConfirmAction } from '@/components/admin/ConfirmAction';
import { ExamTrackForm } from '@/components/admin/ExamTrackForm';
import { TextField } from '@/components/admin/fields';
import { LINK, PageHeader, Panel, TABLE, TableWrap, TD, TH } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteExamDomain, deleteExamTrack, saveExamDomain, saveExamTrack } from '../../actions';

export const metadata: Metadata = { title: 'Edit certification track' };

export default async function EditExamTrackPage({ params }: { params: Promise<{ trackId: string }> }) {
  const admin = await requireRole();
  const { trackId } = await params;

  const track = await db.examTrack.findUnique({
    where: { id: trackId },
    include: {
      domains: {
        orderBy: [{ order: 'asc' }, { name: 'asc' }],
        include: { _count: { select: { questions: true } } },
      },
      _count: { select: { accessGrants: true, sets: true } },
    },
  });
  if (!track) notFound();

  const totalWeight = track.domains.reduce((sum, d) => sum + d.weightPct, 0);

  return (
    <>
      <Link href="/admin/exams" className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        All practice exams
      </Link>
      <PageHeader
        title={`${track.code}: ${track.title}`}
        description="Configure track defaults and blueprint domains."
        secondaryAction={{ href: `/admin/exams/tracks/${track.id}/access`, label: `Manage access (${track._count.accessGrants})` }}
        action={{ href: `/admin/exams/sets/new?trackId=${track.id}`, label: 'New exam set' }}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Track settings">
          <ExamTrackForm action={saveExamTrack.bind(null, track.id)} track={track} />
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Blueprint domains"
            description={`Total weight: ${totalWeight}%${totalWeight !== 100 ? ' (AWS blueprints usually add up to 100%)' : ''}`}
            bodyClassName="p-0"
          >
            {track.domains.length === 0 ? (
              <p className="p-5 text-sm text-text-muted">No domains added yet. Add at least one domain before creating questions.</p>
            ) : (
              <TableWrap>
                <table className={TABLE}>
                  <thead>
                    <tr>
                      <th className={TH}>Domain</th>
                      <th className={TH}>Weight</th>
                      <th className={TH}>Questions</th>
                      <th className={TH}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {track.domains.map((domain) => (
                      <tr key={domain.id}>
                        <td className={`${TD} font-medium text-text-strong`}>{domain.name}</td>
                        <td className={`${TD} font-display text-xs`}>{domain.weightPct}%</td>
                        <td className={`${TD} font-display text-xs`}>{domain._count.questions}</td>
                        <td className={TD}>
                          {admin.role === 'ADMIN' && domain._count.questions === 0 ? (
                            <ConfirmAction
                              action={deleteExamDomain.bind(null, track.id, domain.id)}
                              label="Delete"
                              question={`Delete domain "${domain.name}"?`}
                            />
                          ) : (
                            <span className="text-xs text-text-muted">
                              {domain._count.questions > 0 ? 'In use' : 'Admin only'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            )}
          </Panel>

          <Panel title="Add domain">
            <AdminForm action={saveExamDomain.bind(null, track.id, null)} submitLabel="Add domain">
              <TextField name="name" label="Domain name" help="For example Cloud Concepts." />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="weightPct" label="Blueprint weight (%)" type="number" defaultValue={25} />
                <TextField name="order" label="Display order" type="number" defaultValue={track.domains.length} />
              </div>
            </AdminForm>
          </Panel>
        </div>
      </div>

      {admin.role === 'ADMIN' && (
        <section className="mt-10 border-t border-border pt-6">
          <ConfirmAction
            action={deleteExamTrack.bind(null, track.id)}
            label="Delete certification track"
            question={`This deletes ${track.code}, all its domains, exam sets, questions, access grants, and attempt history.`}
          />
        </section>
      )}
    </>
  );
}
