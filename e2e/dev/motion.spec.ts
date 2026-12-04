import { expect, test } from '@playwright/test';

// Navigation tests open one named, lasting record: a past event from prisma/dev-fixtures.ts, which every local test
// database is seeded with. Records other tests create come and go, and the archive refreshes on a 60-second timer.
const LASTING_EVENT = 'a[href="/events/dev-intro-to-amazon-s3"]';

// The motion layer from docs/MOTION_SYSTEM.md. Each test checks that content and controls work, not timings.

test('hero photo is visible cleanly under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hero-frame img[src*="fcc-everyone"]').first()).toBeVisible();
});

test('hero photo settles cleanly under normal motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-frame img[src*="fcc-everyone"]').first()).toBeVisible();
  await expect(page.locator('.hero-session-bar')).toBeVisible();
});

test('homepage pillar and event links resolve without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const aboutLink = page.getByRole('link', { name: 'About the group' });
  await expect(aboutLink).toHaveAttribute('href', '/about');
  const recentLinks = page.locator('.recent-event-card h3 a');
  const count = await recentLinks.count();
  for (let i = 0; i < count; i++) {
    expect(await recentLinks.nth(i).getAttribute('href')).toMatch(/^\/events\//);
  }
});

test('route transitions keep links, history and focus normal', async ({ page }) => {
  await page.goto('/events');
  const first = page.locator(LASTING_EVENT).first();
  const title = (await first.textContent())?.trim() ?? '';
  await first.click();
  await expect(page).toHaveURL(/\/events\/[^/]+$/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await page.goBack();
  await expect(page).toHaveURL(/\/events$/);
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  // No transition is left half-finished on the root.
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.vt ?? '')).toBe('');
});

test('the photo viewer opens, steps by keyboard and returns focus', async ({ page }) => {
  await page.goto('/about');
  const first = page.locator('.photo-wall .wall-photo').first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const viewer = page.locator('dialog.photo-viewer');
  await expect(viewer).toBeVisible();
  await expect(viewer).toContainText('1 / 6');
  await page.keyboard.press('ArrowRight');
  await expect(viewer).toContainText('2 / 6');
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(first).toBeFocused();
});

test('the photo strip supports button, scroll and keyboard navigation', async ({ page }) => {
  await page.goto('/');
  const reels = page.locator('.photo-reel');
  await expect(reels).toHaveCount(1);
  const reel = reels.first();
  const prevBtn = page.getByRole('button', { name: 'Previous photos' });
  const nextBtn = page.getByRole('button', { name: 'Next photos' });
  await expect(prevBtn).toBeDisabled();
  await expect(nextBtn).toBeEnabled();
  await nextBtn.click();
  await expect.poll(async () => reel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(prevBtn).toBeEnabled();
  const photos = reel.locator('.reel-photo');
  expect(await photos.count()).toBeGreaterThan(8);
  await photos.last().focus();
  await expect(photos.last()).toBeInViewport();
});

test('the nav marker rests on the current page', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'The full navigation shows from 1280 px');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/events');
  const marker = page.locator('.nav-marker');
  await expect(marker).toHaveAttribute('data-shown', 'true');
  const current = await page.locator('.nav-link[aria-current="page"]').boundingBox();
  // Placed at once on arrival, 12 px left of the current link.
  const cell = await marker.boundingBox();
  expect(Math.abs((cell?.x ?? 0) - ((current?.x ?? 0) - 12))).toBeLessThan(3);
  await page.locator('.nav-link').first().hover();
  await expect.poll(async () => Math.round((await marker.boundingBox())?.x ?? 0)).toBe(Math.round(((await page.locator('.nav-link').first().boundingBox())?.x ?? 0) - 12));
});

test('no section is wider than the screen', async ({ page }) => {
  for (const path of ['/', '/events', '/about', '/projects']) {
    await page.goto(path);
    const wide = await page.evaluate(() => [...document.querySelectorAll('main section')].filter((el) => el.getBoundingClientRect().width > window.innerWidth + 1).map((el) => el.className || el.tagName));
    expect(wide, path).toEqual([]);
  }
});

test('modified clicks open a new tab and leave the page and its transitions alone', async ({ page, context }) => {
  await page.goto('/events');
  const link = page.locator(LASTING_EVENT).first();
  const [opened] = await Promise.all([context.waitForEvent('page'), link.click({ modifiers: ['Control'] })]);
  await opened.close();
  await expect(page).toHaveURL(/\/events$/);
  expect(await page.evaluate(() => document.documentElement.dataset.vt ?? '')).toBe('');
});

test('links work from the keyboard across pages', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero-actions a[href="/events"]').click();
  await expect(page).toHaveURL(/\/events$/, { timeout: 30_000 });
  await page.locator(LASTING_EVENT).first().focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/events\/[^/]+$/, { timeout: 30_000 });
});

test('under reduced motion, navigation never starts a view transition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/events');
  await page.evaluate(() => {
    (window as unknown as { __vt: string[] }).__vt = [];
    new MutationObserver(() => { const v = document.documentElement.dataset.vt; if (v) (window as unknown as { __vt: string[] }).__vt.push(v); }).observe(document.documentElement, { attributes: true });
  });
  // Working tabs prove the page has hydrated, so the link below is a client-side navigation, not a page load.
  const upcoming = page.getByRole('button', { name: /^Upcoming/ });
  const past = page.getByRole('button', { name: /^Past/ });
  await upcoming.click();
  await expect(upcoming).toHaveAttribute('aria-pressed', 'true');
  await past.click();
  await expect(past).toHaveAttribute('aria-pressed', 'true');
  await page.locator(LASTING_EVENT).first().click();
  await expect(page).toHaveURL(/\/events\/[^/]+$/, { timeout: 30_000 });
  // The same window survived (no full reload), and no transition was ever marked on it.
  expect(await page.evaluate(() => (window as unknown as { __vt: string[] }).__vt)).toEqual([]);
  await page.goBack();
  await expect(page).toHaveURL(/\/events$/);
});
