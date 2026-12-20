import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmAction } from '@/components/admin/ConfirmAction';
import { ExamAccessManager } from '@/components/admin/ExamAccessManager';
import { LINK, PageHeader, Panel, TABLE, TableWrap, TD, TH } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { bulkGrantByEmails, bulkGrantFromEvent, grantTrackAccess, revokeTrackAccess } from '../../../actions';

export const metadata: Metadata = { title: 'Manage exam access' };

export default async function ExamTrackAccessPage({ params }: { params: Promise<{ trackId: string }> }) {
  await requireRole();
  const { trackId } = await params;

  const track = await db.examTrack.findUnique({
    where: { id: trackId },
    include: {
      sets: { select: { id: true } },
      accessGrants: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              profile: { select: { handle: true, displayName: true } },
            },
          },
        },
      },
    },
  });
  if (!track) notFound();

  const setIds = track.sets.map((s) => s.id);
  const [members, events, attemptStats] = await Promise.all([
    db.user.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
        profile: { select: { handle: true, displayName: true } },
      },
    }),
    db.event.findMany({
      orderBy: { startsAt: 'desc' },
      take: 40,
      select: {
        id: true,
        title: true,
        _count: { select: { checkIns: true } },
      },
    }),
    setIds.length > 0
      ? db.examAttempt.findMany({
          where: { examSetId: { in: setIds } },
          select: { userId: true, mode: true, status: true, scorePct: true },
        })
      : Promise.resolve([]),
  ]);

  const statsByUser = new Map<string, { attempts: number; bestExam: number | null }>();
  for (const a of attemptStats) {
    const entry = statsByUser.get(a.userId) ?? { attempts: 0, bestExam: null };
    entry.attempts += 1;
    if (a.mode === 'EXAM' && a.scorePct !== null) {
      entry.bestExam = entry.bestExam === null ? a.scorePct : Math.max(entry.bestExam, a.scorePct);
    }
    statsByUser.set(a.userId, entry);
  }

  const existingUserIds = track.accessGrants.map((g) => g.userId);
  const now = new Date();

  return (
    <>
      <Link href={`/admin/exams/tracks/${track.id}`} className={`${LINK} mb-2 inline-flex min-h-10 items-center text-sm`}>
        Back to {track.code}
      </Link>
      <PageHeader
        title={`${track.code} access`}
        description="Only members listed here see this certification track and its published exam sets in their Builder Portal."
      />

      <Panel title="Grant access" className="mb-8">
        <ExamAccessManager
          members={members.map((m) => ({
            id: m.id,
            name: m.profile?.displayName ?? m.name,
            email: m.email,
            handle: m.profile?.handle ?? null,
          }))}
          events={events
            .filter((ev) => ev._count.checkIns > 0)
            .map((ev) => ({
              id: ev.id,
              title: ev.title,
              checkInCount: ev._count.checkIns,
            }))}
          existingUserIds={existingUserIds}
          grantAction={grantTrackAccess.bind(null, track.id)}
          bulkEventAction={bulkGrantFromEvent.bind(null, track.id)}
          bulkEmailAction={bulkGrantByEmails.bind(null, track.id)}
        />
      </Panel>

      <Panel title={`Granted members (${track.accessGrants.length})`} bodyClassName="p-0">
        {track.accessGrants.length === 0 ? (
          <p className="p-5 text-sm text-text-muted">No members have access to {track.code} yet.</p>
        ) : (
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Member</th>
                  <th className={TH}>Granted</th>
                  <th className={TH}>Expiry</th>
                  <th className={TH}>Note</th>
                  <th className={TH}>Performance</th>
                  <th className={TH}>Action</th>
                </tr>
              </thead>
              <tbody>
                {track.accessGrants.map((grant) => {
                  const expired = grant.expiresAt !== null && grant.expiresAt <= now;
                  const stats = statsByUser.get(grant.userId);
                  return (
                    <tr key={grant.id}>
                      <td className={TD}>
                        <Link href={`/admin/members/${grant.userId}`} className={LINK}>
                          {grant.user.profile?.displayName ?? grant.user.name}
                        </Link>
                        <span className="block text-xs text-text-muted">
                          {grant.user.profile?.handle ? `@${grant.user.profile.handle} | ` : ''}
                          {grant.user.email}
                        </span>
                      </td>
                      <td className={`${TD} text-xs text-text-muted`}>
                        {formatDate(grant.createdAt)}
                        <span className="block">by {grant.grantedBy}</span>
                      </td>
                      <td className={`${TD} text-xs`}>
                        {grant.expiresAt ? (
                          <span className={expired ? 'text-danger' : 'text-text-muted'}>
                            {formatDate(grant.expiresAt)}
                            {expired ? ' (expired)' : ''}
                          </span>
                        ) : (
                          <span className="text-text-muted">Ongoing</span>
                        )}
                      </td>
                      <td className={`${TD} text-xs text-text-muted`}>{grant.note ?? ''}</td>
                      <td className={`${TD} font-display text-xs`}>
                        {stats ? (
                          <>
                            {stats.attempts} attempt(s)
                            {stats.bestExam !== null && `, best ${stats.bestExam}%`}
                          </>
                        ) : (
                          'Not started'
                        )}
                      </td>
                      <td className={TD}>
                        <ConfirmAction
                          action={revokeTrackAccess.bind(null, track.id, grant.userId)}
                          label="Revoke"
                          question={`Remove ${track.code} access for ${grant.user.profile?.displayName ?? grant.user.name}?`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Panel>
    </>
  );
}
