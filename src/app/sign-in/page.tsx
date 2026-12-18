import type { Metadata } from 'next';
import '@/styles/portal.css';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GoogleSignIn } from '@/components/admin/GoogleSignIn';
import { StampPass } from '@/components/builder/StampPass';
import { BrandMark } from '@/components/ui/BrandMark';
import { ThemeSelector } from '@/components/ui/ThemeSelector';
import { signInMessage } from '@/lib/auth-rules';
import { gatePortal } from '@/lib/portal-gate';
import { sessionUser } from '@/lib/member';
import { stampSlots } from '@/lib/platform/portal';
import { normaliseCode } from '@/lib/platform/rules';

export const metadata: Metadata = { title: 'Sign in to the Builder Portal', robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ error?: string; ref?: string }> };

/** An invite code from a share link, kept only if it looks like one. */
function inviteCode(ref: string | undefined) {
  const code = ref ? normaliseCode(ref) : '';
  return /^[A-Z0-9]{4,20}$/.test(code) ? code : null;
}

const EMPTY_SLOTS = stampSlots([], new Set(), new Date(0));

export default async function MemberSignInPage({ searchParams }: Props) {
  await gatePortal();
  const { error, ref } = await searchParams;
  const code = inviteCode(ref);
  const next = code ? `/builder/welcome?ref=${code}` : '/builder';
  if (!error && (await sessionUser())) redirect(next);
  const message = signInMessage(error);

  return (
    <main className="grid min-h-dvh grid-cols-[minmax(0,1fr)] bg-bg lg:grid-cols-[1.05fr_1fr]">
      <section className="pt-grid-bg relative order-2 grid place-items-center border-t border-border bg-bg-alt px-4 pt-6 pb-14 lg:order-1 lg:border-t-0 lg:border-r lg:p-14">
        <StampPass profile={null} slots={EMPTY_SLOTS} stamps={0} className="pt-assemble w-full max-w-[480px]" />
        <p className="absolute bottom-4 left-4 font-display text-xs text-text-muted lg:bottom-7 lg:left-14">A stamp for every meeting. XP for everything in between.</p>
      </section>

      <section className="order-1 flex flex-col justify-center px-5 pt-6 pb-8 sm:px-10 lg:order-2 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <BrandMark href="/" label="Builder Portal" />
          <ThemeSelector />
        </div>

        <div className="mt-8 max-w-[620px] lg:my-auto lg:pt-10">
          <h1 aria-label="Builder Portal" className="font-display text-[30px] leading-[1.04] font-medium text-text-strong sm:text-[40px] lg:text-[clamp(32px,3.6vw,54px)]">
            <span aria-hidden className="pt-type">
              <span className="text-sbg-green">&gt; </span>Builder Portal
            </span>
            <span aria-hidden className="pt-cursor" />
          </h1>
          <p className="mt-4 max-w-[36ch] text-base text-text-muted sm:text-lg">Collect a stamp at every meeting. Earn XP between them with challenges and invites.</p>

          {code && (
            <p className="mt-5 inline-block border border-sbg-green px-2.5 py-1.5 font-display text-xs text-text-strong">
              Invite code {code} is saved for your first sign-in.
            </p>
          )}

          {message && (
            <p role="alert" className="mt-5 border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">
              {message}
            </p>
          )}

          <div className="mt-7 sm:mt-10">
            <GoogleSignIn variant="row" callbackURL={next} errorCallbackURL={code ? `/sign-in?ref=${code}` : '/sign-in'} label="Continue with Google" />
          </div>

          <p className="mt-4 text-sm text-text-muted">First time here? Signing in creates your account and opens a short setup. RSVPs still happen on Meetup.</p>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-text-muted">
            <Link href="/privacy" className="underline underline-offset-4 hover:text-text-strong">
              Privacy notice
            </Link>
            <Link href="/admin/sign-in" className="underline underline-offset-4 hover:text-text-strong">
              Core team sign-in
            </Link>
            <Link href="/" className="underline underline-offset-4 hover:text-text-strong">
              Public site
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
