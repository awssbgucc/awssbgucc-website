// Pure access rules, kept apart from Better Auth and the database so they can be tested directly.

export type Role = 'ADMIN' | 'EDITOR';

export const NO_ACCESS_MESSAGE = 'This account does not have access';

export function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

/** Codes passed back to /sign-in as ?error=, each with the message shown there. */
export const SIGN_IN_ERRORS = {
  NOT_VERIFIED: 'Google has not verified this email address, so it cannot sign in.',
  DOMAIN: 'Member accounts are open to university email addresses only. Sign in with your student email.',
  SUSPENDED: 'This account is suspended. Email the team if you think this is a mistake.',
  NO_ACCESS: NO_ACCESS_MESSAGE,
  PORTAL_CLOSED: 'The Builder Portal is not open to members yet.',
} as const;

export type SignInError = keyof typeof SIGN_IN_ERRORS;

/**
 * The message for an ?error= code, or null without one. Own keys only: a code such as "constructor"
 * would otherwise find an inherited function and crash the page.
 */
export function signInMessage(code: string | undefined) {
  if (!code) return null;
  return Object.hasOwn(SIGN_IN_ERRORS, code) ? SIGN_IN_ERRORS[code as SignInError] : 'Sign in did not work. Try again.';
}

/** Bound action arguments come back from the browser, so a role is checked at runtime too. */
export function isRole(value: unknown): value is Role {
  return value === 'ADMIN' || value === 'EDITOR';
}

/**
 * Google's tokens are used once, during sign-in, to read the verified email. The app never calls Google after
 * that, so none is kept: a copy of the database then holds no Google credentials. Applied to every account write.
 */
export function withoutProviderTokens<T extends object>(account: T) {
  return { ...account, accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null };
}

/** Empty or missing means any domain. Otherwise a comma-separated list, matched exactly. */
export function emailDomainAllowed(email: string, domains: string | null | undefined) {
  const list = (domains ?? '')
    .split(',')
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
  if (list.length === 0) return true;
  const domain = normaliseEmail(email).split('@')[1] ?? '';
  return list.includes(domain);
}

/** With no roles listed, any admin user is allowed. */
export function hasRole(role: Role, allowed: Role[]) {
  return allowed.length === 0 || allowed.includes(role);
}

/** Stops the dashboard being locked out: nobody removes themselves, or demotes or removes the last admin. */
export function adminChangeError(change: {
  actorEmail: string;
  targetEmail: string;
  targetRole: Role;
  nextRole: Role | null;
  adminCount: number;
}) {
  const { actorEmail, targetEmail, targetRole, nextRole, adminCount } = change;
  if (nextRole === null && normaliseEmail(actorEmail) === normaliseEmail(targetEmail)) return 'You cannot remove your own account.';
  if (targetRole === 'ADMIN' && nextRole !== 'ADMIN' && adminCount <= 1) return 'There must be at least one admin.';
  return null;
}

const DEFAULT_ALLOWED_HOSTS = ['localhost', 'localhost:*', '127.0.0.1', '127.0.0.1:*', '*.amplifyapp.com'];

/**
 * Dynamic Better Auth baseURL configuration.
 * Behind reverse proxies such as AWS Amplify Hosting, Next.js receives an internal localhost request URL, so we
 * trust forwarded proxy headers against an explicit host allowlist instead of letting OAuth fall back to localhost.
 * When a non-local HTTPS siteUrl is configured, localhost and wildcard amplifyapp.com defaults are excluded unless
 * explicitly listed in extraHosts.
 */
export function authBaseUrlConfig(siteUrl: string | null | undefined, extraHosts?: string | null | undefined) {
  const hosts = new Set<string>();
  let fallback = 'http://localhost:3000';
  let isProdHttps = false;

  const trimmedSite = siteUrl?.trim();
  if (trimmedSite) {
    try {
      const parsed = new URL(trimmedSite);
      if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.host) {
        hosts.add(parsed.host);
        fallback = parsed.origin;
        isProdHttps =
          parsed.protocol === 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1';
      }
    } catch {
      // Ignore malformed env values and fall back safely to the allowlist defaults.
    }
  }

  if (!isProdHttps) {
    for (const host of DEFAULT_ALLOWED_HOSTS) hosts.add(host);
  }

  for (const raw of (extraHosts ?? '').split(',')) {
    const cleaned = raw.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    if (cleaned) hosts.add(cleaned);
  }

  return { allowedHosts: [...hosts], fallback };
}

/** Allowed request origins for Better Auth CSRF and origin verification. */
export function authTrustedOrigins(
  siteUrl: string | null | undefined,
  extraHosts?: string | null | undefined,
  isProd = false,
): string[] {
  const origins = new Set<string>();
  const trimmedSite = siteUrl?.trim();
  const isLocalSite =
    !trimmedSite || /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i.test(trimmedSite);

  if (!isProd || isLocalSite) {
    origins.add('http://localhost');
    origins.add('http://localhost:*');
    origins.add('http://127.0.0.1');
    origins.add('http://127.0.0.1:*');
  }

  if (trimmedSite) {
    try {
      const parsed = new URL(trimmedSite);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        origins.add(parsed.origin);
      }
    } catch {
      // Ignore malformed env values.
    }
  }

  for (const raw of (extraHosts ?? '').split(',')) {
    const cleaned = raw.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    if (!cleaned) continue;
    if (/^(?:localhost|127\.0\.0\.1)(?::[\d*]+)?$/i.test(cleaned)) {
      origins.add(`http://${cleaned}`);
    } else {
      origins.add(`https://${cleaned}`);
    }
  }

  return [...origins];
}

/** Keeps plain HTTP cookie compatibility for local e2e production runs while enforcing secure cookies on HTTPS. */
export function authUseSecureCookies(siteUrl: string | null | undefined, isProd: boolean) {
  const trimmed = siteUrl?.trim();
  if (trimmed?.startsWith('http://')) return false;
  if (trimmed?.startsWith('https://')) return true;
  return isProd;
}
