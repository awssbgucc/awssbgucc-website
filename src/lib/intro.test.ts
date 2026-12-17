import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { INTRO_KEY, INTRO_SCRIPT } from './intro';

/** Runs the head script against a fake page and returns what it set. */
function run(pathname: string, stored: Record<string, string> = {}, storageThrows = false) {
  const attributes: Record<string, string> = {};
  const store = { ...stored };
  const sessionStorage = {
    getItem: (key: string) => { if (storageThrows) throw new Error('blocked'); return store[key] ?? null; },
    setItem: (key: string, value: string) => { if (storageThrows) throw new Error('blocked'); store[key] = value; },
  };
  const document = { documentElement: { setAttribute: (name: string, value: string) => { attributes[name] = value; } } };
  runInNewContext(INTRO_SCRIPT, { document, sessionStorage, location: { pathname } });
  return { intro: attributes['data-intro'], store };
}

describe('first-visit intro', () => {
  it('plays on the first public page of a session and remembers it', () => {
    const first = run('/events');
    expect(first.intro).toBeUndefined();
    expect(first.store[INTRO_KEY]).toBe('1');
    expect(run('/', first.store).intro).toBe('seen');
  });

  it('never plays on the portal, the dashboard, sign-in or the styleguide', () => {
    for (const path of ['/builder', '/builder/progress', '/admin', '/admin/members', '/sign-in', '/styleguide']) {
      expect(run(path).intro, path).toBe('seen');
    }
    expect(run('/builders/someone').intro).toBeUndefined();
  });

  it('never plays on the Community Day pages, and leaves the session free to play it later', () => {
    for (const path of ['/scd', '/scd/speakers', '/scd/volunteers', '/scd/sponsor']) {
      const visit = run(path);
      expect(visit.intro, path).toBe('seen');
      expect(visit.store[INTRO_KEY], path).toBeUndefined();
    }
    expect(run('/scdx').intro).toBeUndefined();
  });

  it('counts blocked storage as seen', () => {
    expect(run('/', {}, true).intro).toBe('seen');
  });
});
