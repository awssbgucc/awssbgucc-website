import { describe, expect, it } from 'vitest';
import { computeGettingStarted, getRoadmapTrack, recommendForInterests, ROADMAP_TRACKS } from './roadmaps';

describe('roadmap tracks', () => {
  it('contains three distinct AWS certification tracks with six milestones each', () => {
    expect(ROADMAP_TRACKS).toHaveLength(3);
    for (const track of ROADMAP_TRACKS) {
      expect(track.milestones).toHaveLength(6);
      expect(getRoadmapTrack(track.key)?.code).toBe(track.code);
    }
    expect(getRoadmapTrack('unknown')).toBeNull();
  });
});

describe('interest recommendations', () => {
  it('surfaces interest-matched guides first and pads with curated picks', () => {
    const items = recommendForInterests(['Serverless', 'Generative AI'], 'https://builder.aws.com/community/student-builder-groups');
    expect(items).toHaveLength(4);
    expect(items[0].matchLabel).toBe('Matches Serverless');
    expect(items[1].matchLabel).toBe('Matches Generative AI');
    expect(new Set(items.map((i) => i.url)).size).toBe(4);
  });

  it('returns four core picks when no interests are chosen', () => {
    const items = recommendForInterests([], 'https://builder.aws.com/community/student-builder-groups');
    expect(items).toHaveLength(4);
    expect(items.every((i) => i.matchLabel === 'Core group pick')).toBe(true);
  });
});

describe('getting started checklist', () => {
  it('tracks completed vs remaining onboarding milestones', () => {
    const steps = computeGettingStarted({
      hasBioOrLinks: true,
      sessionsAttended: 0,
      submissionsOrProjects: 0,
      hasCustomisedOrTrack: false,
      checkInOpen: true,
    });
    expect(steps.filter((s) => s.done)).toHaveLength(1);
    expect(steps[1].href).toBe('/builder/check-in');
  });
});
