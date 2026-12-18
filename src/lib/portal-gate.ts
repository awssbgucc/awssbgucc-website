import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/auth';

/**
 * The builder portal is still being refined (Joel, 18 Dec 2026), so on the live site members see a coming soon page
 * and only the core team can open it. Set PORTAL_OPEN=true in the hosting environment to open it to everyone.
 * Local development always has it open.
 */
export function portalOpen() {
  return process.env.PORTAL_OPEN === 'true' || process.env.NODE_ENV === 'development';
}

export const PORTAL_SOON_PATH = '/portal';

/** Sends anyone but an admin to the coming soon page while the portal is closed. */
export async function gatePortal() {
  if (portalOpen()) return;
  if (await currentAdmin()) return;
  redirect(PORTAL_SOON_PATH);
}
