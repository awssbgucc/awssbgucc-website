import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/member';
import { normaliseCode, suggestHandle } from '@/lib/platform/rules';
import { WelcomeForm } from './WelcomeForm';

export const metadata: Metadata = { title: 'Set up your profile' };

type Props = { searchParams: Promise<{ ref?: string }> };

export default async function WelcomePage({ searchParams }: Props) {
  const { user, profile } = await requireUser();
  if (profile?.onboardedAt) redirect('/builder');
  // An invite code from a share link starts in the referral field. The member can still clear it.
  const ref = normaliseCode((await searchParams).ref ?? '').slice(0, 20);
  return (
    <main className="min-h-dvh bg-bg">
      <WelcomeForm name={user.name} handle={suggestHandle(user.name || user.email.split('@')[0])} email={user.email} initialReferral={ref} />
    </main>
  );
}
