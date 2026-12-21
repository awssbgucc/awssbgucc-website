import { describe, expect, it } from 'vitest';
import { assertSameOrigin, clientIp, safeDownloadFilename } from './http';

function req(url: string, headers: Record<string, string> = {}) {
  return new Request(url, { method: 'POST', headers });
}

describe('clientIp', () => {
  it('prefers cloudfront-viewer-address and strips IPv4 and IPv6 ports', () => {
    expect(clientIp(req('https://awssbgucc.com/api/contact', { 'cloudfront-viewer-address': '198.51.100.9:54321' }))).toBe('198.51.100.9');
    expect(clientIp(req('https://awssbgucc.com/api/contact', { 'cloudfront-viewer-address': '[2001:db8::1]:44321' }))).toBe('2001:db8::1');
  });

  it('uses the rightmost x-forwarded-for hop so spoofed leftmost entries are ignored', () => {
    expect(clientIp(req('https://awssbgucc.com/api/contact', { 'x-forwarded-for': '1.2.3.4, 198.51.100.7' }))).toBe('198.51.100.7');
  });

  it('falls back to x-real-ip and unknown', () => {
    expect(clientIp(req('https://awssbgucc.com/api/contact', { 'x-real-ip': '203.0.113.10' }))).toBe('203.0.113.10');
    expect(clientIp(req('https://awssbgucc.com/api/contact'))).toBe('unknown');
  });
});

describe('assertSameOrigin', () => {
  it('allows same-origin requests and requests without origin headers', () => {
    expect(assertSameOrigin(req('https://awssbgucc.com/api/uploads', { host: 'awssbgucc.com', origin: 'https://awssbgucc.com' }))).toBe(true);
    expect(assertSameOrigin(req('http://localhost:3000/api/uploads', { host: 'localhost:3000', origin: 'http://localhost:3000' }))).toBe(true);
    expect(assertSameOrigin(req('https://awssbgucc.com/api/uploads'))).toBe(true);
  });

  it('blocks cross-site fetch metadata, mismatched origins, and malformed origins', () => {
    expect(assertSameOrigin(req('https://awssbgucc.com/api/uploads', { 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(assertSameOrigin(req('https://awssbgucc.com/api/uploads', { host: 'awssbgucc.com', origin: 'https://evil.example' }))).toBe(false);
    expect(assertSameOrigin(req('https://awssbgucc.com/api/uploads', { host: 'awssbgucc.com', origin: 'not-a-url' }))).toBe(false);
  });
});

describe('safeDownloadFilename', () => {
  it('strips quotes, newlines, slashes, and traversal sequences', () => {
    expect(safeDownloadFilename('sbg-ucc-ama.json')).toBe('sbg-ucc-ama.json');
    expect(safeDownloadFilename('../../etc/passwd"\r\nX-Injected: 1')).toBe('etc-passwd---X-Injected--1');
    expect(safeDownloadFilename('...', 'fallback.csv')).toBe('fallback.csv');
  });
});
