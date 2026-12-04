import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { AdminForm } from '@/components/admin/AdminForm';
import { CheckboxField, SelectField, TextArea, TextField } from '@/components/admin/fields';
import { BuilderPass } from '@/components/builder/BuilderPass';
import { InterestsField } from '@/components/builder/InterestsField';
import { PageTitle, Panel } from '@/components/builder/ui';
import { Avatar } from '@/components/ui/Avatar';
import { requireMember } from '@/lib/member';
import { ACCENT_CLASSES, LEVELS_OF_STUDY, OPTIONS, ownedKeys, optionLabel, type CustomKind } from '@/lib/platform/customise';
import { memberRecord, ownedRewardValues } from '@/lib/platform/member-data';
import { COLLAB_TOPICS } from '@/lib/platform/roadmaps';
import { SITE_URL } from '@/lib/site';
import { applyCustomisation, saveProfile } from '../../actions/profile';
import { DataControls } from './DataControls';

export const metadata: Metadata = { title: 'Profile' };

const VISIBILITY = [
  { value: 'PRIVATE', label: 'Only me and the core team' },
  { value: 'MEMBERS', label: 'Signed-in members' },
  { value: 'PUBLIC', label: 'Anyone, on a public profile page' },
];

const CUSTOM: { kind: CustomKind; field: 'bannerKey' | 'accentKey' | 'frameKey' | 'titleKey'; title: string }[] = [
  { kind: 'BANNER', field: 'bannerKey', title: 'Banner' },
  { kind: 'ACCENT', field: 'accentKey', title: 'Accent' },
  { kind: 'FRAME', field: 'frameKey', title: 'Frame' },
  { kind: 'TITLE', field: 'titleKey', title: 'Title' },
];

export default async function ProfilePage() {
  const { user, profile } = await requireMember();
  const [owned, record] = await Promise.all([ownedRewardValues(user.id), memberRecord(user.id)]);
  const shareUrl = profile.visibility === 'PUBLIC' ? `${SITE_URL}/builders/${profile.handle}` : `${SITE_URL}/sign-in`;
  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(shareUrl, { margin: 1, width: 220, color: { dark: '#161d26', light: '#ffffff' } });
  } catch {
    qrDataUrl = null;
  }

  return (
    <>
      <PageTitle
        label="Profile"
        title="Profile and Card Studio"
        intro={`Signed in as ${user.email}. Your email is never shown to other members.`}
        action={
          <nav aria-label="Profile sections" className="flex flex-wrap gap-2">
            {[
              ['#details', 'Details'],
              ['#collaborate', 'Study Buddy'],
              ['#customise', 'Card Studio'],
              ['#data', 'Your data'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-9 items-center rounded-full border border-border-strong bg-card px-3 text-xs font-medium text-text-strong hover:border-text-muted"
              >
                {label}
              </a>
            ))}
          </nav>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-8">
          <Panel id="details" tone="blue" title="Identity, Study Buddy and privacy" className="scroll-mt-20">
            <AdminForm framed={false} action={saveProfile} submitLabel="Save profile">
              <TextField name="displayName" label="Name" defaultValue={profile.displayName} />
              <TextField name="handle" label="Handle" defaultValue={profile.handle} help="Lowercase letters, numbers and hyphens. Changing it changes your profile link." />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="programme" label="Programme" defaultValue={profile.programme} />
                <SelectField
                  name="level"
                  label="Level"
                  defaultValue={profile.level ?? ''}
                  options={[{ value: '', label: 'Prefer not to say' }, ...LEVELS_OF_STUDY.map((l) => ({ value: l, label: l }))]}
                />
              </div>
              <TextField name="department" label="Department" defaultValue={profile.department} />
              <TextArea name="bio" label="Short bio" defaultValue={profile.bio} help="Up to 280 characters." />
              <InterestsField selected={profile.interests} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="githubUrl" label="GitHub" defaultValue={profile.githubUrl} />
                <TextField name="linkedinUrl" label="LinkedIn" defaultValue={profile.linkedinUrl} />
              </div>

              <div id="collaborate" className="scroll-mt-20 border-t border-border pt-5">
                <p className="type-label mb-3 text-lime">Study Buddy / Collaborator Finder</p>
                <div className="flex flex-col gap-4">
                  <CheckboxField
                    name="openToCollaborate"
                    label="Show that I am open to collaborate"
                    help="When your profile visibility is set to Members or Public, teammates can find you in the community directory."
                    defaultChecked={profile.openToCollaborate}
                  />
                  <SelectField
                    name="collabFocus"
                    label="Study or build focus"
                    defaultValue={profile.collabFocus ?? ''}
                    options={[{ value: '', label: 'Any topic' }, ...COLLAB_TOPICS.map((t) => ({ value: t, label: t }))]}
                  />
                  <TextArea
                    name="collabNote"
                    label="Collaboration note"
                    defaultValue={profile.collabNote}
                    help="Optional, up to 160 characters. Mention what you want to build or revise together."
                  />
                </div>
              </div>

              <div className="border-t border-border pt-5">
                <p className="type-label mb-3 text-text-muted">Visibility and leaderboards</p>
                <div className="flex flex-col gap-4">
                  <SelectField name="visibility" label="Who can see your profile" defaultValue={profile.visibility} options={VISIBILITY} />
                  <CheckboxField name="showOnLeaderboards" label="Show my name on challenge leaderboards" defaultChecked={profile.showOnLeaderboards} />
                  <CheckboxField
                    name="allowIndexing"
                    label="Let search engines list my public profile"
                    help="Only applies when your profile is public. Off by default."
                    defaultChecked={profile.allowIndexing}
                  />
                </div>
              </div>
            </AdminForm>
          </Panel>

          <Panel id="data" title="Your data" className="scroll-mt-20">
            <DataControls handle={profile.handle} />
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <BuilderPass
            displayName={profile.displayName}
            handle={profile.handle}
            programme={profile.programme}
            levelOfStudy={profile.level}
            bannerKey={profile.bannerKey}
            accentKey={profile.accentKey}
            frameKey={profile.frameKey}
            titleLabel={optionLabel('TITLE', profile.titleKey)}
            level={record.level.level}
            xp={record.xp}
            sessionsCount={record.counts.sessions}
            projectsCount={record.counts.approvedProjects}
            qrDataUrl={qrDataUrl}
            shareUrl={shareUrl}
            openToCollaborate={profile.openToCollaborate}
            collabFocus={profile.collabFocus}
            showActions
          />

          {profile.visibility === 'PUBLIC' && (
            <Link
              href={`/builders/${profile.handle}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-border-strong bg-card px-4 text-sm font-medium text-text-strong hover:border-text-muted"
            >
              <span>View your public profile</span>
              <ExternalLink size={15} aria-hidden />
            </Link>
          )}

          <Panel tone="purple" title="Customise card" className="scroll-mt-20">
            <div id="customise" className="flex flex-col gap-6">
              {CUSTOM.map(({ kind, field, title }) => {
                const keys = ownedKeys(kind, owned);
                const options = OPTIONS[kind].filter((o) => keys.has(o.key));
                const locked = OPTIONS[kind].length - options.length;
                return (
                  <div key={kind}>
                    <p className="type-label text-text-muted">{title}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {kind === 'TITLE' && (
                        <form action={applyCustomisation.bind(null, kind, '')}>
                          <button
                            type="submit"
                            aria-pressed={profile.titleKey === null}
                            className={`min-h-10 rounded-sm border px-3.5 text-sm font-medium transition-colors ${
                              profile.titleKey === null ? 'border-lime bg-lime/10 text-lime' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
                            }`}
                          >
                            None
                          </button>
                        </form>
                      )}
                      {options.map((option) => {
                        const on = profile[field] === option.key;
                        const accentClass = ACCENT_CLASSES[option.key];
                        return (
                          <form key={option.key} action={applyCustomisation.bind(null, kind, option.key)}>
                            <button
                              type="submit"
                              aria-pressed={on}
                              className={`inline-flex min-h-10 items-center gap-2 rounded-sm border px-3 text-sm font-medium transition-colors ${
                                on ? 'border-lime bg-lime/10 text-lime' : 'border-border-strong bg-bg text-text-muted hover:text-text-strong'
                              }`}
                            >
                              {kind === 'BANNER' && <span aria-hidden="true" className={`banner-${option.key} h-4 w-6 rounded-xs border border-border-strong`} />}
                              {kind === 'ACCENT' && accentClass && <span aria-hidden="true" className={`size-3 rounded-full ${accentClass.bg}`} />}
                              {kind === 'FRAME' && <Avatar name={profile.displayName} accent={profile.accentKey} frame={option.key} size="sm" />}
                              <span>{option.label}</span>
                            </button>
                          </form>
                        );
                      })}
                    </div>
                    {locked > 0 && (
                      <p className="mt-2 text-xs text-text-muted">
                        {locked} more available in{' '}
                        <Link href="/builder/rewards" className="text-text-strong underline underline-offset-4">
                          rewards
                        </Link>
                        .
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
