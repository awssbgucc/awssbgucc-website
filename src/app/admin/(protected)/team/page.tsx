import type { Metadata } from 'next';
import Link from 'next/link';
import { Empty, LINK, MoveButtons, PageHeader, StatusPill, TABLE, TableWrap, TD, TH, ToggleButton } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { moveMember, toggleMember, toggleVolunteerTeam } from './actions';
import { AddVolunteerTeamPanel, ApplicationStatusSelect } from './VolunteerTeamAdmin';

export const metadata: Metadata = { title: 'Team' };

export default async function AdminTeamPage() {
  await requireRole();
  const [members, volunteerTeams, applications] = await Promise.all([
    db.teamMember.findMany({ orderBy: { order: 'asc' } }),
    db.volunteerTeam.findMany({
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { applications: true } } },
    }),
    db.volunteerApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { team: { select: { name: true } } },
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Team"
        description="Manage published core team leads, open or close student volunteer sub-teams, and review opt-in applications."
        action={{ href: '/admin/team/new', label: 'New member' }}
      />

      {members.length === 0 ? (
        <Empty>No team members yet.</Empty>
      ) : (
        <TableWrap>
          <table className={TABLE}>
            <thead>
              <tr>
                <th className={TH}>Order</th>
                <th className={TH}>Name</th>
                <th className={TH}>Role</th>
                <th className={TH}>Status</th>
                <th className={TH}>Change</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id}>
                  <td className={TD}>
                    <MoveButtons name={member.name} onUp={moveMember.bind(null, member.id, 'up')} onDown={moveMember.bind(null, member.id, 'down')} />
                  </td>
                  <td className={TD}>
                    <Link href={`/admin/team/${member.id}`} className={LINK}>
                      {member.name}
                    </Link>
                  </td>
                  <td className={TD}>{member.role}</td>
                  <td className={TD}>
                    <StatusPill published={member.active} labels={['Hidden', 'Active']} />
                  </td>
                  <td className={TD}>
                    <ToggleButton action={toggleMember.bind(null, member.id, !member.active)} label={member.active ? 'Deactivate' : 'Activate'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-text-strong">Volunteer sub-teams ({volunteerTeams.length})</h2>
        <AddVolunteerTeamPanel />
        {volunteerTeams.length === 0 ? (
          <Empty>No volunteer sub-teams yet.</Empty>
        ) : (
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Team</th>
                  <th className={TH}>Where</th>
                  <th className={TH}>Under lead</th>
                  <th className={TH}>Applicants</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Change</th>
                </tr>
              </thead>
              <tbody>
                {volunteerTeams.map((team) => (
                  <tr key={team.id}>
                    <td className={TD}>
                      <span className="font-medium text-text-strong">{team.name}</span>
                      <span className="mt-0.5 block max-w-[46ch] text-xs text-text-muted">{team.summary}</span>
                    </td>
                    <td className={TD}>
                      {team.scope === 'SCD' ? 'Community Day' : 'All year'}
                      {team.headcount && <span className="block text-xs text-text-muted">{team.headcount} needed</span>}
                    </td>
                    <td className={TD}>{team.leadRole ?? 'Core team'}</td>
                    <td className={TD}>{team._count.applications}</td>
                    <td className={TD}>
                      <StatusPill published={team.open} labels={['Closed', 'Open']} />
                    </td>
                    <td className={TD}>
                      <ToggleButton action={toggleVolunteerTeam.bind(null, team.id, !team.open)} label={team.open ? 'Close' : 'Open'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-text-strong">Volunteer applications ({applications.length})</h2>
        {applications.length === 0 ? (
          <Empty>No volunteer applications yet.</Empty>
        ) : (
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Student</th>
                  <th className={TH}>Programme</th>
                  <th className={TH}>Team</th>
                  <th className={TH}>Note</th>
                  <th className={TH}>Submitted</th>
                  <th className={TH}>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className={TD}>
                      <span className="font-medium text-text-strong">{app.name}</span>
                      <span className="block text-xs text-text-muted">{app.email}</span>
                      {app.phone && <span className="block text-xs text-text-muted">{app.phone}</span>}
                    </td>
                    <td className={TD}>
                      <span>{app.programme ?? '-'}</span>
                      {app.level && <span className="block text-xs text-text-muted">{app.level}</span>}
                    </td>
                    <td className={TD}>{app.team.name}</td>
                    <td className={TD}>
                      <p className="max-w-[42ch] text-xs leading-relaxed text-text-muted">{app.note}</p>
                    </td>
                    <td className={TD}>{formatDate(app.createdAt)}</td>
                    <td className={TD}>
                      <ApplicationStatusSelect id={app.id} status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>
    </>
  );
}
