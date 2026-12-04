import type { Metadata } from 'next';
import '@/styles/portal.css';
import { Award, CalendarCheck2, FolderGit2, Sparkles, Terminal } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GoogleSignIn } from '@/components/admin/GoogleSignIn';
import { XpRing } from '@/components/builder/XpRing';
import { BrandMark } from '@/components/ui/BrandMark';
import { ThemeSelector } from '@/components/ui/ThemeSelector';
import { signInMessage } from '@/lib/auth-rules';
import { sessionUser } from '@/lib/member';

export const metadata: Metadata = { title: 'Sign in to the Builder Portal', robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ error?: string }> };

const WHAT_YOU_DO = [
  { icon: CalendarCheck2, title: 'Room check-in', copy: 'Log attendance with the session code.', tone: 'text-lime' },
  { icon: Terminal, title: 'Lab materials', copy: 'Access slides, repos and study guides.', tone: 'text-cyan' },
  { icon: Award, title: 'AWS roadmaps', copy: 'Track CLF-C02 milestones and badges.', tone: 'text-purple' },
  { icon: FolderGit2, title: 'Builder Pass', copy: 'Ship projects and find study buddies.', tone: 'text-sky' },
] as const;

export default async function MemberSignInPage({ searchParams }: Props) {
  const { error } = await searchParams;
  if (!error && (await sessionUser())) redirect('/builder');
  const message = signInMessage(error);

  return (
    <main className="min-h-dvh bg-bg-alt">
      <div className="portal-step-strip" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="grid min-h-[calc(100dvh-4px)] lg:grid-cols-2">
        <section className="hero-grid flex flex-col justify-between gap-5 border-b border-border bg-bg px-5 py-5 sm:px-8 lg:border-r lg:border-b-0 lg:px-12 lg:py-8">
          <div className="flex items-center justify-between gap-4">
            <BrandMark href="/" label="University of Cape Coast" compact />
            <ThemeSelector />
          </div>

          <div className="my-auto max-w-[540px]">
            <p className="type-label text-lime">Builder Portal</p>
            <h1 className="mt-2 font-display text-3xl leading-[1.08] font-medium tracking-[-0.025em] text-text-strong sm:text-4xl lg:text-[42px]">
              Track sessions, builds and growth.
            </h1>

            {/* Compact preview chips on mobile so both preview and sign-in fit within one viewport */}
            <div className="mt-4 flex flex-wrap gap-1.5 sm:hidden" aria-label="Portal highlights">
              {WHAT_YOU_DO.map((item) => {
                const Icon = item.icon;
                return (
                  <span key={item.title} className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card px-2.5 py-1 text-xs font-medium text-text-strong">
                    <Icon size={12} aria-hidden className={item.tone} />
                    <span>{item.title}</span>
                  </span>
                );
              })}
            </div>

            {/* Live visual portal preview + 4 compact tiles on tablet/desktop */}
            <div className="portal-signin-visual mt-5 hidden p-4 sm:block">
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                <div className="flex items-center gap-3.5">
                  <XpRing level={3} progress={0.72} xp={260} toNext={40} size="sm" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-text-strong">Sample Builder Pass</p>
                      <span className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-2 py-0.5 font-display text-[10px] font-medium text-lime">
                        <Sparkles size={10} aria-hidden />
                        Checked in
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-xs text-text-muted">Level 3 · 40 XP to next · Streak 4 sessions</p>
                  </div>
                </div>
                <span className="rounded-sm border border-border-strong bg-bg px-2 py-1 font-display text-[11px] text-text-muted">CLF-C02 · 4/6</span>
              </div>

              <ul className="relative z-10 mt-3.5 grid gap-2.5 sm:grid-cols-2">
                {WHAT_YOU_DO.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="rounded-sm border border-border bg-bg/90 p-3">
                      <div className="flex items-center gap-2">
                        <Icon size={15} aria-hidden className={item.tone} />
                        <p className="text-sm font-semibold text-text-strong">{item.title}</p>
                      </div>
                      <p className="mt-1 text-xs text-text-muted">{item.copy}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <p className="hidden text-xs text-text-muted sm:block">
            Event RSVPs still happen on Meetup. The Builder Portal tracks your attendance, materials, roadmaps and projects.
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
          <div className="portal-hero-card w-full max-w-[400px] p-6 sm:p-7">
            <p className="type-label text-text-muted">Campus sign-in</p>
            <h2 className="mt-1.5 font-sans text-2xl font-semibold tracking-tight text-text-strong sm:text-3xl">Sign in</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Continue with Google. First time here? Signing in creates your account and opens a quick 3-step setup.
            </p>

            {message && (
              <p role="alert" className="mt-4 rounded-sm border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">
                {message}
              </p>
            )}

            <div className="mt-6">
              <GoogleSignIn callbackURL="/builder" errorCallbackURL="/sign-in" label="Continue with Google" className="w-full justify-center" />
            </div>

            <div className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-text-muted">
              <p>
                We store your name, email and the profile you fill in. Read the{' '}
                <Link href="/privacy" className="text-text-strong underline underline-offset-4">
                  privacy notice
                </Link>
                .
              </p>
              <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
                <span>
                  Core team?{' '}
                  <Link href="/admin/sign-in" className="text-text-strong underline underline-offset-4">
                    Dashboard sign-in
                  </Link>
                </span>
                <span aria-hidden>·</span>
                <Link href="/" className="text-text-strong underline underline-offset-4">
                  Back to home
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
