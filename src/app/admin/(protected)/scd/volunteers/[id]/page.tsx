import { ExternalLink, Mail, MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminForm } from '@/components/admin/AdminForm';
import { ConfirmAction } from '@/components/admin/ConfirmAction';
import { SelectField, TextArea } from '@/components/admin/fields';
import { LINK, PageHeader, Panel } from '@/components/admin/ui';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate, formatTime } from '@/lib/format';
import {
  APPLICATION_STATUS_LABELS,
  COMMUNITY_LABELS,
  MEETUP_LABELS,
  VERIFICATION_LABELS,
  formatWhatsApp,
  whatsappLink,
  type ScdCommunityChannel,
} from '@/lib/validation/scd-volunteer';
import { deleteScdApplication, saveScdReview } from '../actions';
import { StatusTag, VerificationTag } from '../tags';

export const metadata: Metadata = { title: 'Volunteer application' };

type Props = { params: Promise<{ id: string }> };

const BUTTON =
  'inline-flex min-h-9 items-center gap-2 rounded-md border border-border-strong bg-card px-3 text-sm font-medium text-text-strong transition-colors hover:border-text-muted hover:bg-card-raised';

export default async function ScdApplicationPage({ params }: Props) {
  const admin = await requireRole();
  const { id } = await params;
  const [a, teams] = await Promise.all([
    db.scdVolunteerApplication.findUnique({
      where: { id },
      include: { firstChoice: { select: { name: true } }, secondChoice: { select: { name: true } }, assignedTeam: { select: { name: true } } },
    }),
    db.volunteerTeam.findMany({ where: { scope: 'SCD' }, orderBy: [{ order: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
  ]);
  if (!a) notFound();

  const yn = (value: boolean) => (value ? 'Yes' : 'No');
  const none = <span className="text-text-muted">Not given</span>;
  const sections: { title: string; rows: [string, ReactNode][] }[] = [
    {
      title: 'About them',
      rows: [
        ['Email', <a key="e" href={`mailto:${a.email}`} className={LINK}>{a.email}</a>],
        ['WhatsApp', <a key="w" href={whatsappLink(a.whatsapp)} target="_blank" rel="noopener noreferrer" className={LINK}>{formatWhatsApp(a.whatsapp)}</a>],
        ['Programme', a.programme],
        ['Level', a.level],
        ['Where they stay', a.residence ?? none],
        ['LinkedIn', <a key="l" href={a.linkedinUrl} target="_blank" rel="noopener noreferrer" className={`${LINK} break-all`}>{a.linkedinUrl}</a>],
        ['Other profiles', a.otherSocial ? <span key="s" className="whitespace-pre-line">{a.otherSocial}</span> : none],
      ],
    },
    {
      title: 'Meetup',
      rows: [
        ['Event registration', MEETUP_LABELS[a.meetup]],
        // Only applications from before 23 Dec 2026 were asked for the name on their Meetup profile.
        ...(a.meetupSameName === null
          ? []
          : ([['Profile name', a.meetupSameName ? `Same as their application: ${a.fullName}` : (a.meetupName ?? none)]] as [string, ReactNode][])),
        ['Verification', <VerificationTag key="v" value={a.meetupVerification} />],
      ],
    },
    {
      title: 'Experience and skills',
      rows: [
        ['Volunteered before', a.volunteeredBefore ? (a.volunteerDetail ? `Yes. ${a.volunteerDetail}` : 'Yes') : 'No'],
        ['Other club', a.inClub ? (a.clubName ? `Yes: ${a.clubName}` : 'Yes') : 'No'],
        ['Skills', a.skills.join(', ')],
        ['Community channels', a.communityJoined.length > 0 ? a.communityJoined.map((c) => COMMUNITY_LABELS[c as ScdCommunityChannel] ?? c).join(', ') : none],
      ],
    },
    {
      title: 'Teams',
      rows: [
        ['First choice', a.firstChoice.name],
        ['Second choice', a.secondChoice.name],
        ['Why they want to volunteer', a.motivation],
        ['Wants to lead', a.wantsLead ? 'Yes' : 'No'],
        ...(a.wantsLead ? ([['Leadership example', a.leadExperience ?? none]] as [string, ReactNode][]) : []),
        ...(a.portfolio.length > 0
          ? ([
              [
                'Portfolio',
                <span key="p" className="grid gap-1">
                  {a.portfolio.map((link) => (
                    <a key={link} href={link} target="_blank" rel="noopener noreferrer" className={`${LINK} break-all`}>
                      {link}
                    </a>
                  ))}
                </span>,
              ],
            ] as [string, ReactNode][])
          : []),
        ...(a.techAreas.length > 0 ? ([['Technical areas', a.techAreas.join(', ')]] as [string, ReactNode][]) : []),
      ],
    },
    {
      title: 'Consent and final details',
      rows: [
        ['Code of conduct', yn(a.agreedConduct)],
        ['Use of information', yn(a.agreedPrivacy)],
        ['Photos and videos', a.mediaConsent ? 'Yes, they may be used' : 'No: keep them out of coverage'],
        ['Heard about it from', a.heardFrom ?? none],
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title={a.fullName}
        description={`Applied ${formatDate(a.createdAt)} at ${formatTime(a.createdAt)}. First choice ${a.firstChoice.name}, second ${a.secondChoice.name}.`}
        secondaryAction={{ href: '/admin/scd/volunteers', label: 'All applications' }}
      />

      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        <StatusTag value={a.status} />
        {a.assignedTeam && <span className="text-sm text-text-strong">Placed in {a.assignedTeam.name}</span>}
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden />
        <a href={whatsappLink(a.whatsapp)} target="_blank" rel="noopener noreferrer" className={BUTTON}>
          <MessageCircle aria-hidden size={15} /> WhatsApp
        </a>
        <a href={`mailto:${a.email}`} className={BUTTON}>
          <Mail aria-hidden size={15} /> Email
        </a>
        <a href={a.linkedinUrl} target="_blank" rel="noopener noreferrer" className={BUTTON}>
          <ExternalLink aria-hidden size={15} /> LinkedIn
        </a>
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid gap-5">
          {sections.map((section) => (
            <Panel key={section.title} title={section.title}>
              <dl className="grid gap-4">
                {section.rows.map(([term, detail]) => (
                  <div key={term} className="grid gap-1 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
                    <dt className="text-xs font-medium tracking-wider uppercase text-text-muted">{term}</dt>
                    <dd className="text-sm whitespace-pre-line text-text-strong [overflow-wrap:anywhere]">{detail}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          ))}
        </div>

        <div className="grid gap-5 xl:sticky xl:top-6">
          <Panel title="Review" description="Notes are for organisers only. The applicant never sees anything on this page.">
            <AdminForm action={saveScdReview.bind(null, a.id)} submitLabel="Save review" framed={false}>
              <SelectField name="status" label="Decision" options={Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => ({ value, label }))} defaultValue={a.status} />
              <SelectField
                name="assignedTeamId"
                label="Team"
                options={[{ value: '', label: 'Not placed yet' }, ...teams.map((t) => ({ value: t.id, label: t.name }))]}
                defaultValue={a.assignedTeamId ?? ''}
              />
              <SelectField
                name="meetupVerification"
                label="Meetup registration"
                options={Object.entries(VERIFICATION_LABELS).map(([value, label]) => ({ value, label }))}
                defaultValue={a.meetupVerification}
                help={`Look for ${a.meetupSameName === false && a.meetupName ? `"${a.meetupName}"` : `"${a.fullName}"`} in the event's attendee list on Meetup. Applying is not proof.`}
              />
              <TextArea name="notes" label="Internal notes" rows={5} defaultValue={a.notes} help="Up to 4,000 characters." />
            </AdminForm>
            {a.reviewedBy && <p className="mt-4 text-xs text-text-muted">Last saved by {a.reviewedBy}, {formatDate(a.updatedAt)}.</p>}
          </Panel>
          {admin.role === 'ADMIN' && (
            <Panel title="Delete" description="For test applications, or when an applicant asks to be removed. It cannot be undone.">
              <ConfirmAction action={deleteScdApplication.bind(null, a.id)} label="Delete application" question={`Delete ${a.fullName}'s application for good?`} />
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
