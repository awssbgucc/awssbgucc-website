'use client';

import { useEffect } from 'react';

/** How long the intro may cover the page, in ms: its 1.75 second run plus a little slack. */
export const INTRO_MAX_MS = 2000;

/**
 * Takes the first-visit intro off the page once it has had its time, whatever the browser did with the animation.
 * The CSS already ends it hidden; this is the second lock, because a phone browser left it frozen on screen once
 * (10 Dec 2026). It marks <html> with data-intro-done, which removes the intro and nothing else.
 */
export function IntroDismiss() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro === 'seen') return;
    // Time since navigation start, so a slow hydration does not keep the intro up longer.
    const wait = Math.max(0, INTRO_MAX_MS - performance.now());
    const timer = window.setTimeout(() => { root.dataset.introDone = ''; }, wait);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
