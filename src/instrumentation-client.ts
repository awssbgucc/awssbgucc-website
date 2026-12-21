import * as Sentry from '@sentry/nextjs';
import { z } from 'zod';

// Zod checks whether eval works by calling new Function the first time a schema is built. The Content Security Policy
// blocks it (src/lib/csp.ts), and the browser reports the attempt as a violation on every page that loads a form's
// schema. Jitless mode skips that check. This file runs before any page code, so it is set before the first schema.
z.config({ jitless: true });

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    stackFrameVariables: false,
  },
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
  tunnel: '/monitoring',
  tracesSampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
