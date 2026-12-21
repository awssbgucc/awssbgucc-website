import { SITE_URL } from '@/lib/site';

export async function readBodyUpTo(request: Request, limit: number) {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function stripPort(address: string): string {
  const trimmed = address.trim();
  if (trimmed.startsWith('[')) {
    const closeIdx = trimmed.indexOf(']');
    if (closeIdx > 1) return trimmed.slice(1, closeIdx);
  }
  // Single colon indicates IPv4:port; multiple colons indicates a bare IPv6 address.
  const firstColon = trimmed.indexOf(':');
  if (firstColon > 0 && firstColon === trimmed.lastIndexOf(':')) {
    return trimmed.slice(0, firstColon);
  }
  return trimmed;
}

/**
 * Extracts the best available client IP without trusting spoofed leftmost X-Forwarded-For values.
 * Prefers proxy-owned headers (CloudFront/Amplify viewer address, CF-Connecting-IP, X-Real-IP),
 * then falls back to the rightmost X-Forwarded-For hop appended by the reverse proxy.
 */
export function clientIp(request: Request) {
  const cfViewer = request.headers.get('cloudfront-viewer-address');
  if (cfViewer && cfViewer.trim()) {
    return stripPort(cfViewer).slice(0, 64) || 'unknown';
  }
  const cfConnecting = request.headers.get('cf-connecting-ip');
  if (cfConnecting && cfConnecting.trim()) {
    return cfConnecting.trim().slice(0, 64);
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp && realIp.trim()) {
    return realIp.trim().slice(0, 64);
  }
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1].slice(0, 64);
  }
  return 'unknown';
}

/**
 * Rejects cross-site state-changing requests using Fetch Metadata and the Origin header.
 * Requests without an Origin header are permitted only if Sec-Fetch-Site is not cross-site.
 */
export function assertSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite === 'cross-site') return false;

  const originHeader = request.headers.get('origin')?.trim();
  if (!originHeader) return true;

  let originUrl: URL;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return false;
  }

  const allowedOrigins = new Set<string>();
  try {
    allowedOrigins.add(new URL(SITE_URL).origin);
  } catch {
    // Ignore malformed SITE_URL.
  }

  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))?.split(',')[0].trim();
  if (host) {
    let proto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();
    if (!proto) {
      try {
        proto = new URL(request.url).protocol.replace(/:$/, '');
      } catch {
        proto = 'https';
      }
    }
    if (proto === 'http' || proto === 'https') {
      try {
        allowedOrigins.add(new URL(`${proto}://${host}`).origin);
      } catch {
        // Ignore malformed host header.
      }
    }
  }

  return allowedOrigins.has(originUrl.origin);
}

/** Sanitises a filename for Content-Disposition so headers cannot be injected or traversed. */
export function safeDownloadFilename(name: string, fallback = 'download'): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.-]+/, '')
    .slice(0, 120);
  return cleaned || fallback;
}
