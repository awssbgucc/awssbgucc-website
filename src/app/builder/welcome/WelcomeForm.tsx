'use client';

import { ArrowLeft, ArrowRight, Check, Eye, Globe, Lock, Sparkles, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Avatar } from '@/components/ui/Avatar';
import { BrandMark } from '@/components/ui/BrandMark';
import { AppearanceRow, ThemeSelector } from '@/components/ui/ThemeSelector';
import type { FormState } from '@/lib/admin/forms';
import { INTERESTS, LEVELS_OF_STUDY } from '@/lib/platform/customise';
import { completeOnboarding } from '../actions/profile';

const STEPS = [
  { title: 'About you', why: 'Your name, handle and programme personalise your Builder Pass and help the team plan campus sessions.' },
  { title: 'Your interests', why: 'Pick up to six cloud and AI topics so your dashboard surfaces relevant labs and challenges.' },
  { title: 'Privacy', why: 'Control who can find your profile in the community directory. You can change this anytime.' },
];

const FIELD_STEP: Record<string, number> = {
  displayName: 0,
  handle: 0,
  programme: 0,
  level: 0,
  department: 0,
  bio: 1,
  githubUrl: 1,
  linkedinUrl: 1,
  visibility: 2,
  referralCode: 2,
  acceptPrivacy: 2,
};

const INPUT = 'w-full min-h-11 rounded-sm border border-input-border bg-input px-3 py-2 text-base text-text-strong placeholder:text-text-faint focus:border-focus focus:outline-none aria-[invalid=true]:border-danger';

function Field({ id, label, help, error, children }: { id: string; label: string; help?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text-strong">
        {label}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-text-muted sm:text-sm">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-60"
    >
      <span>{pending ? 'Setting up' : 'Finish and open the portal'}</span>
      <ArrowRight size={16} aria-hidden />
    </button>
  );
}

export function WelcomeForm({ name, handle: initialHandle, email, initialReferral = '' }: { name: string; handle: string; email: string; initialReferral?: string }) {
  const [state, action] = useActionState<FormState, FormData>(completeOnboarding, {});
  const [step, setStep] = useState(0);
  const fieldsets = useRef<(HTMLFieldSetElement | null)[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  const [displayName, setDisplayName] = useState(() => state.values?.displayName ?? name);
  const [handle, setHandle] = useState(() => state.values?.handle ?? initialHandle);
  const [programme, setProgramme] = useState(() => state.values?.programme ?? '');
  const [level, setLevel] = useState(() => state.values?.level ?? '');
  const [department, setDepartment] = useState(() => state.values?.department ?? '');
  const [bio, setBio] = useState(() => state.values?.bio ?? '');
  const [githubUrl, setGithubUrl] = useState(() => state.values?.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(() => state.values?.linkedinUrl ?? '');
  const [pickedInterests, setPickedInterests] = useState<string[]>(() => (state.values?.interests ? state.values.interests.split('|').filter(Boolean) : []));
  const [visibility, setVisibility] = useState(() => state.values?.visibility ?? 'PRIVATE');
  const [showOnLeaderboards, setShowOnLeaderboards] = useState(() => state.values?.showOnLeaderboards === 'on');
  const [referralCode, setReferralCode] = useState(() => state.values?.referralCode ?? initialReferral);

  const err = (key: string) => state.errors?.[key];
  const describe = (key: string, help = false) => [help && `${key}-help`, err(key) && `${key}-error`].filter(Boolean).join(' ') || undefined;

  useEffect(() => {
    const first = Object.keys(state.errors ?? {})[0];
    if (first !== undefined) setStep(FIELD_STEP[first] ?? 0);
  }, [state.errors]);

  useEffect(() => heading.current?.focus(), [step]);

  function next() {
    const current = fieldsets.current[step];
    if (current && ![...current.querySelectorAll('input, select, textarea')].every((el) => (el as HTMLInputElement).reportValidity())) return;
    setStep(Math.min(step + 1, STEPS.length - 1));
  }

  function toggleInterest(item: string) {
    setPickedInterests((prev) => {
      if (prev.includes(item)) return prev.filter((x) => x !== item);
      if (prev.length >= 6) return prev;
      return [...prev, item];
    });
  }

  const previewName = displayName.trim() || name || 'New Builder';
  const previewHandle = (handle.trim() || initialHandle || 'builder').toLowerCase();

  return (
    <div className="min-h-dvh bg-bg-alt">
      <div className="portal-step-strip" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="mx-auto grid min-h-[calc(100dvh-4px)] max-w-[1200px] lg:grid-cols-[360px_1fr]">
        <aside className="hidden flex-col justify-between border-r border-border bg-bg px-7 py-10 lg:flex">
          <div>
            <BrandMark href="/" label="Builder Setup" compact />
            <p className="mt-3 truncate font-display text-xs text-text-muted">Signed in as {email}</p>

            {/* Stepper */}
            <ol className="mt-8 flex flex-col gap-4">
              {STEPS.map((s, index) => {
                const done = index < step;
                const current = index === step;
                return (
                  <li
                    key={s.title}
                    aria-current={current ? 'step' : undefined}
                    className={`rounded-md border p-3.5 transition-colors ${current ? 'border-lime/60 bg-card' : done ? 'border-border-strong bg-card/50' : 'border-border opacity-70'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`type-label ${current || done ? 'text-lime' : 'text-text-muted'}`}>Step {index + 1}</span>
                      {done && <Check size={14} aria-hidden className="text-lime" />}
                    </div>
                    <p className={`mt-1 font-semibold ${current ? 'text-text-strong' : 'text-text-muted'}`}>{s.title}</p>
                    {current && <p className="mt-1.5 text-xs leading-relaxed text-text-muted">{s.why}</p>}
                  </li>
                );
              })}
            </ol>

            {/* Live Builder Card preview */}
            <div className="mt-8">
              <p className="type-label mb-2 text-text-muted">Live pass preview</p>
              <div className="builder-pass">
                <div className="banner-grid h-14 border-b border-border px-3 pt-2" aria-hidden="true">
                  <span className="rounded-sm bg-bg/85 px-1.5 py-0.5 font-display text-[10px] text-lime">Lv 1</span>
                </div>
                <div className="-mt-6 px-4 pb-4">
                  <Avatar name={previewName} accent="lime" frame="none" size="md" />
                  <p className="mt-2 truncate font-semibold text-text-strong">{previewName}</p>
                  <p className="truncate font-display text-xs text-text-muted">@{previewHandle}</p>
                  {(programme || level) && (
                    <p className="mt-1 truncate text-xs text-text-muted">{[programme, level].filter(Boolean).join(' · ')}</p>
                  )}
                  {pickedInterests.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {pickedInterests.slice(0, 3).map((item) => (
                        <span key={item} className="border border-lime/40 bg-lime/10 px-2 py-0.5 text-[11px] font-medium text-lime">
                          {item}
                        </span>
                      ))}
                      {pickedInterests.length > 3 && (
                        <span className="border border-border-strong px-2 py-0.5 text-[11px] text-text-muted">+{pickedInterests.length - 3}</span>
                      )}
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-2.5 font-display text-[11px] text-text-muted">
                    <Eye size={12} aria-hidden />
                    <span>{visibility === 'PUBLIC' ? 'Public profile' : visibility === 'MEMBERS' ? 'Members directory' : 'Private record'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <AppearanceRow />
          </div>
        </aside>

        {/* Clean mobile header placed after desktop sidebar in DOM so desktop ThemeSelector comes first */}
        <div className="order-first border-b border-border bg-bg px-5 py-4 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <BrandMark href="/" label="Setup" compact />
            <ThemeSelector />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="type-label text-lime">
              Step {step + 1} of {STEPS.length}
            </p>
            <p className="truncate font-display text-xs text-text-muted">{email}</p>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
            {STEPS.map((s, idx) => (
              <div key={s.title} className={`h-1.5 transition-colors ${idx <= step ? 'bg-lime' : 'bg-card-raised'}`} />
            ))}
          </div>
        </div>

        <form action={action} className="flex flex-col justify-center px-5 py-7 sm:px-8 lg:px-14 lg:py-12">
          <div className="portal-hero-card mx-auto w-full max-w-[660px] p-5 sm:p-8">
            <p className="type-label text-text-muted">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 ref={heading} tabIndex={-1} className="type-section mt-1 text-text-strong outline-none">
              {STEPS[step].title}
            </h1>
            <p className="mt-2 max-w-[56ch] text-sm text-text-muted lg:hidden">{STEPS[step].why}</p>

            {/* Step 1: About you */}
            <fieldset ref={(el) => { fieldsets.current[0] = el; }} hidden={step !== 0} className="step-in mt-6 flex flex-col gap-5">
              <legend className="sr-only">About you</legend>

              <Field id="displayName" label="Your name" error={err('displayName')}>
                <input
                  id="displayName"
                  name="displayName"
                  required
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoComplete="name"
                  aria-invalid={!!err('displayName')}
                  aria-describedby={describe('displayName')}
                  className={INPUT}
                />
              </Field>

              <Field
                id="handle"
                label="Handle"
                help={`Public profile link: /builders/@${previewHandle}. Lowercase letters, numbers and hyphens only.`}
                error={err('handle')}
              >
                <div className="flex items-center rounded-sm border border-input-border bg-input focus-within:border-focus">
                  <span className="border-r border-border px-3 py-2.5 font-display text-sm text-text-muted" aria-hidden="true">
                    @
                  </span>
                  <input
                    id="handle"
                    name="handle"
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[a-z0-9][a-z0-9\-]{1,28}[a-z0-9]"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.toLowerCase())}
                    aria-invalid={!!err('handle')}
                    aria-describedby={describe('handle', true)}
                    className="min-h-11 w-full bg-transparent px-3 py-2 font-display text-base text-text-strong focus:outline-none"
                  />
                </div>
              </Field>

              <Field id="programme" label="Programme" help="For example, BSc Computer Science (optional)." error={err('programme')}>
                <input
                  id="programme"
                  name="programme"
                  maxLength={80}
                  value={programme}
                  onChange={(e) => setProgramme(e.target.value)}
                  placeholder="BSc Computer Science"
                  aria-describedby={describe('programme', true)}
                  className={INPUT}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="level" label="Level" error={err('level')}>
                  <select id="level" name="level" value={level} onChange={(e) => setLevel(e.target.value)} className={INPUT}>
                    <option value="">Prefer not to say</option>
                    {LEVELS_OF_STUDY.map((lvl) => (
                      <option key={lvl}>{lvl}</option>
                    ))}
                  </select>
                </Field>
                <Field id="department" label="Department" error={err('department')}>
                  <input
                    id="department"
                    name="department"
                    maxLength={80}
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Optional"
                    className={INPUT}
                  />
                </Field>
              </div>
            </fieldset>

            {/* Step 2: Your interests & links */}
            <fieldset ref={(el) => { fieldsets.current[1] = el; }} hidden={step !== 1} className="step-in mt-6 flex flex-col gap-5">
              <legend className="sr-only">Your interests</legend>

              <div role="group" aria-labelledby="interests-label">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p id="interests-label" className="text-sm font-medium text-text-strong">
                    Interests
                  </p>
                  <span className={`font-display text-xs ${pickedInterests.length >= 6 ? 'text-lime' : 'text-text-muted'}`}>
                    {pickedInterests.length} / 6 selected
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((interest) => {
                    const checked = pickedInterests.includes(interest);
                    const capped = !checked && pickedInterests.length >= 6;
                    return (
                      <label key={interest} className={capped ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}>
                        <input
                          type="checkbox"
                          name="interests"
                          value={interest}
                          checked={checked}
                          disabled={capped}
                          onChange={() => toggleInterest(interest)}
                          className="peer sr-only"
                        />
                        <span className="inline-flex min-h-10 items-center border border-border-strong bg-bg px-3.5 text-sm font-medium text-text-muted transition-colors duration-150 ease-brand peer-checked:border-lime peer-checked:bg-lime/10 peer-checked:text-lime peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:text-text-strong">
                          {interest}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-4">
                  <label htmlFor="bio" className="text-sm font-medium text-text-strong">
                    Short bio <span className="text-xs font-normal text-text-muted">(optional)</span>
                  </label>
                  <span className="font-display text-xs text-text-muted">{bio.length} / 280</span>
                </div>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  maxLength={280}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="What are you building or learning on AWS?"
                  aria-describedby={describe('bio', true)}
                  className={INPUT}
                />
                {err('bio') && (
                  <p id="bio-error" className="mt-1.5 text-sm font-medium text-danger">
                    {err('bio')}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="githubUrl" label="GitHub" help="Optional." error={err('githubUrl')}>
                  <input
                    id="githubUrl"
                    name="githubUrl"
                    type="url"
                    inputMode="url"
                    placeholder="https://github.com/your-name"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    aria-invalid={!!err('githubUrl')}
                    aria-describedby={describe('githubUrl', true)}
                    className={INPUT}
                  />
                </Field>
                <Field id="linkedinUrl" label="LinkedIn" help="Optional." error={err('linkedinUrl')}>
                  <input
                    id="linkedinUrl"
                    name="linkedinUrl"
                    type="url"
                    inputMode="url"
                    placeholder="https://www.linkedin.com/in/your-name"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    aria-invalid={!!err('linkedinUrl')}
                    aria-describedby={describe('linkedinUrl', true)}
                    className={INPUT}
                  />
                </Field>
              </div>
            </fieldset>

            {/* Step 3: Privacy & Referral */}
            <fieldset ref={(el) => { fieldsets.current[2] = el; }} hidden={step !== 2} className="step-in mt-6 flex flex-col gap-5">
              <legend className="sr-only">Privacy</legend>

              <div role="radiogroup" aria-labelledby="visibility-label" className="flex flex-col gap-2.5">
                <p id="visibility-label" className="text-sm font-medium text-text-strong">
                  Who can see your profile
                </p>
                {[
                  { value: 'PRIVATE', label: 'Only me and the core team', help: 'The default. You still get a full record.', icon: Lock },
                  { value: 'MEMBERS', label: 'Signed-in members', help: 'Appear in the member directory, by name and interests.', icon: Users },
                  { value: 'PUBLIC', label: 'Anyone', help: 'A public profile page with your approved projects and achievements.', icon: Globe },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const checked = visibility === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex cursor-pointer items-start gap-3.5 rounded-md border p-3.5 transition-colors ${checked ? 'border-lime bg-lime/8' : 'border-border-strong bg-bg hover:border-text-muted'}`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        value={opt.value}
                        checked={checked}
                        onChange={() => setVisibility(opt.value)}
                        className="mt-1 size-4 accent-text-strong"
                      />
                      <Icon size={18} aria-hidden className={`mt-0.5 shrink-0 ${checked ? 'text-lime' : 'text-text-muted'}`} />
                      <span>
                        <span className="block font-medium text-text-strong">{opt.label}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-text-muted sm:text-sm">{opt.help}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border-strong bg-bg px-4 py-3 text-sm font-medium text-text-strong">
                <input
                  type="checkbox"
                  name="showOnLeaderboards"
                  checked={showOnLeaderboards}
                  onChange={(e) => setShowOnLeaderboards(e.target.checked)}
                  className="size-5 shrink-0 accent-text-strong"
                />
                <Trophy size={16} aria-hidden className="shrink-0 text-text-muted" />
                <span>Show my name on challenge leaderboards</span>
              </label>

              <Field
                id="referralCode"
                label="Referral code"
                help="Optional. If another member invited you, enter their code. They receive credit once you attend your first session."
                error={err('referralCode')}
              >
                <div className="flex items-center rounded-sm border border-input-border bg-input focus-within:border-focus">
                  <Sparkles size={16} aria-hidden className="ml-3 shrink-0 text-text-muted" />
                  <input
                    id="referralCode"
                    name="referralCode"
                    maxLength={20}
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="e.g. SBGUCC26"
                    aria-invalid={!!err('referralCode')}
                    aria-describedby={describe('referralCode', true)}
                    className="min-h-11 w-full bg-transparent px-3 py-2 font-display text-base text-text-strong uppercase placeholder:normal-case focus:outline-none"
                  />
                </div>
              </Field>

              <div className="rounded-md border border-border-strong bg-bg p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm font-medium text-text-strong">
                  <input
                    type="checkbox"
                    name="acceptPrivacy"
                    required
                    className="mt-0.5 size-5 shrink-0 accent-text-strong"
                    aria-invalid={!!err('acceptPrivacy')}
                    aria-describedby={err('acceptPrivacy') ? 'acceptPrivacy-error' : undefined}
                  />
                  <span>
                    I have read the{' '}
                    <Link href="/privacy" target="_blank" className="underline underline-offset-4">
                      privacy notice
                    </Link>{' '}
                    and agree to the{' '}
                    <Link href="/code-of-conduct" target="_blank" className="underline underline-offset-4">
                      code of conduct
                    </Link>
                    .
                  </span>
                </label>
                {err('acceptPrivacy') && (
                  <p id="acceptPrivacy-error" className="mt-2 text-sm font-medium text-danger">
                    {err('acceptPrivacy')}
                  </p>
                )}
              </div>
            </fieldset>

            {state.message && (
              <p role="alert" className="mt-5 rounded-sm border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                {state.message}
              </p>
            )}
            {state.errors && (
              <p role="alert" className="mt-5 text-sm font-medium text-danger">
                Check the highlighted field.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-sm font-medium text-text-strong hover:border-text-muted"
                  >
                    <ArrowLeft size={15} aria-hidden />
                    <span>Back</span>
                  </button>
                )}
              </div>
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90"
                >
                  <span>Continue</span>
                  <ArrowRight size={16} aria-hidden />
                </button>
              ) : (
                <Submit />
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
