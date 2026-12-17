'use client';

import { AlertCircle, Check, ChevronDown, Pencil, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  COMMUNITY_LABELS,
  EMPTY_APPLICATION,
  LIMITS,
  NONE_YET,
  OTHER,
  SCD_COMMUNITY,
  SCD_HEARD_FROM,
  SCD_LEVELS,
  SCD_MEDIA_TEAM,
  SCD_RESIDENCES,
  SCD_SKILLS,
  SCD_STEPS,
  SCD_TECH_AREAS,
  SCD_TECH_TEAM,
  charCount,
  errorsForStep,
  formatWhatsApp,
  normaliseEmail,
  normaliseLink,
  normaliseLinkedIn,
  normaliseWhatsApp,
  oneLine,
  toggleChoice,
  validateApplication,
  type ScdApplicationInput,
  type ScdCommunityChannel,
  type ScdErrors,
  type ScdStepId,
} from '@/lib/validation/scd-volunteer';

export type ApplyTeam = { slug: string; name: string; summary: string };

type Props = {
  teams: ApplyTeam[];
  programmes: readonly string[];
  links: { meetup: string; whatsapp: string | null; linkedin: string | null; instagram: string | null };
  contactEmail: string;
  facts: { target: number; teamCount: number; day: string; closes: string; selection: string; minutes: string };
  codeOfConductHref: string;
  privacyHref: string;
  /** The form is off for the public: only organisers see it, to test it. */
  testMode: boolean;
  /** A team picked on the volunteers page, filled in as the first choice. */
  initialFirst: string | null;
};

type Screen = 'intro' | ScdStepId | 'review' | 'done';
type Field = keyof ScdApplicationInput;

const SCREENS: Screen[] = ['intro', ...SCD_STEPS.map((s) => s.id), 'review', 'done'];
const PROGRESS: Screen[] = [...SCD_STEPS.map((s) => s.id), 'review'];
const TONES = ['blue', 'orange', 'green', 'purple', 'pink', 'blue', 'orange'] as const;
const TEAM_TONES = ['orange', 'blue', 'purple', 'pink', 'green'] as const;
const STORAGE_KEY = 'scd-volunteer-application-v1';
const OTHER_LABEL = 'Other, not listed';

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

function makeKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}${Math.random().toString(36).slice(2, 12)}`;
}

function without(errors: ScdErrors, key: string): ScdErrors {
  const next = { ...errors };
  delete next[key];
  return next;
}

function stepOf(field: string): ScdStepId | null {
  const key = field.split('.')[0];
  return SCD_STEPS.find((s) => (s.fields as readonly string[]).includes(key))?.id ?? null;
}

function describe(...ids: (string | false | null | undefined)[]) {
  const list = ids.filter(Boolean).join(' ');
  return list || undefined;
}

type Saved = { answers: ScdApplicationInput; screen: Screen; key: string; startedAt: number; checked: ScdStepId[] };

/**
 * The AWS Student Community Day volunteer application, one screen at a time: an introduction, the six sections of the
 * form, a review, then the confirmation. Answers are checked by the same rules the server uses
 * (lib/validation/scd-volunteer.ts) and kept in this browser tab until the application is saved, so a reload or a
 * failed submission loses nothing.
 */
export function ScdApplyForm({ teams, programmes, links, contactEmail, facts, codeOfConductHref, privacyHref, testMode, initialFirst }: Props) {
  const [screen, setScreen] = useState<Screen>('intro');
  const [answers, setAnswers] = useState<ScdApplicationInput>(() => ({ ...EMPTY_APPLICATION, firstChoice: initialFirst ?? '' }));
  const [checked, setChecked] = useState<Set<ScdStepId>>(new Set());
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [serverErrors, setServerErrors] = useState<ScdErrors>({});
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending'>('idle');
  const [notice, setNotice] = useState<string | null>(null);
  const [website, setWebsite] = useState('');
  const [savedMeetup, setSavedMeetup] = useState<string | null>(null);
  const session = useRef({ key: '', startedAt: 0 });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const moved = useRef(false);

  const channels = useMemo(
    () => SCD_COMMUNITY.map((c) => c.value).filter((value) => Boolean(links[value])) as ScdCommunityChannel[],
    [links],
  );
  const ctx = useMemo(() => ({ teams, programmes, channels }), [teams, programmes, channels]);
  const live = useMemo(() => validateApplication(answers, ctx).errors, [answers, ctx]);

  // Pick up an application started earlier in this tab.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Saved;
        if (saved?.answers && SCREENS.includes(saved.screen) && saved.screen !== 'done') {
          setAnswers({ ...EMPTY_APPLICATION, ...saved.answers });
          setScreen(saved.screen);
          setChecked(new Set(saved.checked ?? []));
          session.current = { key: saved.key, startedAt: saved.startedAt };
        }
      }
    } catch {
      // A broken or blocked store only means starting fresh.
    }
    if (!session.current.key) session.current = { key: makeKey(), startedAt: Date.now() };
    restored.current = true;
  }, []);

  useEffect(() => {
    if (!restored.current || screen === 'done') return;
    try {
      const saved: Saved = { answers, screen, key: session.current.key, startedAt: session.current.startedAt, checked: [...checked] };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Private browsing can refuse storage; the form still works without it.
    }
  }, [answers, screen, checked]);

  // Each new screen starts at its heading, for sight and for screen readers.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const top = topRef.current;
    if (top) {
      const y = top.getBoundingClientRect().top + window.scrollY - 88;
      if (window.scrollY > y) window.scrollTo({ top: y });
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [screen]);

  function go(next: Screen) {
    moved.current = true;
    setNotice(null);
    setScreen(next);
  }

  function update<K extends Field>(field: K, value: ScdApplicationInput[K]) {
    setAnswers((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'firstChoice' && value === prev.secondChoice) next.secondChoice = '';
      return next;
    });
    if (serverErrors[field]) setServerErrors((prev) => without(prev, field));
  }

  const blur = (key: string) => () => setTouched((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));

  function errorFor(key: string): string | null {
    if (serverErrors[key]) return serverErrors[key] ?? null;
    const step = stepOf(key);
    const base = key.split('.')[0] as Field;
    const value = key.includes('.') ? answers.portfolio[Number(key.split('.')[1])] : answers[base];
    const filled = typeof value === 'string' ? value.trim() !== '' : false;
    if ((step && checked.has(step)) || (touched.has(key) && filled)) return live[key] ?? null;
    return null;
  }

  function focusFirst(errors: ScdErrors, step: ScdStepId) {
    const fields = SCD_STEPS.find((s) => s.id === step)?.fields ?? [];
    const keys = Object.keys(errors).sort((a, b) => fields.indexOf(a.split('.')[0] as never) - fields.indexOf(b.split('.')[0] as never));
    const first = keys[0];
    if (!first) return;
    // After the screen has rendered and its heading has taken focus, so the first wrong answer keeps it.
    window.setTimeout(() => {
      const box = document.getElementById(`q-${first.replace('.', '-')}`);
      const target = box?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea, button');
      box?.scrollIntoView({ block: 'center' });
      target?.focus({ preventScroll: true });
    }, 60);
  }

  function next() {
    if (screen === 'intro') return go(SCD_STEPS[0].id);
    const step = screen as ScdStepId;
    setChecked((prev) => new Set(prev).add(step));
    const stepErrors = { ...errorsForStep(live, step), ...errorsForStep(serverErrors, step) };
    if (Object.keys(stepErrors).length > 0) {
      setNotice(`${Object.keys(stepErrors).length === 1 ? 'One answer needs' : `${Object.keys(stepErrors).length} answers need`} attention before you go on.`);
      focusFirst(stepErrors, step);
      return;
    }
    if (editing) {
      setEditing(false);
      return go('review');
    }
    go(SCREENS[SCREENS.indexOf(step) + 1]);
  }

  function back() {
    if (editing) {
      setEditing(false);
      return go('review');
    }
    go(SCREENS[Math.max(0, SCREENS.indexOf(screen) - 1)]);
  }

  function edit(step: ScdStepId) {
    setEditing(true);
    go(step);
  }

  async function submit() {
    if (status === 'sending') return;
    const all = validateApplication(answers, ctx);
    if (!all.data) {
      const firstStep = SCD_STEPS.find((s) => Object.keys(errorsForStep(all.errors, s.id)).length > 0);
      setChecked(new Set(SCD_STEPS.map((s) => s.id)));
      if (firstStep) {
        setEditing(true);
        go(firstStep.id);
        focusFirst(errorsForStep(all.errors, firstStep.id), firstStep.id);
      }
      return;
    }
    setStatus('sending');
    setNotice(null);
    try {
      const response = await fetch('/api/scd-volunteers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionKey: session.current.key,
          elapsedMs: Math.max(0, Date.now() - session.current.startedAt),
          website,
          answers,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; meetup?: string; message?: string; errors?: ScdErrors };
      if (response.ok && body.ok) {
        try {
          window.sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          // Nothing to clear.
        }
        setSavedMeetup(body.meetup ?? all.data.meetup);
        go('done');
        return;
      }
      if (body.errors && Object.keys(body.errors).length > 0) {
        setServerErrors(body.errors);
        const firstStep = SCD_STEPS.find((s) => Object.keys(errorsForStep(body.errors ?? {}, s.id)).length > 0);
        if (firstStep) {
          setEditing(true);
          go(firstStep.id);
          focusFirst(errorsForStep(body.errors, firstStep.id), firstStep.id);
          window.setTimeout(() => setNotice(body.message ?? 'Check the highlighted answer and try again.'), 0);
          return;
        }
      }
      setNotice(body.message ?? 'We could not save your application just now. Your answers are still here: try again in a moment.');
    } catch {
      setNotice('Your connection dropped before the application was saved. Your answers are still here: try again when you are back online.');
    } finally {
      setStatus('idle');
    }
  }

  const stepIndex = PROGRESS.indexOf(screen);
  const asksMeetupName = answers.meetupMember === 'yes' || (answers.meetupMember === 'no' && answers.meetupJoined === 'yes');
  const stepMeta = SCD_STEPS.find((s) => s.id === screen);
  const picked = [answers.firstChoice, answers.secondChoice];
  const teamName = (slug: string) => teams.find((t) => t.slug === slug)?.name ?? '';
  const q = (key: string) => ({ id: key.replace('.', '-'), error: errorFor(key) });

  return (
    <div className="scd-apply" ref={topRef}>
      {testMode && (
        <p className="scd-apply-test" role="note">
          <b>Test mode.</b> The form is switched off, so only organisers can see it. Applications sent from here are saved: delete them from the dashboard after testing.
        </p>
      )}

      {stepIndex >= 0 && (
        <div className="scd-apply-progress">
          <p className="scd-apply-count">
            Step {stepIndex + 1} of {PROGRESS.length}
          </p>
          <ol aria-label="Application progress">
            {PROGRESS.map((item, index) => {
              const title = item === 'review' ? 'Review' : SCD_STEPS[index].title;
              return (
                <li
                  key={item}
                  className={`tone-${TONES[index]}${index < stepIndex ? ' is-done' : ''}${index === stepIndex ? ' is-current' : ''}`}
                  aria-current={index === stepIndex ? 'step' : undefined}
                >
                  <span className="sr-only">
                    {title}
                    {index < stepIndex ? ', done' : index === stepIndex ? ', current step' : ''}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className={`scd-apply-card${screen === 'done' ? ' is-done' : ''}`}>
        {screen === 'intro' && (
          <div className="scd-apply-intro">
            <h2 ref={headingRef} tabIndex={-1} className="scd-apply-title">
              Before you start
            </h2>
            <p>
              We’re recruiting {facts.target} UCC students to help organise AWS Student Community Day Cape Coast 2027. The event is scheduled for {facts.day}, at
              the University of Cape Coast. The date is subject to venue confirmation.
            </p>
            <p>Volunteers will work across {facts.teamCount === 7 ? 'seven' : facts.teamCount} teams before and during the event.</p>
            <dl className="scd-apply-facts">
              <div className="tone-orange">
                <dt>Applications close</dt>
                <dd>{facts.closes}</dd>
              </div>
              <div className="tone-blue">
                <dt>Selection announced</dt>
                <dd>{facts.selection}</dd>
              </div>
              <div className="tone-green">
                <dt>Time needed</dt>
                <dd>About {facts.minutes}</dd>
              </div>
            </dl>
            <p className="scd-apply-small">
              Every question needs an answer unless it is marked optional. Your answers stay in this browser tab until you submit, so you can go back and change
              them.
            </p>
            <div className="scd-apply-actions">
              <button type="button" className="scd-btn scd-btn-primary" onClick={next}>
                <span>Start application</span>
              </button>
            </div>
          </div>
        )}

        {stepMeta && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
          >
            <header className={`scd-apply-head tone-${TONES[stepIndex]}`}>
              <span className="scd-asked-cell" aria-hidden="true">
                {String.fromCharCode(65 + stepIndex)}
              </span>
              <h2 ref={headingRef} tabIndex={-1} className="scd-apply-title">
                {stepMeta.title}
              </h2>
            </header>
            {notice && (
              <p className="scd-apply-notice" role="alert">
                <AlertCircle aria-hidden size={18} />
                {notice}
              </p>
            )}

            <div className="scd-apply-questions">
              {screen === 'about' && (
                <>
                  <Question {...q('fullName')} label="Full name" hint="The name you want us to use when we contact you.">
                    <TextInput
                      id="fullName"
                      value={answers.fullName}
                      onChange={(v) => update('fullName', v)}
                      onBlur={blur('fullName')}
                      autoComplete="name"
                      maxLength={LIMITS.name + 20}
                      error={errorFor('fullName')}
                      hint
                    />
                  </Question>
                  <Question {...q('email')} label="Email address">
                    <TextInput
                      id="email"
                      type="email"
                      inputMode="email"
                      value={answers.email}
                      onChange={(v) => update('email', v)}
                      onBlur={() => {
                        if (answers.email !== normaliseEmail(answers.email)) update('email', normaliseEmail(answers.email));
                        blur('email')();
                      }}
                      autoComplete="email"
                      maxLength={LIMITS.email + 20}
                      error={errorFor('email')}
                    />
                  </Question>
                  <Question {...q('whatsapp')} label="WhatsApp number" hint="A Ghana number, for example 024 XXX XXXX. Numbers from elsewhere start with + and the country code.">
                    <div className="scd-phone">
                      <span aria-hidden="true">GH</span>
                      <TextInput
                        id="whatsapp"
                        type="tel"
                        inputMode="tel"
                        value={answers.whatsapp}
                        onChange={(v) => update('whatsapp', v)}
                        onBlur={blur('whatsapp')}
                        autoComplete="tel"
                        placeholder="024 XXX XXXX"
                        maxLength={24}
                        error={errorFor('whatsapp')}
                        hint
                      />
                    </div>
                    {!errorFor('whatsapp') && normaliseWhatsApp(answers.whatsapp) && (
                      <p className="scd-q-ok">
                        <Check aria-hidden size={15} /> Saved as {formatWhatsApp(normaliseWhatsApp(answers.whatsapp) as string)}
                      </p>
                    )}
                  </Question>
                  <Question {...q('programme')} label="Programme of study" hint="Type to search. If yours is not listed, choose Other.">
                    <ProgrammePicker
                      id="programme"
                      value={answers.programme}
                      options={programmes}
                      onChange={(v) => update('programme', v)}
                      error={errorFor('programme')}
                    />
                  </Question>
                  {answers.programme === OTHER && (
                    <Question {...q('programmeOther')} label="Your programme" nested>
                      <TextInput
                        id="programmeOther"
                        value={answers.programmeOther}
                        onChange={(v) => update('programmeOther', v)}
                        onBlur={blur('programmeOther')}
                        maxLength={LIMITS.programme + 20}
                        placeholder="For example, MPhil Data Science"
                        error={errorFor('programmeOther')}
                      />
                    </Question>
                  )}
                  <Question {...q('level')} label="Current level">
                    <Select
                      id="level"
                      value={answers.level}
                      onChange={(v) => update('level', v)}
                      options={SCD_LEVELS.map((v) => ({ value: v, label: v }))}
                      placeholder="Choose your level"
                      error={errorFor('level')}
                    />
                  </Question>
                  <Question {...q('residence')} label="Where do you currently stay?" optional group>
                    <Choices
                      name="residence"
                      value={answers.residence}
                      onChange={(v) => update('residence', v)}
                      options={[...SCD_RESIDENCES.map((v) => ({ value: v, label: v })), { value: OTHER, label: OTHER }]}
                      columns={2}
                      allowClear
                    />
                  </Question>
                  {answers.residence === OTHER && (
                    <Question {...q('residenceOther')} label="Where you stay" optional nested>
                      <TextInput
                        id="residenceOther"
                        value={answers.residenceOther}
                        onChange={(v) => update('residenceOther', v)}
                        maxLength={LIMITS.residence + 20}
                        error={errorFor('residenceOther')}
                      />
                    </Question>
                  )}
                  <Question {...q('linkedinUrl')} label="LinkedIn profile" hint="Open your profile and copy the link, for example https://www.linkedin.com/in/your-name.">
                    <TextInput
                      id="linkedinUrl"
                      type="url"
                      inputMode="url"
                      value={answers.linkedinUrl}
                      onChange={(v) => update('linkedinUrl', v)}
                      onBlur={() => {
                        const clean = normaliseLinkedIn(answers.linkedinUrl);
                        if (clean && clean !== answers.linkedinUrl) update('linkedinUrl', clean);
                        blur('linkedinUrl')();
                      }}
                      placeholder="linkedin.com/in/your-name"
                      maxLength={LIMITS.link}
                      error={errorFor('linkedinUrl')}
                      hint
                    />
                  </Question>
                  <Question {...q('otherSocial')} label="Other social media profiles" optional hint="Instagram, X, TikTok or anything else you want to share. One is plenty.">
                    <TextInput
                      id="otherSocial"
                      value={answers.otherSocial}
                      onChange={(v) => update('otherSocial', v)}
                      placeholder="@yourname on Instagram"
                      maxLength={LIMITS.social + 20}
                      error={errorFor('otherSocial')}
                      hint
                    />
                  </Question>
                </>
              )}

              {screen === 'meetup' && (
                <>
                  <Question {...q('meetupMember')} label="Are you a member of AWS Student Builder Group at UCC on Meetup?" group>
                    <Choices
                      name="meetupMember"
                      value={answers.meetupMember}
                      onChange={(v) => update('meetupMember', v as ScdApplicationInput['meetupMember'])}
                      options={[
                        { value: 'yes', label: 'Yes, I’m already a member.' },
                        { value: 'no', label: 'No, I’m not a member yet.' },
                      ]}
                      error={errorFor('meetupMember')}
                    />
                  </Question>

                  {answers.meetupMember === 'no' && (
                    <>
                      <div className="scd-apply-callout tone-blue">
                        <p>Join our Meetup group before completing your application. We’ll use your Meetup profile to verify your membership.</p>
                        <a href={links.meetup} target="_blank" rel="noopener noreferrer" className="scd-btn scd-btn-primary">
                          <span>Join AWS Student Builder Group at UCC on Meetup</span>
                        </a>
                        <p className="scd-apply-small">It opens in a new tab, so this form stays as it is.</p>
                      </div>
                      <Question {...q('meetupJoined')} label="Have you joined the Meetup group?" group>
                        <Choices
                          name="meetupJoined"
                          value={answers.meetupJoined}
                          onChange={(v) => update('meetupJoined', v as ScdApplicationInput['meetupJoined'])}
                          options={[
                            { value: 'yes', label: 'Yes, I’ve joined.' },
                            { value: 'not-yet', label: 'Not yet.' },
                          ]}
                          columns={2}
                          error={errorFor('meetupJoined')}
                        />
                      </Question>
                      {answers.meetupJoined === 'not-yet' && (
                        <p className="scd-apply-callout tone-orange">
                          You can carry on with your application. Membership still needs to be completed: join the group before selection, so we can verify it
                          on Meetup.
                        </p>
                      )}
                    </>
                  )}

                  {asksMeetupName && (
                    <Question
                      {...q('meetupSameName')}
                      label="Does your Meetup profile display the same name you entered?"
                      hint={`We’ll verify your membership using your Meetup profile. You entered ${oneLine(answers.fullName) || 'your name'}.`}
                      group
                    >
                      <Choices
                        name="meetupSameName"
                        value={answers.meetupSameName}
                        onChange={(v) => update('meetupSameName', v as ScdApplicationInput['meetupSameName'])}
                        options={[
                          { value: 'yes', label: 'Yes, it displays the same name.' },
                          { value: 'no', label: 'No, my Meetup profile uses a different name.' },
                        ]}
                        error={errorFor('meetupSameName')}
                      />
                    </Question>
                  )}
                  {asksMeetupName && answers.meetupSameName === 'no' && (
                    <Question {...q('meetupName')} label="What name appears on your Meetup profile?" nested>
                      <TextInput
                        id="meetupName"
                        value={answers.meetupName}
                        onChange={(v) => update('meetupName', v)}
                        onBlur={blur('meetupName')}
                        maxLength={LIMITS.meetupName + 20}
                        error={errorFor('meetupName')}
                      />
                    </Question>
                  )}
                  <p className="scd-apply-small">Ticking yes is not proof on its own: the organising team checks every membership on Meetup.</p>
                </>
              )}

              {screen === 'experience' && (
                <>
                  <Question {...q('volunteeredBefore')} label="Have you volunteered at a campus event, conference or other programme before?" group>
                    <Choices
                      name="volunteeredBefore"
                      value={answers.volunteeredBefore}
                      onChange={(v) => update('volunteeredBefore', v as ScdApplicationInput['volunteeredBefore'])}
                      options={YES_NO}
                      columns={2}
                      error={errorFor('volunteeredBefore')}
                    />
                  </Question>
                  {answers.volunteeredBefore === 'yes' && (
                    <Question {...q('volunteerDetail')} label="Briefly tell us which event and what you did." optional nested>
                      <TextArea
                        id="volunteerDetail"
                        value={answers.volunteerDetail}
                        onChange={(v) => update('volunteerDetail', v)}
                        max={LIMITS.volunteerDetail}
                        rows={3}
                        error={errorFor('volunteerDetail')}
                      />
                    </Question>
                  )}
                  <Question {...q('inClub')} label="Are you currently part of any other campus club or association?" group>
                    <Choices
                      name="inClub"
                      value={answers.inClub}
                      onChange={(v) => update('inClub', v as ScdApplicationInput['inClub'])}
                      options={YES_NO}
                      columns={2}
                      error={errorFor('inClub')}
                    />
                  </Question>
                  {answers.inClub === 'yes' && (
                    <Question {...q('clubName')} label="Which club or association?" optional nested>
                      <TextInput
                        id="clubName"
                        value={answers.clubName}
                        onChange={(v) => update('clubName', v)}
                        maxLength={LIMITS.club + 20}
                        error={errorFor('clubName')}
                      />
                    </Question>
                  )}
                  <Question
                    {...q('skills')}
                    label="Which of these skills or activities are you comfortable with?"
                    hint="Tick all that apply. You don’t need experience or technical skills to apply."
                    group
                  >
                    <Ticks
                      name="skills"
                      values={answers.skills}
                      options={SCD_SKILLS}
                      onToggle={(value, on) => update('skills', toggleChoice(answers.skills, value, on))}
                      error={errorFor('skills')}
                    />
                  </Question>
                </>
              )}

              {screen === 'community' && (
                <>
                  <p className="scd-apply-lead">
                    Stay connected with AWS Student Builder Group at UCC. Join our channels for event announcements, updates and upcoming activities.
                  </p>
                  <ul className="scd-apply-links">
                    {[
                      { key: 'whatsapp', label: 'WhatsApp Community', href: links.whatsapp },
                      { key: 'meetup', label: 'Meetup', href: links.meetup },
                      { key: 'linkedin', label: 'LinkedIn', href: links.linkedin },
                      { key: 'instagram', label: 'Instagram', href: links.instagram },
                    ].map((link) => (
                      <li key={link.key}>
                        {link.href ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer">
                            <span>{link.label}</span>
                            <span className="scd-apply-links-go">Open</span>
                          </a>
                        ) : (
                          <span className="is-pending">
                            <span>{link.label}</span>
                            <span className="scd-apply-links-go">Link coming soon</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {channels.length > 0 && (
                    <Question {...q('communityJoined')} label="Have you joined our community channels?" optional hint="Tick any you have joined. You can carry on either way." group>
                      <Ticks
                        name="communityJoined"
                        values={answers.communityJoined}
                        options={SCD_COMMUNITY.filter((c) => channels.includes(c.value)).map((c) => c.value)}
                        labels={Object.fromEntries(SCD_COMMUNITY.map((c) => [c.value, c.label]))}
                        onToggle={(value, on) =>
                          update('communityJoined', on ? [...new Set([...answers.communityJoined, value])] : answers.communityJoined.filter((v) => v !== value))
                        }
                      />
                    </Question>
                  )}
                  <p className="scd-apply-small">Meetup membership was the step before this one.</p>
                </>
              )}

              {screen === 'teams' && (
                <>
                  <div className="scd-apply-teams" aria-labelledby="about-teams">
                    <h3 id="about-teams">About the teams</h3>
                    <ol>
                      {teams.map((team, index) => (
                        <li key={team.slug} className={`tone-${TEAM_TONES[index % TEAM_TONES.length]}`}>
                          <b>{team.name}</b>
                          <span>{team.summary}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <Question {...q('firstChoice')} label="First choice team">
                    <Select
                      id="firstChoice"
                      value={answers.firstChoice}
                      onChange={(v) => update('firstChoice', v)}
                      options={teams.map((t) => ({ value: t.slug, label: t.name }))}
                      placeholder="Choose a team"
                      error={errorFor('firstChoice')}
                    />
                  </Question>
                  <Question {...q('secondChoice')} label="Second choice team" hint="A different team from your first choice.">
                    <Select
                      id="secondChoice"
                      value={answers.secondChoice}
                      onChange={(v) => update('secondChoice', v)}
                      options={teams.map((t) => ({ value: t.slug, label: t.name, disabled: t.slug === answers.firstChoice }))}
                      placeholder="Choose a team"
                      error={errorFor('secondChoice')}
                      hint
                    />
                  </Question>
                  <Question
                    {...q('motivation')}
                    label="Why would you like to volunteer at AWS Student Community Day Cape Coast 2027?"
                    hint="A few sentences is enough."
                  >
                    <TextArea
                      id="motivation"
                      value={answers.motivation}
                      onChange={(v) => update('motivation', v)}
                      onBlur={blur('motivation')}
                      max={LIMITS.motivation}
                      rows={5}
                      error={errorFor('motivation')}
                      hint
                    />
                  </Question>
                  <Question {...q('wantsLead')} label="Would you like to be considered for a team lead position?" group>
                    <Choices
                      name="wantsLead"
                      value={answers.wantsLead}
                      onChange={(v) => update('wantsLead', v as ScdApplicationInput['wantsLead'])}
                      options={YES_NO}
                      columns={2}
                      error={errorFor('wantsLead')}
                    />
                  </Question>
                  {answers.wantsLead === 'yes' && (
                    <Question {...q('leadExperience')} label="Briefly describe a time you organised an activity, led a team or took responsibility for a task." nested>
                      <TextArea
                        id="leadExperience"
                        value={answers.leadExperience}
                        onChange={(v) => update('leadExperience', v)}
                        onBlur={blur('leadExperience')}
                        max={LIMITS.lead}
                        rows={5}
                        error={errorFor('leadExperience')}
                      />
                    </Question>
                  )}
                  {picked.includes(SCD_MEDIA_TEAM) && (
                    <Question
                      id="portfolio"
                      error={null}
                      label="Media applicants: portfolio"
                      optional
                      hint="Links to any graphic design, photography, video or social media work. No portfolio? You can still apply."
                      group
                    >
                      <div className="scd-links-list">
                        {answers.portfolio.map((link, index) => {
                          const key = `portfolio.${index}`;
                          const error = errorFor(key);
                          return (
                            <div key={index} id={`q-portfolio-${index}`} className={`scd-link-row${error ? ' is-invalid' : ''}`}>
                              <label className="sr-only" htmlFor={`scd-portfolio-${index}`}>
                                Portfolio link {index + 1}
                              </label>
                              <div className="scd-link-input">
                                <TextInput
                                  id={`portfolio-${index}`}
                                  type="url"
                                  inputMode="url"
                                  value={link}
                                  onChange={(v) => {
                                    const list = [...answers.portfolio];
                                    list[index] = v;
                                    update('portfolio', list);
                                    if (serverErrors[key]) setServerErrors((prev) => without(prev, key));
                                  }}
                                  onBlur={() => {
                                    const clean = normaliseLink(answers.portfolio[index] ?? '');
                                    if (clean && clean !== answers.portfolio[index]) {
                                      const list = [...answers.portfolio];
                                      list[index] = clean;
                                      update('portfolio', list);
                                    }
                                    blur(key)();
                                  }}
                                  placeholder="behance.net/your-name"
                                  maxLength={LIMITS.link}
                                  error={error}
                                />
                                {answers.portfolio.length > 1 && (
                                  <button
                                    type="button"
                                    className="scd-icon-btn"
                                    onClick={() => update('portfolio', answers.portfolio.filter((_, i) => i !== index))}
                                    aria-label={`Remove portfolio link ${index + 1}`}
                                  >
                                    <X aria-hidden size={18} />
                                  </button>
                                )}
                              </div>
                              {error && <FieldError id={`scd-portfolio-${index}-error`}>{error}</FieldError>}
                            </div>
                          );
                        })}
                        {answers.portfolio.length < LIMITS.links && (
                          <button type="button" className="scd-add-btn" onClick={() => update('portfolio', [...answers.portfolio, ''])}>
                            <Plus aria-hidden size={16} /> Add another link
                          </button>
                        )}
                      </div>
                    </Question>
                  )}
                  {picked.includes(SCD_TECH_TEAM) && (
                    <Question {...q('techAreas')} label="Technical applicants: which of these areas are you comfortable working with?" optional hint="Tick all that apply." group>
                      <Ticks
                        name="techAreas"
                        values={answers.techAreas}
                        options={SCD_TECH_AREAS}
                        onToggle={(value, on) => update('techAreas', toggleChoice(answers.techAreas, value, on))}
                      />
                    </Question>
                  )}
                </>
              )}

              {screen === 'consent' && (
                <>
                  <Question {...q('agreedConduct')} label="Volunteer code of conduct" group>
                    <p className="scd-q-hint">
                      Volunteers follow the group’s{' '}
                      <a href={codeOfConductHref} target="_blank" rel="noopener noreferrer">
                        code of conduct
                      </a>{' '}
                      before and on the day. It opens in a new tab.
                    </p>
                    <Tick
                      id="agreedConduct"
                      checked={answers.agreedConduct}
                      onChange={(v) => update('agreedConduct', v)}
                      label="I have read and agree to follow the volunteer code of conduct."
                      error={errorFor('agreedConduct')}
                    />
                  </Question>
                  <Question {...q('agreedPrivacy')} label="Use of personal information" group>
                    <Tick
                      id="agreedPrivacy"
                      checked={answers.agreedPrivacy}
                      onChange={(v) => update('agreedPrivacy', v)}
                      label="I understand that the information I provide will be used to review my application and coordinate volunteer activities for AWS Student Community Day Cape Coast 2027."
                      error={errorFor('agreedPrivacy')}
                    />
                    <p className="scd-q-hint">
                      Only the organising team sees your answers. Read the{' '}
                      <a href={privacyHref} target="_blank" rel="noopener noreferrer">
                        privacy notice
                      </a>
                      .
                    </p>
                  </Question>
                  <Question id="mediaConsent" error={null} label="Photography and video consent" optional group>
                    <Tick
                      id="mediaConsent"
                      checked={answers.mediaConsent}
                      onChange={(v) => update('mediaConsent', v)}
                      label="I give permission for photos and videos of me taken during the event to be used in AWS Student Builder Group at UCC’s event coverage and promotional materials."
                    />
                    <p className="scd-q-hint">You can apply without agreeing to this.</p>
                  </Question>
                  <Question {...q('heardFrom')} label="How did you hear about this volunteer opportunity?" optional>
                    <Select
                      id="heardFrom"
                      value={answers.heardFrom}
                      onChange={(v) => update('heardFrom', v)}
                      options={SCD_HEARD_FROM.map((v) => ({ value: v, label: v }))}
                      placeholder="Choose one"
                      allowEmpty
                      error={errorFor('heardFrom')}
                    />
                  </Question>
                </>
              )}
            </div>

            <div className="scd-hp" aria-hidden="true">
              <label htmlFor="scd-website">Website</label>
              <input id="scd-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <div className="scd-apply-actions">
              <button type="button" className="scd-btn scd-btn-line" onClick={back}>
                <span>{editing ? 'Back to review' : 'Back'}</span>
              </button>
              <button type="submit" className="scd-btn scd-btn-primary">
                <span>{editing ? 'Save and review' : screen === 'consent' ? 'Review my answers' : 'Continue'}</span>
              </button>
            </div>
          </form>
        )}

        {screen === 'review' && (
          <div className="scd-apply-review">
            <header className={`scd-apply-head tone-${TONES[stepIndex]}`}>
              <span className="scd-asked-cell" aria-hidden="true">
                <Check size={20} strokeWidth={3} />
              </span>
              <h2 ref={headingRef} tabIndex={-1} className="scd-apply-title">
                Check your answers
              </h2>
            </header>
            <p className="scd-apply-lead">Nothing is sent until you submit. Use Edit to change a section.</p>
            {notice && (
              <p className="scd-apply-notice" role="alert">
                <AlertCircle aria-hidden size={18} />
                {notice}
              </p>
            )}
            <Review
              answers={answers}
              teamName={teamName}
              onEdit={edit}
            />
            <div className="scd-apply-actions">
              <button type="button" className="scd-btn scd-btn-line" onClick={back} disabled={status === 'sending'}>
                <span>Back</span>
              </button>
              <button type="button" className="scd-btn scd-btn-primary" onClick={submit} disabled={status === 'sending'} aria-busy={status === 'sending'}>
                <span>{status === 'sending' ? 'Submitting…' : 'Submit application'}</span>
              </button>
            </div>
          </div>
        )}

        {screen === 'done' && (
          <div className="scd-apply-done" role="status">
            <span className="scd-apply-done-mark" aria-hidden="true">
              <Check size={30} strokeWidth={3} />
            </span>
            <h2 ref={headingRef} tabIndex={-1} className="scd-apply-title">
              Application submitted successfully!
            </h2>
            <p>Thank you for applying to volunteer at AWS Student Community Day Cape Coast 2027.</p>
            <p>
              We’ll review your application and contact selected volunteers by {facts.selection}, using the WhatsApp number you provided.
            </p>
            {savedMeetup === 'NOT_YET' && (
              <div className="scd-apply-callout tone-orange">
                <p>You haven’t joined the Meetup group yet. Join it now so we can verify your membership.</p>
                <a href={links.meetup} target="_blank" rel="noopener noreferrer" className="scd-btn scd-btn-primary">
                  <span>Join on Meetup</span>
                </a>
              </div>
            )}
            <p>
              For questions, contact <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* Questions and inputs */

function Question({
  id,
  label,
  hint,
  optional = false,
  group = false,
  nested = false,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  optional?: boolean;
  group?: boolean;
  nested?: boolean;
  error: string | null;
  children: ReactNode;
}) {
  const Box = group ? 'fieldset' : 'div';
  const title = (
    <>
      {label}
      {optional && <span className="scd-q-optional">Optional</span>}
    </>
  );
  return (
    <Box
      id={`q-${id}`}
      className={`scd-q${nested ? ' is-nested' : ''}${error ? ' is-invalid' : ''}`}
      aria-describedby={group ? describe(hint && `scd-${id}-hint`, error && `scd-${id}-error`) : undefined}
    >
      {group ? (
        <legend className="scd-q-label">{title}</legend>
      ) : (
        <label className="scd-q-label" htmlFor={`scd-${id}`}>
          {title}
        </label>
      )}
      {hint && (
        <p className="scd-q-hint" id={`scd-${id}-hint`}>
          {hint}
        </p>
      )}
      {children}
      {error && group && <FieldError id={`scd-${id}-error`}>{error}</FieldError>}
      {error && !group && !id.startsWith('portfolio') && <FieldError id={`scd-${id}-error`}>{error}</FieldError>}
    </Box>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="scd-q-error" id={id}>
      <AlertCircle aria-hidden size={16} />
      <span>{children}</span>
    </p>
  );
}

function TextInput({
  id,
  value,
  onChange,
  onBlur,
  error,
  hint = false,
  type = 'text',
  ...rest
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error: string | null;
  hint?: boolean;
  type?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'url';
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <input
      id={`scd-${id}`}
      name={id}
      type={type}
      className="scd-input"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      aria-invalid={error ? true : undefined}
      aria-describedby={describe(hint && `scd-${id}-hint`, error && `scd-${id}-error`)}
      spellCheck={type === 'text' ? undefined : false}
      autoCapitalize={type === 'text' ? undefined : 'none'}
      {...rest}
    />
  );
}

function TextArea({
  id,
  value,
  onChange,
  onBlur,
  error,
  max,
  rows,
  hint = false,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error: string | null;
  max: number;
  rows: number;
  hint?: boolean;
}) {
  const count = charCount(value.trim());
  return (
    <div className="scd-textarea">
      <textarea
        id={`scd-${id}`}
        name={id}
        className="scd-input"
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(hint && `scd-${id}-hint`, `scd-${id}-count`, error && `scd-${id}-error`)}
      />
      <p id={`scd-${id}-count`} className={`scd-counter${count > max ? ' is-over' : ''}`}>
        {count} of {max} characters
      </p>
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
  placeholder,
  error,
  hint = false,
  allowEmpty = false,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; disabled?: boolean }[];
  placeholder: string;
  error: string | null;
  hint?: boolean;
  allowEmpty?: boolean;
}) {
  return (
    <div className="scd-select">
      <select
        id={`scd-${id}`}
        name={id}
        className="scd-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(hint && `scd-${id}-hint`, error && `scd-${id}-error`)}
      >
        <option value="" disabled={!allowEmpty}>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
            {option.disabled ? ' (your first choice)' : ''}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden size={18} />
    </div>
  );
}

/** Radio buttons drawn as large tiles, so they are easy to hit on a phone. */
function Choices({
  name,
  value,
  onChange,
  options,
  columns = 1,
  error = null,
  allowClear = false,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  columns?: 1 | 2;
  error?: string | null;
  allowClear?: boolean;
}) {
  // Answers as short as Yes and No sit side by side even on a phone.
  const pair = options.length === 2 && options.every((option) => option.label.length <= 3);
  return (
    <div className={`scd-choices${columns === 2 ? ' is-two' : ''}${pair ? ' is-pair' : ''}${error ? ' is-invalid' : ''}`}>
      {options.map((option, index) => (
        <label key={option.value} className={`scd-choice${value === option.value ? ' is-on' : ''}`}>
          <input
            type="radio"
            id={index === 0 ? `scd-${name}` : undefined}
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="scd-choice-mark" aria-hidden="true" />
          <span>{option.label}</span>
        </label>
      ))}
      {allowClear && value && (
        <button type="button" className="scd-clear" onClick={() => onChange('')}>
          Clear my answer
        </button>
      )}
    </div>
  );
}

function Ticks({
  name,
  values,
  options,
  labels,
  onToggle,
  error = null,
}: {
  name: string;
  values: string[];
  options: readonly string[];
  labels?: Record<string, string>;
  onToggle: (value: string, on: boolean) => void;
  error?: string | null;
}) {
  return (
    <div className="scd-choices is-two">
      {options.map((option, index) => {
        const on = values.includes(option);
        return (
          <label key={option} className={`scd-choice is-tick${on ? ' is-on' : ''}${option === NONE_YET ? ' is-none' : ''}`}>
            <input
              type="checkbox"
              id={index === 0 ? `scd-${name}` : undefined}
              name={name}
              value={option}
              checked={on}
              onChange={(event) => onToggle(option, event.target.checked)}
              aria-invalid={error ? true : undefined}
            />
            <span className="scd-choice-mark" aria-hidden="true">
              <Check size={14} strokeWidth={3.5} />
            </span>
            <span>{labels?.[option] ?? option}</span>
          </label>
        );
      })}
    </div>
  );
}

function Tick({ id, checked, onChange, label, error = null }: { id: string; checked: boolean; onChange: (value: boolean) => void; label: string; error?: string | null }) {
  return (
    <label className={`scd-choice is-tick is-consent${checked ? ' is-on' : ''}`}>
      <input
        type="checkbox"
        id={`scd-${id}`}
        name={id}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error ? true : undefined}
      />
      <span className="scd-choice-mark" aria-hidden="true">
        <Check size={14} strokeWidth={3.5} />
      </span>
      <span>{label}</span>
    </label>
  );
}

/** Letters and digits only, so "bed acc" finds "B.Ed. Accounting". */
const plain = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '');

/** A searchable list of programmes: type to narrow it, arrow keys and Enter to pick, and Other at the end. */
function ProgrammePicker({ id, value, options, onChange, error }: { id: string; value: string; options: readonly string[]; onChange: (value: string) => void; error: string | null }) {
  const label = (v: string) => (v === OTHER ? OTHER_LABEL : v);
  const [query, setQuery] = useState(label(value));
  const [open, setOpen] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [active, setActive] = useState(0);
  const listId = `scd-${id}-list`;
  const listRef = useRef<HTMLUListElement>(null);
  const blurTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(blurTimer.current), []);

  useEffect(() => {
    if (!open) setQuery(value === OTHER ? OTHER_LABEL : value);
  }, [value, open]);

  const matches = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    const list = filtering && words.length > 0 ? options.filter((o) => words.every((w) => plain(o).includes(w))) : [...options];
    return [...list, OTHER];
  }, [query, filtering, options]);

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const item = document.getElementById(`${listId}-${active}`);
    if (!list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }, [active, open, listId]);

  function choose(option: string) {
    window.clearTimeout(blurTimer.current);
    onChange(option);
    setQuery(label(option));
    setOpen(false);
    setFiltering(false);
  }

  function openList() {
    setOpen(true);
    setFiltering(false);
    const at = value ? matchesIndex(value) : 0;
    setActive(at < 0 ? 0 : at);
  }

  function matchesIndex(v: string) {
    return v === OTHER ? options.length : options.indexOf(v);
  }

  function close() {
    setOpen(false);
    setFiltering(false);
    const typed = query.trim();
    if (!typed) {
      if (value) onChange('');
      return;
    }
    const exact = options.find((o) => plain(o) === plain(typed));
    if (exact) choose(exact);
    else setQuery(label(value));
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) return openList();
      setActive((i) => Math.min(matches.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return openList();
      setActive((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter') {
      if (open) {
        event.preventDefault();
        const option = matches[active];
        if (option) choose(option);
      }
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setFiltering(false);
        setQuery(label(value));
      }
    }
  }

  return (
    <div className={`scd-combo${open ? ' is-open' : ''}`}>
      <input
        id={`scd-${id}`}
        name={id}
        className="scd-input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(`scd-${id}-hint`, error && `scd-${id}-error`)}
        autoComplete="off"
        placeholder="Search, for example Computer Science"
        value={query}
        onFocus={(event) => {
          openList();
          event.target.select();
        }}
        onClick={() => {
          if (!open) openList();
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setFiltering(true);
          setOpen(true);
          setActive(0);
        }}
        onBlur={() => {
          blurTimer.current = window.setTimeout(close, 150);
        }}
        onKeyDown={onKey}
      />
      <ChevronDown aria-hidden size={18} className="scd-combo-caret" />
      {open && (
        <ul id={listId} ref={listRef} role="listbox" aria-label="Programmes" className="scd-combo-list">
          {matches.length === 1 && <li className="scd-combo-empty">No programme matches. Choose Other and type it.</li>}
          {matches.map((option, index) => (
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option === value}
              className={`${index === active ? 'is-active' : ''}${option === OTHER ? ' is-other' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              onMouseMove={() => setActive(index)}
            >
              {label(option)}
              {option === value && <Check aria-hidden size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* Review */

/** Ticked answers in the order the form lists them, whatever order they were ticked in. */
function inOrder(picked: readonly string[], order: readonly string[]) {
  return order.filter((item) => picked.includes(item));
}

function Review({ answers: a, teamName, onEdit }: { answers: ScdApplicationInput; teamName: (slug: string) => string; onEdit: (step: ScdStepId) => void }) {
  const none = <span className="scd-review-none">Not given</span>;
  const yn = (v: string) => (v === 'yes' ? 'Yes' : v === 'no' ? 'No' : '');
  const picked = [a.firstChoice, a.secondChoice];
  const whatsapp = normaliseWhatsApp(a.whatsapp);
  const linkedin = normaliseLinkedIn(a.linkedinUrl);
  const meetup =
    a.meetupMember === 'yes' ? 'Yes, already a member' : a.meetupJoined === 'yes' ? 'Joined while applying' : a.meetupJoined === 'not-yet' ? 'Not yet' : '';
  const sections: { step: ScdStepId; rows: [string, ReactNode][] }[] = [
    {
      step: 'about',
      rows: [
        ['Full name', oneLine(a.fullName)],
        ['Email', normaliseEmail(a.email)],
        ['WhatsApp', whatsapp ? formatWhatsApp(whatsapp) : a.whatsapp],
        ['Programme', a.programme === OTHER ? oneLine(a.programmeOther) : a.programme],
        ['Level', a.level],
        ['Where you stay', a.residence === OTHER ? oneLine(a.residenceOther) || OTHER : a.residence || none],
        ['LinkedIn', linkedin ?? a.linkedinUrl],
        ['Other profiles', oneLine(a.otherSocial) || none],
      ],
    },
    {
      step: 'meetup',
      rows: [
        ['Meetup member', meetup],
        ...(a.meetupMember === 'yes' || (a.meetupMember === 'no' && a.meetupJoined === 'yes')
          ? ([['Name on Meetup', a.meetupSameName === 'yes' ? 'Same as above' : oneLine(a.meetupName)]] as [string, ReactNode][])
          : []),
      ],
    },
    {
      step: 'experience',
      rows: [
        ['Volunteered before', a.volunteeredBefore === 'yes' && a.volunteerDetail.trim() ? `Yes: ${a.volunteerDetail.trim()}` : yn(a.volunteeredBefore)],
        ['Other club', a.inClub === 'yes' && oneLine(a.clubName) ? `Yes: ${oneLine(a.clubName)}` : yn(a.inClub)],
        ['Skills', inOrder(a.skills, SCD_SKILLS).join(', ')],
      ],
    },
    {
      step: 'community',
      rows: [['Joined', a.communityJoined.length > 0 ? inOrder(a.communityJoined, SCD_COMMUNITY.map((c) => c.value)).map((c) => COMMUNITY_LABELS[c as ScdCommunityChannel] ?? c).join(', ') : none]],
    },
    {
      step: 'teams',
      rows: [
        ['First choice', teamName(a.firstChoice)],
        ['Second choice', teamName(a.secondChoice)],
        ['Why you', a.motivation.trim()],
        ['Team lead', a.wantsLead === 'yes' ? `Yes: ${a.leadExperience.trim()}` : yn(a.wantsLead)],
        ...(picked.includes(SCD_MEDIA_TEAM)
          ? ([['Portfolio', a.portfolio.filter((l) => l.trim()).join(', ') || none]] as [string, ReactNode][])
          : []),
        ...(picked.includes(SCD_TECH_TEAM) ? ([['Technical areas', inOrder(a.techAreas, SCD_TECH_AREAS).join(', ') || none]] as [string, ReactNode][]) : []),
      ],
    },
    {
      step: 'consent',
      rows: [
        ['Code of conduct', a.agreedConduct ? 'Agreed' : ''],
        ['Use of information', a.agreedPrivacy ? 'Agreed' : ''],
        ['Photos and videos', a.mediaConsent ? 'Yes, you may use them' : 'No'],
        ['Heard about it from', a.heardFrom || none],
      ],
    },
  ];
  return (
    <div className="scd-review">
      {sections.map((section, index) => {
        const meta = SCD_STEPS.find((s) => s.id === section.step);
        return (
          <section key={section.step} className={`tone-${TONES[index]}`} aria-labelledby={`review-${section.step}`}>
            <header>
              <h3 id={`review-${section.step}`}>{meta?.title}</h3>
              <button type="button" className="scd-edit-btn" onClick={() => onEdit(section.step)}>
                <Pencil aria-hidden size={14} />
                Edit <span className="sr-only">{meta?.title}</span>
              </button>
            </header>
            <dl>
              {section.rows.map(([term, detail]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{detail || <span className="scd-review-missing">Missing</span>}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
