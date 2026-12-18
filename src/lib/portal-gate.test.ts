import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({ currentAdmin: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

const { currentAdmin } = await import('@/lib/auth');
const { gatePortal, portalOpen } = await import('./portal-gate');

describe('portal gate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(currentAdmin).mockReset();
  });

  it('keeps the portal closed in production unless PORTAL_OPEN is true', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('PORTAL_OPEN', '');
    expect(portalOpen()).toBe(false);
    vi.stubEnv('PORTAL_OPEN', 'true');
    expect(portalOpen()).toBe(true);
  });

  it('sends members to the coming soon page and lets admins through', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('PORTAL_OPEN', '');
    vi.mocked(currentAdmin).mockResolvedValueOnce(null);
    await expect(gatePortal()).rejects.toThrow('redirect:/portal');
    vi.mocked(currentAdmin).mockResolvedValueOnce({ email: 'a@b.co' } as never);
    await expect(gatePortal()).resolves.toBeUndefined();
  });
});
