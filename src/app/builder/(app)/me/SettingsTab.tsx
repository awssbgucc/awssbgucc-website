import Link from 'next/link';
import { AdminForm } from '@/components/admin/AdminForm';
import { CheckboxField, SelectField, TextArea, TextField } from '@/components/admin/fields';
import { SignOutButton } from '@/components/admin/SignOutButton';
import { InterestsField } from '@/components/builder/InterestsField';
import { SectionHead } from '@/components/builder/ui';
import { ThemeSelector } from '@/components/ui/ThemeSelector';
import type { MemberProfile } from '@/generated/prisma/client';
import { LEVELS_OF_STUDY } from '@/lib/platform/customise';
import { COLLAB_TOPICS } from '@/lib/platform/roadmaps';
import { saveProfile } from '../../actions/profile';
import { DataControls } from './DataControls';

const VISIBILITY = [
  { value: 'MEMBERS', label: 'Signed-in members' },
  { value: 'PUBLIC', label: 'Anyone, on a public profile page' },
  { value: 'PRIVATE', label: 'Only me and the core team' },
];

const LINK = 'inline-flex min-h-11 items-center border border-border-strong px-4 text-sm font-medium text-text-strong hover:border-text-strong';

export function SettingsTab({ profile, email, isAdmin }: { profile: MemberProfile; email: string; isAdmin: boolean }) {
  return (
    <div className="flex max-w-[680px] flex-col gap-12">
      <section aria-labelledby="profile-title">
        <SectionHead id="profile-title" title="Profile" />
        <p className="mt-4 mb-5 text-sm text-text-muted">Signed in as {email}. Other members never see your email.</p>
        <AdminForm framed={false} action={saveProfile} submitLabel="Save">
          <TextField name="displayName" label="Name" defaultValue={profile.displayName} />
          <TextField name="handle" label="Handle" defaultValue={profile.handle} help="Lowercase letters, numbers and hyphens. Changing it changes your profile link." />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <TextField name="programme" label="Programme" defaultValue={profile.programme} />
            <SelectField name="level" label="Level" defaultValue={profile.level ?? ''} options={[{ value: '', label: 'Prefer not to say' }, ...LEVELS_OF_STUDY.map((l) => ({ value: l, label: l }))]} />
          </div>
          <TextField name="department" label="Department" defaultValue={profile.department} />
          <TextArea name="bio" label="Short bio" defaultValue={profile.bio} help="Up to 280 characters." />
          <InterestsField selected={profile.interests} />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <TextField name="githubUrl" label="GitHub" defaultValue={profile.githubUrl} />
            <TextField name="linkedinUrl" label="LinkedIn" defaultValue={profile.linkedinUrl} />
          </div>

          <div id="privacy" className="scroll-mt-20 border-t border-border pt-5">
            <p className="mb-4 font-display text-sm font-medium tracking-[0.08em] text-text-strong uppercase">Privacy</p>
            <div className="flex flex-col gap-4">
              <SelectField name="visibility" label="Who can see your profile" defaultValue={profile.visibility} options={VISIBILITY} />
              <CheckboxField name="showOnLeaderboards" label="Show my name on the monthly board and challenge leaderboards" defaultChecked={profile.showOnLeaderboards} />
              <CheckboxField
                name="openToCollaborate"
                label="Show that I am open to collaborate"
                help="Members see this in Build, People, when your profile is visible to them."
                defaultChecked={profile.openToCollaborate}
              />
              <SelectField name="collabFocus" label="Focus" defaultValue={profile.collabFocus ?? ''} options={[{ value: '', label: 'Any topic' }, ...COLLAB_TOPICS.map((t) => ({ value: t, label: t }))]} />
              <TextArea name="collabNote" label="What you want to build or study together" defaultValue={profile.collabNote} help="Optional, up to 160 characters." />
              <CheckboxField name="allowIndexing" label="Let search engines list my public profile" help="Only applies when your profile is public. Off by default." defaultChecked={profile.allowIndexing} />
            </div>
          </div>
        </AdminForm>
        {profile.visibility === 'PUBLIC' && (
          <p className="mt-4 text-sm">
            <Link href={`/builders/${profile.handle}`} className="text-text-muted underline underline-offset-4 hover:text-text-strong">
              See your public profile
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="look-title">
        <SectionHead id="look-title" title="Appearance" />
        <ThemeSelector labelled className="mt-4" />
      </section>

      <section id="data" aria-labelledby="data-title" className="scroll-mt-20">
        <SectionHead id="data-title" title="Your data" />
        <div className="mt-5">
          <DataControls handle={profile.handle} />
        </div>
      </section>

      <section aria-labelledby="out-title" className="flex flex-wrap items-center gap-3 border-t border-border-strong pt-6">
        <h2 id="out-title" className="sr-only">
          Account
        </h2>
        {isAdmin && (
          <Link href="/admin" className={LINK}>
            Admin dashboard
          </Link>
        )}
        <SignOutButton to="/sign-in" />
      </section>
    </div>
  );
}
