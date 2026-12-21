import { createHash } from 'node:crypto';
import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';
import { contentSecurityPolicy } from './src/lib/csp';
import { INTRO_SCRIPT } from './src/lib/intro';
import { THEME_SCRIPT } from './src/lib/theme';

// Uploaded images are served from the S3 bucket. Read at build time, so the build needs S3_PUBLIC_BASE_URL.
const uploads = process.env.S3_PUBLIC_BASE_URL ? new URL(process.env.S3_PUBLIC_BASE_URL) : null;

// Nothing on the site is framed or uses the camera, microphone or location, so all of it can be refused.
// Refusing frames stops another site loading the dashboard invisibly and steering an admin's clicks.
// HSTS is ignored over plain HTTP, so local work is unaffected.
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

// The Content Security Policy (src/lib/csp.ts). Public pages get the fixed form here; the portal, the dashboard
// and the sign-in pages get a per-request nonce from src/middleware.ts, which reads these two values. The hashes
// let the root layout's inline theme and intro scripts run there without a nonce, so public pages stay cacheable.
const dev = process.env.NODE_ENV === 'development';
const CSP_UPLOADS_ORIGIN = uploads?.origin ?? '';
const CSP_SCRIPT_HASHES = [THEME_SCRIPT, INTRO_SCRIPT].map((script) => `sha256-${createHash('sha256').update(script).digest('base64')}`).join(' ');
const PUBLIC_PAGES = '/:path((?!admin(?:/|$)|builder(?:/|$)|sign-in(?:/|$)).*)';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // PORTAL_OPEN is read at build time too, so the portal gate (src/lib/portal-gate.ts) behaves the same everywhere.
  env: { CSP_UPLOADS_ORIGIN, CSP_SCRIPT_HASHES, PORTAL_OPEN: process.env.PORTAL_OPEN ?? '' },
  headers: async () => [
    { source: '/:path*', headers: SECURITY_HEADERS },
    { source: PUBLIC_PAGES, headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy({ uploadsOrigin: CSP_UPLOADS_ORIGIN, dev }) }] },
  ],
  // Portal addresses from before the December 2026 redesign. Plain HTTP redirects, so old links and notifications
  // never render the portal layout on the way.
  redirects: async () => [
    { source: '/builder/progress', destination: '/builder/me', permanent: false },
    { source: '/builder/rewards', destination: '/builder/me?tab=rewards', permanent: false },
    { source: '/builder/profile', destination: '/builder/me?tab=settings', permanent: false },
    { source: '/builder/challenges', destination: '/builder/build', permanent: false },
    { source: '/builder/projects', destination: '/builder/build?tab=projects', permanent: false },
    { source: '/builder/community', destination: '/builder/build?tab=people', permanent: false },
    { source: '/builder/lab', destination: '/builder/build', permanent: false },
  ],
  // A separate output folder lets a local review build run beside next dev, which owns .next.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // Keep production prerendering within this laptop's memory budget.
  experimental: { cpus: 1 },
  // Static photos in public/media/ are pre-encoded to WebP by scripts/prepare-media.py, and admin/builder uploads
  // are resized and compressed to WebP in the browser before going to S3 (src/lib/uploads/optimize.ts). Serving
  // images directly keeps Vercel Image Optimization transformations at zero.
  images: {
    unoptimized: true,
    remotePatterns: uploads
      ? [{ protocol: 'https', hostname: uploads.hostname, pathname: '/{events,team,partners,posts,projects,speakers}/**' }]
      : [],
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || 'aws-sbg-ucc',
  project: process.env.SENTRY_PROJECT || 'website',
  sentryUrl: process.env.SENTRY_URL || 'https://de.sentry.io/',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
