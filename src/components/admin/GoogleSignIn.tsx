'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { authClient } from '@/lib/auth-client';

type GoogleSignInProps = { callbackURL?: string; errorCallbackURL?: string; label?: string; className?: string; variant?: 'button' | 'row' };

/** Google's own G, which its sign-in guidelines ask for beside the words. */
function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-6">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * The button stays locked from the click until the browser leaves for Google, so it visibly registered.
 * If the request to start sign-in fails, it says so instead of doing nothing.
 */
export function GoogleSignIn({ callbackURL = '/admin', errorCallbackURL = '/admin/sign-in', label = 'Sign in with Google', className = '', variant = 'button' }: GoogleSignInProps) {
  const [state, setState] = useState<'idle' | 'starting' | 'failed'>('idle');

  async function start() {
    setState('starting');
    try {
      const { error } = await authClient.signIn.social({ provider: 'google', callbackURL, errorCallbackURL });
      if (error) setState('failed');
    } catch {
      setState('failed');
    }
  }

  const failed = state === 'failed' && (
    <p role="alert" className="mt-3 text-sm font-medium text-danger">
      Sign in could not start. Check your connection and try again.
    </p>
  );

  if (variant === 'row') {
    return (
      <>
        <button
          type="button"
          onClick={start}
          disabled={state === 'starting'}
          className={`pt-go grid h-[68px] w-full grid-cols-[auto_1fr_auto] items-center gap-3.5 border-y border-border-strong px-3.5 text-left text-text-strong disabled:opacity-60 sm:h-20 sm:gap-5 sm:px-5 ${className}`}
        >
          <span className="grid size-11 place-items-center bg-white">
            <GoogleG />
          </span>
          <span className="font-display text-lg font-medium tracking-tight sm:text-2xl">{state === 'starting' ? 'Opening Google' : label}</span>
          <span aria-hidden className="font-display text-lg font-medium sm:text-2xl">
            &gt;
          </span>
        </button>
        {failed}
      </>
    );
  }

  return (
    <>
      <Button onClick={start} disabled={state === 'starting'} className={`disabled:opacity-60 ${className}`}>
        {state === 'starting' ? 'Opening Google' : label}
      </Button>
      {failed}
    </>
  );
}
