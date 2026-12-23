import { Download, ExternalLink, Inbox, Search, Star, UserCheck, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminForm } from '@/components/admin/AdminForm';
import { TextField } from '@/components/admin/fields';
import { Empty, LINK, PageHeader, Panel, StatCard, TABLE, TableWrap, TD, TH, ToggleButton } from '@/components/admin/ui';
import { filtersQuery, filtersWhere, hasFilters, readFilters } from '@/lib/admin/scd-volunteers';
import { requireRole } from '@/lib/auth';
import { SCD_VOLUNTEER_CLOSES, SCD_VOLUNTEER_TARGET, scdVolunteerWindow } from '@/lib/content/scd';
import { db } from '@/lib/db';
import { formatDate, formatTime } from '@/lib/format';
import { APPLICATION_STATUS_LABELS, MEETUP_LABELS, VERIFICATION_LABELS, formatWhatsApp, whatsappLink } from '@/lib/validation/scd-volunteer';
import { saveScdDeadline, setScdFormOpen } from './actions';
import { StatusTag, VerificationTag } from './tags';

export const metadata: Metadata = { title: 'Community Day volunteers' };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const SELECT = 'min-h-10 rounded-md border border-input-border bg-input px-3 text-sm text-text-strong focus:border-focus focus:outline-none';

/** The datetime-local value for a UTC date, which is Ghana time. */
const pickerValue = (date: Date | null) => (date ? date.toISOString().slice(0, 16) : '');

export default async function ScdVolunteersAdminPage({ searchParams }: Props) {
  const admin = await requireRole();
  const filters = readFilters(await searchParams);
  const [settings, teams, rows, total, byStatus, leads, toVerify, notYet] = await Promise.all([
    db.siteSettings.findUniqueOrThrow({ where: { id: 1 }, select: { scdVolunteerFormOpen: true, scdVolunteerClosesAt: true } }),
    db.volunteerTeam.findMany({
      where: { scope: 'SCD' },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, headcount: true, open: true, _count: { select: { scdFirstChoices: true, scdSecondChoices: true, scdAssigned: true } } },
    }),
    db.scdVolunteerApplication.findMany({
      where: filtersWhere(filters),
      orderBy: { createdAt: 'desc' },
      take: 1000,
      select: {
        id: true,
        fullName: true,
        email: true,
        whatsapp: true,
        programme: true,
        level: true,
        wantsLead: true,
        meetup: true,
        meetupVerification: true,
        status: true,
        createdAt: true,
        firstChoice: { select: { name: true } },
        secondChoice: { select: { name: true } },
        assignedTeam: { select: { name: true } },
      },
    }),
    db.scdVolunteerApplication.count(),
    db.scdVolunteerApplication.groupBy({ by: ['status'], _count: { _all: true } }),
    db.scdVolunteerApplication.count({ where: { wantsLead: true } }),
    db.scdVolunteerApplication.count({ where: { meetupVerification: 'PENDING' } }),
    db.scdVolunteerApplication.count({ where: { meetup: 'NOT_YET' } }),
  ]);
  const count = (status: keyof typeof APPLICATION_STATUS_LABELS) => byStatus.find((row) => row.status === status)?._count._all ?? 0;
  const window = scdVolunteerWindow(settings);
  const isAdmin = admin.role === 'ADMIN';
  const query = filtersQuery(filters);
  const filtered = hasFilters(filters);

  const state = window.accepting
    ? { tone: 'bg-success', text: `Taking applications until ${formatDate(window.closesAt)}, ${formatTime(window.closesAt)}.` }
    : window.pastDeadline
      ? { tone: 'bg-danger', text: `Closed. The deadline passed on ${formatDate(window.closesAt)}.` }
      : { tone: 'bg-text-muted', text: 'Switched off. Only signed-in organisers can open the form, to test it.' };

  return (
    <>
      <PageHeader
        title="Community Day volunteers"
        description="Applications from the volunteer form. Only organisers see them: never share this page or the export outside the team."
      />

      <Panel
        title="The form"
        className="mb-8"
        action={
          <a href="/scd/volunteers/apply" target="_blank" rel="noopener noreferrer" className={`${LINK} inline-flex items-center gap-1.5 text-sm`}>
            Open the form <ExternalLink aria-hidden size={14} />
          </a>
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-[60ch] space-y-3">
            <p className="flex items-center gap-2.5 text-sm font-medium text-text-strong">
              <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${state.tone}`} />
              {state.text}
            </p>
            <p className="text-xs text-text-muted">
              {settings.scdVolunteerFormOpen
                ? 'Anyone can apply until the deadline. Switching the form off stops new applications and keeps the ones already in.'
                : 'Test the whole flow while it is off: you can submit as an organiser, then delete the test application from its page. Open it when the team is happy.'}
            </p>
            {isAdmin ? (
              <ToggleButton action={setScdFormOpen.bind(null, !settings.scdVolunteerFormOpen)} label={settings.scdVolunteerFormOpen ? 'Switch the form off' : 'Open the form to everyone'} />
            ) : (
              <p className="text-xs text-text-muted">Only admins can open or close the form and move the deadline.</p>
            )}
          </div>
          {isAdmin && (
            <div className="w-full max-w-[340px]">
              <AdminForm action={saveScdDeadline} submitLabel="Save deadline" framed={false}>
                <TextField
                  name="closesAt"
                  label="Deadline"
                  type="datetime-local"
                  defaultValue={pickerValue(settings.scdVolunteerClosesAt)}
                  help={`Ghana time. Leave it empty for the planned deadline, ${formatDate(SCD_VOLUNTEER_CLOSES)} at ${formatTime(SCD_VOLUNTEER_CLOSES)}.`}
                />
              </AdminForm>
            </div>
          )}
        </div>
      </Panel>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Applications" value={total} hint={`For ${SCD_VOLUNTEER_TARGET} places`} icon={<Inbox aria-hidden size={17} />} tone="blue" />
        <StatCard label="To review" value={count('NEW')} icon={<Search aria-hidden size={17} />} tone="purple" href="/admin/scd/volunteers?status=NEW" />
        <StatCard
          label="Selected"
          value={count('SELECTED')}
          hint={`${count('WAITLISTED')} waitlisted`}
          icon={<UserCheck aria-hidden size={17} />}
          tone="lime"
          href="/admin/scd/volunteers?status=SELECTED"
        />
        <StatCard label="Want to lead" value={leads} icon={<Star aria-hidden size={17} />} tone="pink" href="/admin/scd/volunteers?lead=yes" />
        <StatCard
          label="Meetup to verify"
          value={toVerify}
          hint={`${notYet} not registered yet`}
          icon={<Users aria-hidden size={17} />}
          href="/admin/scd/volunteers?verified=PENDING"
        />
      </div>

      {teams.length > 0 && (
        <Panel title="Teams" description="How many asked for each team, and how many are placed. Select a team to see its first-choice applicants." className="mb-8" bodyClassName="">
          <TableWrap>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className={TH}>Team</th>
                  <th className={TH}>Needs</th>
                  <th className={TH}>First choice</th>
                  <th className={TH}>Second choice</th>
                  <th className={TH}>Placed</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id}>
                    <td className={TD}>
                      <Link href={`/admin/scd/volunteers?first=${team.id}`} className={LINK}>
                        {team.name}
                      </Link>
                      {!team.open && <span className="ml-2 text-xs text-text-muted">Closed</span>}
                    </td>
                    <td className={`${TD} tabular-nums`}>{team.headcount ?? ''}</td>
                    <td className={`${TD} tabular-nums`}>{team._count.scdFirstChoices}</td>
                    <td className={`${TD} tabular-nums`}>{team._count.scdSecondChoices}</td>
                    <td className={`${TD} tabular-nums`}>
                      {team._count.scdAssigned}
                      {team.headcount ? ` of ${team.headcount}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Panel>
      )}

      <form role="search" className="mb-4 grid gap-3 rounded-lg border border-border-strong bg-card p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search aria-hidden size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" />
          <label htmlFor="q" className="sr-only">
            Search by name or email
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Name or email"
            className="min-h-10 w-full rounded-md border border-input-border bg-input pr-3 pl-9 text-sm text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none"
          />
        </div>
        <Filter id="first" label="First choice" value={filters.first} options={teams.map((t) => ({ value: t.id, label: t.name }))} any="Any first choice" />
        <Filter id="second" label="Second choice" value={filters.second} options={teams.map((t) => ({ value: t.id, label: t.name }))} any="Any second choice" />
        <Filter
          id="lead"
          label="Team lead"
          value={filters.lead}
          options={[
            { value: 'yes', label: 'Wants to lead' },
            { value: 'no', label: 'Does not want to lead' },
          ]}
          any="Lead or not"
        />
        <Filter id="meetup" label="Event registration" value={filters.meetup} options={Object.entries(MEETUP_LABELS).map(([value, label]) => ({ value, label }))} any="Any registration" />
        <Filter
          id="verified"
          label="Meetup verification"
          value={filters.verified}
          options={Object.entries(VERIFICATION_LABELS).map(([value, label]) => ({ value, label }))}
          any="Any verification"
        />
        <Filter id="status" label="Decision" value={filters.status} options={Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => ({ value, label }))} any="Any decision" />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
          <button type="submit" className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-opacity hover:opacity-90">
            Apply filters
          </button>
          {filtered && (
            <Link href="/admin/scd/volunteers" className={`${LINK} text-sm`}>
              Clear filters
            </Link>
          )}
          {isAdmin && (
            <a
              href={`/api/admin/scd-volunteers/export${query}`}
              className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-md border border-border-strong bg-card px-4 text-sm font-medium text-text-strong transition-colors hover:border-text-muted hover:bg-card-raised"
            >
              <Download aria-hidden size={15} />
              {!filtered ? 'Export all (CSV)' : rows.length === 1 ? 'Export this one (CSV)' : `Export these ${rows.length} (CSV)`}
            </a>
          )}
        </div>
      </form>

      <p className="mb-3 text-sm text-text-muted" aria-live="polite">
        {filtered ? `${rows.length} of ${total} applications match.` : `${total} ${total === 1 ? 'application' : 'applications'}, newest first.`}
      </p>

      {rows.length === 0 ? (
        <Empty>{total === 0 ? 'No applications yet.' : 'No applications match these filters.'}</Empty>
      ) : (
        <TableWrap>
          <table className={`${TABLE} min-w-[1080px]`}>
            <thead>
              <tr>
                <th className={TH}>Applicant</th>
                <th className={TH}>WhatsApp</th>
                <th className={TH}>Programme</th>
                <th className={TH}>Choices</th>
                <th className={TH}>Lead</th>
                <th className={TH}>Meetup</th>
                <th className={TH}>Decision</th>
                <th className={TH}>Applied</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className={TD}>
                    <Link href={`/admin/scd/volunteers/${row.id}`} className={LINK}>
                      {row.fullName}
                    </Link>
                    <span className="block text-xs text-text-muted">{row.email}</span>
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>
                    <a href={whatsappLink(row.whatsapp)} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {formatWhatsApp(row.whatsapp)}
                    </a>
                  </td>
                  <td className={TD}>
                    {row.programme}
                    <span className="block text-xs text-text-muted">{row.level}</span>
                  </td>
                  <td className={TD}>
                    <span className="block">1. {row.firstChoice.name}</span>
                    <span className="block text-text-muted">2. {row.secondChoice.name}</span>
                    {row.assignedTeam && <span className="mt-1 block text-xs font-medium text-text-strong">Placed: {row.assignedTeam.name}</span>}
                  </td>
                  <td className={TD}>{row.wantsLead ? 'Yes' : 'No'}</td>
                  <td className={TD}>
                    <span className="block text-xs text-text-muted">{MEETUP_LABELS[row.meetup]}</span>
                    <VerificationTag value={row.meetupVerification} />
                  </td>
                  <td className={TD}>
                    <StatusTag value={row.status} />
                  </td>
                  <td className={`${TD} whitespace-nowrap text-xs text-text-muted`}>{formatDate(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      {rows.length === 1000 && <p className="mt-3 text-xs text-text-muted">Showing the newest 1,000. Narrow the filters, or export to see every application.</p>}
    </>
  );
}

function Filter({ id, label, value, options, any }: { id: string; label: string; value: string; options: { value: string; label: string }[]; any: string }) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select id={id} name={id} defaultValue={value} className={`${SELECT} w-full`}>
        <option value="">{any}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
