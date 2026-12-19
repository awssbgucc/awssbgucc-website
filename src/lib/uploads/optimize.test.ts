import { describe, expect, it } from 'vitest';
import { fitDimensions, shouldUseOptimized, UPLOAD_IMAGE_TARGETS, webpFileName } from './optimize';

describe('fitDimensions', () => {
  it('keeps images already within the maximum bound unchanged', () => {
    expect(fitDimensions(1200, 800, 1600)).toEqual({ width: 1200, height: 800, resized: false });
    expect(fitDimensions(960, 960, 960)).toEqual({ width: 960, height: 960, resized: false });
  });

  it('scales wide and tall images down proportionally', () => {
    expect(fitDimensions(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200, resized: true });
    expect(fitDimensions(2400, 3200, 1600)).toEqual({ width: 1200, height: 1600, resized: true });
    expect(fitDimensions(2000, 2000, 960)).toEqual({ width: 960, height: 960, resized: true });
  });

  it('clamps extreme aspect ratios to at least 1px', () => {
    expect(fitDimensions(10000, 1, 640)).toEqual({ width: 640, height: 1, resized: true });
  });
});

describe('webpFileName', () => {
  it('replaces known image extensions with .webp', () => {
    expect(webpFileName('photo.JPG')).toBe('photo.webp');
    expect(webpFileName('banner.jpeg')).toBe('banner.webp');
    expect(webpFileName('logo.png')).toBe('logo.webp');
    expect(webpFileName('already.webp')).toBe('already.webp');
  });

  it('appends .webp when there is no image extension', () => {
    expect(webpFileName('image')).toBe('image.webp');
    expect(webpFileName('')).toBe('upload.webp');
  });
});

describe('shouldUseOptimized', () => {
  it('rejects non-webp or empty output blobs', () => {
    expect(shouldUseOptimized({ type: 'image/png', size: 10000 }, { type: 'image/png', size: 5000 }, true)).toBe(false);
    expect(shouldUseOptimized({ type: 'image/jpeg', size: 10000 }, { type: 'image/webp', size: 0 }, true)).toBe(false);
  });

  it('accepts resized webp output or smaller unresized webp output', () => {
    expect(shouldUseOptimized({ type: 'image/jpeg', size: 500_000 }, { type: 'image/webp', size: 120_000 }, true)).toBe(true);
    expect(shouldUseOptimized({ type: 'image/png', size: 80_000 }, { type: 'image/webp', size: 25_000 }, false)).toBe(true);
    expect(shouldUseOptimized({ type: 'image/png', size: 4_000 }, { type: 'image/webp', size: 6_000 }, false)).toBe(false);
  });
});

describe('UPLOAD_IMAGE_TARGETS', () => {
  it('defines sensible bounds for every upload folder', () => {
    expect(UPLOAD_IMAGE_TARGETS.partners.maxDimension).toBe(640);
    expect(UPLOAD_IMAGE_TARGETS.team.maxDimension).toBe(960);
    expect(UPLOAD_IMAGE_TARGETS.events.maxDimension).toBe(1600);
  });
});
