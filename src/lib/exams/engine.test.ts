import { describe, expect, it } from 'vitest';
import {
  calculateScore,
  computeDomainBreakdown,
  formatDuration,
  getWeakDomains,
  isMajorIntegrityEvent,
  isResponseCorrect,
  selectQuestionsForAttempt,
  shuffleArray,
} from './engine';

describe('shuffleArray', () => {
  it('returns a new array with the same elements', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffleArray(input, () => 0);
    expect(out).not.toBe(input);
    expect(out.sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it('produces different orders when rng differs', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'];
    const reversed = shuffleArray(items, (max) => max - 1);
    const rotated = shuffleArray(items, () => 0);
    expect(rotated).not.toEqual(reversed);
  });
});

describe('selectQuestionsForAttempt', () => {
  const domains = [
    { id: 'd1', weightPct: 20 },
    { id: 'd2', weightPct: 80 },
  ];
  const questions = [
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `d1-q${i}`,
      domainId: 'd1',
      optionIds: [`d1-q${i}-a`, `d1-q${i}-b`, `d1-q${i}-c`, `d1-q${i}-d`],
      order: i,
    })),
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `d2-q${i}`,
      domainId: 'd2',
      optionIds: [`d2-q${i}-a`, `d2-q${i}-b`, `d2-q${i}-c`, `d2-q${i}-d`],
      order: 10 + i,
    })),
  ];

  it('draws proportionally by domain weight when bank exceeds targetCount', () => {
    const result = selectQuestionsForAttempt({
      questions,
      domains,
      targetCount: 10,
      shuffleQuestions: false,
      shuffleOptions: false,
      randomInt: () => 0,
    });
    expect(result.questionOrder).toHaveLength(10);
    const d1Count = result.questionOrder.filter((id) => id.startsWith('d1-')).length;
    const d2Count = result.questionOrder.filter((id) => id.startsWith('d2-')).length;
    expect(d1Count).toBe(2);
    expect(d2Count).toBe(8);
  });

  it('uses all available questions when bank is smaller than targetCount', () => {
    const small = questions.slice(0, 6);
    const result = selectQuestionsForAttempt({
      questions: small,
      domains,
      targetCount: 65,
      shuffleQuestions: true,
      shuffleOptions: true,
      randomInt: () => 0,
    });
    expect(result.questionOrder).toHaveLength(6);
    for (const q of small) {
      expect(result.optionOrder[q.id]).toHaveLength(4);
      expect(new Set(result.optionOrder[q.id])).toEqual(new Set(q.optionIds));
    }
  });

  it('filters to a single domain when domainFilterId is provided', () => {
    const result = selectQuestionsForAttempt({
      questions,
      domains,
      targetCount: 65,
      shuffleQuestions: false,
      shuffleOptions: false,
      domainFilterId: 'd1',
    });
    expect(result.questionOrder).toHaveLength(10);
    expect(result.questionOrder.every((id) => id.startsWith('d1-'))).toBe(true);
  });
});

describe('isResponseCorrect', () => {
  it('handles single-choice and multiple-response exact matching', () => {
    expect(isResponseCorrect(['a'], ['a'])).toBe(true);
    expect(isResponseCorrect(['a', 'a'], ['a'])).toBe(true);
    expect(isResponseCorrect(['b'], ['a'])).toBe(false);
    expect(isResponseCorrect(['c', 'a'], ['a', 'c'])).toBe(true);
    expect(isResponseCorrect(['a'], ['a', 'c'])).toBe(false);
    expect(isResponseCorrect(['a', 'b', 'c'], ['a', 'c'])).toBe(false);
    expect(isResponseCorrect([], ['a'])).toBe(false);
  });
});

describe('calculateScore', () => {
  it('computes percentage, scaled 100 to 1000 score, and pass threshold', () => {
    expect(calculateScore(0, 65, 70)).toEqual({ scorePct: 0, scaledScore: 100, passed: false });
    expect(calculateScore(65, 65, 70)).toEqual({ scorePct: 100, scaledScore: 1000, passed: true });
    expect(calculateScore(46, 65, 70)).toEqual({ scorePct: 71, scaledScore: 737, passed: true });
    expect(calculateScore(45, 65, 70)).toEqual({ scorePct: 69, scaledScore: 723, passed: false });
    expect(calculateScore(0, 0, 70)).toEqual({ scorePct: 0, scaledScore: 100, passed: false });
  });
});

describe('computeDomainBreakdown and getWeakDomains', () => {
  it('calculates per-domain scores and surfaces weak domains first', () => {
    const breakdown = computeDomainBreakdown(
      [
        { domainId: 'd1', domainName: 'Cloud Concepts', weightPct: 24, order: 0, isCorrect: true },
        { domainId: 'd1', domainName: 'Cloud Concepts', weightPct: 24, order: 0, isCorrect: true },
        { domainId: 'd2', domainName: 'Security', weightPct: 30, order: 1, isCorrect: true },
        { domainId: 'd2', domainName: 'Security', weightPct: 30, order: 1, isCorrect: false },
        { domainId: 'd3', domainName: 'Billing', weightPct: 12, order: 3, isCorrect: false },
      ],
      70,
    );

    expect(breakdown.map((d) => ({ name: d.domainName, pct: d.pct, isWeak: d.isWeak }))).toEqual([
      { name: 'Cloud Concepts', pct: 100, isWeak: false },
      { name: 'Security', pct: 50, isWeak: true },
      { name: 'Billing', pct: 0, isWeak: true },
    ]);

    expect(getWeakDomains(breakdown).map((d) => d.domainName)).toEqual(['Billing', 'Security']);
  });
});

describe('integrity and formatting helpers', () => {
  it('classifies major vs minor integrity events', () => {
    expect(isMajorIntegrityEvent('TAB_SWITCH')).toBe(true);
    expect(isMajorIntegrityEvent('WINDOW_BLUR')).toBe(true);
    expect(isMajorIntegrityEvent('FULLSCREEN_EXIT')).toBe(true);
    expect(isMajorIntegrityEvent('COPY_ATTEMPT')).toBe(false);
    expect(isMajorIntegrityEvent('CONTEXT_MENU')).toBe(false);
    expect(isMajorIntegrityEvent('DEVTOOLS_SHORTCUT')).toBe(false);
    expect(isMajorIntegrityEvent('PRINT_ATTEMPT')).toBe(false);
  });

  it('formats durations cleanly', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(125)).toBe('2:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });
});
