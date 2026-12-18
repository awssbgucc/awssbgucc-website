import { expect, test } from '@playwright/test';

test('reduced motion shows every section finished, with no hidden reveals', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.classList.contains('motion-ready'))).toBe(false);
  const line = page.locator('.hero-line > span').first();
  expect(await line.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  const hidden = await page.locator('[data-reveal]').evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity === '0').length);
  expect(hidden).toBe(0);
  const ring = page.locator('#about .pixel-ring');
  expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});

test('the hero shows a real campus photograph and the next session or bootcamp bar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-frame img[src*="fcc-everyone"]')).toBeVisible();
  await expect(page.locator('.hero-session-bar')).toContainText(/Next session|Weekly bootcamp/);
});

test('the homepage tiles, statement and bootcamp session steps render cleanly with readable headings', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: /A community where UCC students learn, build and connect/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Mission and vision' })).toHaveAttribute('href', '/about#mission');
  const tiles = page.locator('.pillar-tile');
  await expect(tiles).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await expect(tiles.nth(i).getByRole('heading', { level: 3 })).toBeVisible();
  }
  // The bootcamp's four steps "At every session", now one line of steps (18 Dec 2026).
  const steps = page.locator('.programme-flow li');
  await expect(steps).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await steps.nth(i).scrollIntoViewIfNeeded();
    await expect(steps.nth(i).locator('strong')).toBeVisible();
  }
  // Twelve photos in the strip, the looping copy hidden from assistive technology.
  await expect(page.locator('.photo-strip-frame:not([aria-hidden])')).toHaveCount(12);
});

test('the desktop Community menu opens, closes on Escape and reaches its pages', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  // The nav sets its marker live once React has hydrated; a click before that does nothing.
  await expect(nav.locator('.nav-links')).toHaveAttribute('data-marker', 'live');
  const button = nav.getByRole('button', { name: 'Community' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(nav.getByRole('link', { name: /^Projects/ })).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  for (const name of ['Projects', 'Team', 'Writing', 'Resources']) {
    await expect(nav.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await button.click();
  await nav.getByRole('link', { name: /^Team/ }).click();
  await expect(page).toHaveURL(/\/team$/, { timeout: 30_000 });
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Community' })).toHaveAttribute('data-current', 'true');
});

test('the about page carries the full mission and vision', async ({ page }) => {
  await page.goto('/about#mission');
  await expect(page.locator('#mission').getByRole('heading', { level: 2, name: 'Mission and vision' })).toBeVisible();
});

test('mobile menu contains focus, closes on Escape and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab');
    expect(await menu.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(menu).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.getByRole('link', { name: /Events$/ }).click();
  // next dev compiles the route on the first client navigation, which can take several seconds on this laptop.
  await expect(page).toHaveURL(/\/events$/, { timeout: 30_000 });
  await expect(menu).not.toBeVisible();
});

test('event filters swap the list without leaving rows hidden', async ({ page }) => {
  await page.goto('/events');
  const past = page.getByRole('button', { name: /^Past/ });
  await past.click();
  await expect(past).toHaveAttribute('aria-pressed', 'true');
  const rows = page.locator('#past-events .event-row');
  const count = await rows.count();
  if (count === 0) return;
  await expect(rows.first()).toBeVisible();
  const talk = page.getByRole('group', { name: 'Filter by type' }).getByRole('button', { name: 'Talk' });
  if (await talk.count()) {
    await talk.click();
    await expect(rows.first()).toBeVisible();
  }
});

test('the next-up block counts down in four square cells when something is coming', async ({ page }) => {
  await page.goto('/');
  const block = page.locator('.next-up');
  test.skip((await block.count()) === 0, 'Nothing upcoming in this database.');
  await block.scrollIntoViewIfNeeded();
  await expect(block.locator('.home-count li')).toHaveCount(4);
  const first = await block.locator('.home-count li strong').last().textContent();
  await expect.poll(async () => block.locator('.home-count li strong').last().textContent(), { timeout: 5_000 }).not.toBe(first);
});
