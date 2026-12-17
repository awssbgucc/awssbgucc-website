'use client';

import { ArrowRight, CheckCircle2, Users } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

export type VolunteerTeamItem = {
  id: string;
  slug: string;
  name: string;
  leadRole: string | null;
  summary: string;
  open: boolean;
  /** How many volunteers the team needs, shown in place of the lead role when set. */
  headcount?: number | null;
};

type ApiResponse = {
  ok: boolean;
  teamName?: string;
  message?: string;
  errors?: Record<string, string>;
};

const LEVELS = ['Level 100', 'Level 200', 'Level 300', 'Level 400', 'Postgraduate', 'Other'];

/**
 * The volunteer teams, each with its own way to apply, and the form for the team picked. `tones` gives the cards kit
 * colours in turn on the AWS Student Community Day page (scd.css); the group's team page leaves it out. `apply` sends
 * people to a separate application instead of the form here (a link per team, with ?team=slug), or, when false,
 * hides applying. It is plain data, as this is a client component and a server page cannot hand it a function.
 */
export function VolunteerTeamsSection({
  teams,
  tones,
  apply,
}: {
  teams: VolunteerTeamItem[];
  tones?: readonly string[];
  apply?: { href: string } | false;
}) {
  const openTeams = teams.filter((team) => team.open);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [programme, setProgramme] = useState('');
  const [level, setLevel] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent'>('idle');
  const [submittedTeam, setSubmittedTeam] = useState('');
  const formWrapRef = useRef<HTMLDivElement>(null);

  if (teams.length === 0) return null;

  function openFormFor(slug: string) {
    setSelectedSlug(slug);
    setStatus('idle');
    setErrors({});
    setServerError(null);
    window.setTimeout(() => {
      formWrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setServerError(null);
    setStatus('submitting');

    try {
      const response = await fetch('/api/volunteer-teams/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamSlug: selectedSlug,
          name,
          email,
          programme,
          level,
          phone,
          note,
          website,
        }),
      });
      const data = (await response.json().catch(() => ({ ok: false }))) as ApiResponse;
      if (response.ok && data.ok) {
        setSubmittedTeam(data.teamName ?? teams.find((t) => t.slug === selectedSlug)?.name ?? 'the team');
        setStatus('sent');
        return;
      }
      if (data.errors) setErrors(data.errors);
      setServerError(data.message ?? 'Could not submit your application. Check your entries and try again.');
      setStatus('idle');
    } catch {
      setServerError('Network error while submitting. Check your connection and try again.');
      setStatus('idle');
    }
  }

  function resetAnother() {
    setName('');
    setEmail('');
    setProgramme('');
    setLevel('');
    setPhone('');
    setNote('');
    setWebsite('');
    setErrors({});
    setServerError(null);
    setStatus('idle');
  }

  const activeTeam = teams.find((t) => t.slug === selectedSlug);

  return (
    <div className="volunteer-teams-wrap">
      <div className="volunteer-teams-grid">
        {teams.map((team, index) => {
          const isSelected = selectedSlug === team.slug;
          const tone = tones && tones.length > 0 ? ` tone-${tones[index % tones.length]}` : '';
          return (
            <article key={team.id} className={`volunteer-team-card${tone} ${isSelected ? 'is-selected' : ''}`}>
              <div className="volunteer-team-head">
                <span className="volunteer-team-lead">
                  <Users size={14} aria-hidden />
                  {team.headcount ? (
                    <>
                      <b className="volunteer-team-count">{team.headcount}</b> {team.headcount === 1 ? 'volunteer' : 'volunteers'}
                    </>
                  ) : team.leadRole ? `Under ${team.leadRole}` : 'Student volunteer unit'}
                </span>
                {apply !== false && (
                  <span className={`volunteer-status-pill ${team.open ? 'is-open' : 'is-closed'}`}>
                    {team.open ? 'Open' : 'Closed'}
                  </span>
                )}
              </div>
              <h3>{team.name}</h3>
              <p className="volunteer-team-summary">{team.summary}</p>
              {apply === false ? null : (
              <div className="volunteer-team-foot">
                {team.open && apply ? (
                  <a href={`${apply.href}?team=${encodeURIComponent(team.slug)}`} className="cta cta-green">
                    <span>Apply to join</span>
                    <ArrowRight size={16} aria-hidden />
                  </a>
                ) : team.open ? (
                  <button
                    type="button"
                    onClick={() => openFormFor(team.slug)}
                    className={`cta ${isSelected ? 'cta-line' : 'cta-green'}`}
                  >
                    <span>{isSelected ? 'Selected below' : 'Apply to join'}</span>
                    <ArrowRight size={16} aria-hidden />
                  </button>
                ) : (
                  <p className="text-xs font-display text-text-muted">Not accepting applications right now</p>
                )}
              </div>
              )}
            </article>
          );
        })}
      </div>

      {selectedSlug && activeTeam && activeTeam.open && (
        <div ref={formWrapRef} className="volunteer-form-panel" aria-live="polite">
          {status === 'sent' ? (
            <div role="status" className="py-2">
              <div className="flex items-center gap-2.5 text-lime">
                <CheckCircle2 size={20} aria-hidden />
                <p className="type-label">Application received</p>
              </div>
              <h3 className="mt-3 font-sans text-xl font-semibold text-text-strong">
                Thanks for offering to help with {submittedTeam}
              </h3>
              <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-text-muted">
                Your interest has been saved for the {submittedTeam} lead and core team to review. We will reach out by email or WhatsApp when onboarding opens.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={resetAnother} className="cta cta-line">
                  Apply for another team
                </button>
                <button type="button" onClick={() => setSelectedSlug('')} className="cta cta-line">
                  Close form
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="contact-form">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="type-label text-lime">Volunteer opt-in</p>
                  <h3 className="mt-1 font-sans text-xl font-semibold text-text-strong">Join {activeTeam.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlug('')}
                  className="font-display text-xs text-text-muted underline underline-offset-4 hover:text-text-strong"
                >
                  Cancel
                </button>
              </div>

              {openTeams.length > 1 && (
                <div className="contact-field">
                  <label htmlFor="vol-team" className="type-label">
                    Student team
                  </label>
                  <select
                    id="vol-team"
                    name="teamSlug"
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="contact-input"
                  >
                    {openTeams.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="contact-row">
                <div className="contact-field">
                  <label htmlFor="vol-name" className="type-label">
                    Full name
                  </label>
                  <input
                    id="vol-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    aria-invalid={!!errors.name}
                    className="contact-input"
                  />
                  {errors.name && <p className="contact-error">{errors.name}</p>}
                </div>

                <div className="contact-field">
                  <label htmlFor="vol-email" className="type-label">
                    Email address
                  </label>
                  <input
                    id="vol-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@stu.ucc.edu.gh"
                    aria-invalid={!!errors.email}
                    className="contact-input"
                  />
                  {errors.email && <p className="contact-error">{errors.email}</p>}
                </div>
              </div>

              <div className="volunteer-meta-row">
                <div className="contact-field">
                  <label htmlFor="vol-programme" className="type-label">
                    Programme or department <span className="contact-opt">(optional)</span>
                  </label>
                  <input
                    id="vol-programme"
                    name="programme"
                    type="text"
                    maxLength={120}
                    value={programme}
                    onChange={(e) => setProgramme(e.target.value)}
                    placeholder="e.g. BSc Computer Science"
                    className="contact-input"
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="vol-level" className="type-label">
                    Level <span className="contact-opt">(optional)</span>
                  </label>
                  <select
                    id="vol-level"
                    name="level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="contact-input"
                  >
                    <option value="">Select level</option>
                    {LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="contact-field">
                  <label htmlFor="vol-phone" className="type-label">
                    Phone or WhatsApp <span className="contact-opt">(optional)</span>
                  </label>
                  <input
                    id="vol-phone"
                    name="phone"
                    type="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="024 000 0000"
                    className="contact-input"
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="vol-note" className="type-label">
                  Why do you want to join and how can you help?
                </label>
                <textarea
                  id="vol-note"
                  name="note"
                  required
                  rows={4}
                  maxLength={1500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share any relevant experience, tools you use or link to samples if you have one."
                  aria-invalid={!!errors.note}
                  className="contact-input contact-textarea"
                />
                {errors.note && <p className="contact-error">{errors.note}</p>}
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="vol-website">Leave blank</label>
                <input
                  id="vol-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {serverError && (
                <div role="alert" className="contact-alert">
                  <p>{serverError}</p>
                </div>
              )}

              <div className="contact-submit-row">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="cta cta-green disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{status === 'submitting' ? 'Submitting' : 'Submit application'}</span>
                  <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
