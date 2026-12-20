export type ExamIntegrityEventKind =
  | 'TAB_SWITCH'
  | 'WINDOW_BLUR'
  | 'FULLSCREEN_EXIT'
  | 'COPY_ATTEMPT'
  | 'CONTEXT_MENU'
  | 'DEVTOOLS_SHORTCUT'
  | 'PRINT_ATTEMPT';

export type QuestionForSelection = {
  id: string;
  domainId: string;
  optionIds: string[];
  order: number;
};

export type DomainWeightInput = {
  id: string;
  weightPct: number;
};

export type RandomIntFn = (max: number) => number;

/** Unbiased random integer in [0, max) using Web Crypto, so engine.ts stays browser-safe. */
const defaultRandomInt: RandomIntFn = (max) => {
  if (max <= 1) return 0;
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    globalThis.crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
};

/** Fisher-Yates shuffle returning a new array. */
export function shuffleArray<T>(items: readonly T[], randomInt: RandomIntFn = defaultRandomInt): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Selects questions for a new attempt and freezes shuffled question and option order.
 * When the active bank is larger than targetCount, draws proportionally by domain weight
 * using the largest-remainder method, then fills any shortfall from remaining questions.
 */
export function selectQuestionsForAttempt(input: {
  questions: readonly QuestionForSelection[];
  domains: readonly DomainWeightInput[];
  targetCount: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  domainFilterId?: string | null;
  randomInt?: RandomIntFn;
}): { questionOrder: string[]; optionOrder: Record<string, string[]> } {
  const rng = input.randomInt ?? defaultRandomInt;
  const filtered = input.domainFilterId
    ? input.questions.filter((q) => q.domainId === input.domainFilterId)
    : [...input.questions];

  if (filtered.length === 0) {
    return { questionOrder: [], optionOrder: {} };
  }

  const orderedPool = input.shuffleQuestions
    ? shuffleArray(filtered, rng)
    : [...filtered].sort((a, b) => a.order - b.order);

  const cap = Math.max(1, Math.min(input.targetCount, orderedPool.length));
  let chosen: QuestionForSelection[];

  if (input.domainFilterId || orderedPool.length <= cap) {
    chosen = orderedPool.slice(0, cap);
  } else {
    const byDomain = new Map<string, QuestionForSelection[]>();
    for (const q of orderedPool) {
      const list = byDomain.get(q.domainId) ?? [];
      list.push(q);
      byDomain.set(q.domainId, list);
    }

    const activeDomains = input.domains.filter((d) => (byDomain.get(d.id)?.length ?? 0) > 0);
    const totalWeight = activeDomains.reduce((sum, d) => sum + Math.max(0, d.weightPct), 0);

    if (activeDomains.length === 0 || totalWeight <= 0) {
      chosen = orderedPool.slice(0, cap);
    } else {
      // Largest-remainder allocation across domains that have questions.
      const allocations = activeDomains.map((d) => {
        const exact = (Math.max(0, d.weightPct) / totalWeight) * cap;
        const avail = byDomain.get(d.id)!.length;
        const base = Math.min(avail, Math.floor(exact));
        return { domainId: d.id, count: base, remainder: exact - Math.floor(exact), avail };
      });

      let assigned = allocations.reduce((sum, a) => sum + a.count, 0);
      const sortedRemainders = [...allocations].sort((a, b) => b.remainder - a.remainder);

      for (const slot of sortedRemainders) {
        if (assigned >= cap) break;
        if (slot.count < slot.avail) {
          slot.count += 1;
          assigned += 1;
        }
      }

      const selectedSet = new Set<string>();
      const picked: QuestionForSelection[] = [];
      for (const slot of allocations) {
        const pool = byDomain.get(slot.domainId) ?? [];
        for (const q of pool.slice(0, slot.count)) {
          picked.push(q);
          selectedSet.add(q.id);
        }
      }

      if (picked.length < cap) {
        for (const q of orderedPool) {
          if (picked.length >= cap) break;
          if (!selectedSet.has(q.id)) {
            picked.push(q);
            selectedSet.add(q.id);
          }
        }
      }

      chosen = input.shuffleQuestions ? shuffleArray(picked, rng) : picked.sort((a, b) => a.order - b.order);
    }
  }

  const questionOrder = chosen.map((q) => q.id);
  const optionOrder: Record<string, string[]> = {};
  for (const q of chosen) {
    optionOrder[q.id] = input.shuffleOptions ? shuffleArray(q.optionIds, rng) : [...q.optionIds];
  }

  return { questionOrder, optionOrder };
}

/** Exact set equality with deduplication. AWS exams award no partial credit. */
export function isResponseCorrect(selectedIds: readonly string[], correctIds: readonly string[]): boolean {
  const correctSet = new Set(correctIds);
  const selectedSet = new Set(selectedIds);
  if (correctSet.size === 0 || selectedSet.size !== correctSet.size) return false;
  for (const id of selectedSet) {
    if (!correctSet.has(id)) return false;
  }
  return true;
}

/**
 * Computes percentage score, AWS-style scaled score (100 to 1000), and pass/fail result.
 */
export function calculateScore(
  correctCount: number,
  totalQuestions: number,
  passingScorePct: number,
): { scorePct: number; scaledScore: number; passed: boolean } {
  if (totalQuestions <= 0) {
    return { scorePct: 0, scaledScore: 100, passed: false };
  }
  const safeCorrect = Math.max(0, Math.min(correctCount, totalQuestions));
  const ratio = safeCorrect / totalQuestions;
  const scorePct = Math.round(ratio * 100);
  const scaledScore = Math.round(100 + ratio * 900);
  const passed = scorePct >= passingScorePct;
  return { scorePct, scaledScore, passed };
}

export type DomainAnswerItem = {
  domainId: string;
  domainName: string;
  weightPct: number;
  order: number;
  isCorrect: boolean;
};

export type DomainBreakdownRow = {
  domainId: string;
  domainName: string;
  weightPct: number;
  order: number;
  total: number;
  correct: number;
  pct: number;
  isWeak: boolean;
};

/** Groups graded answers by domain and flags any domain below the passing threshold. */
export function computeDomainBreakdown(
  items: readonly DomainAnswerItem[],
  passingScorePct: number,
): DomainBreakdownRow[] {
  const map = new Map<string, { domainId: string; domainName: string; weightPct: number; order: number; total: number; correct: number }>();

  for (const item of items) {
    const existing = map.get(item.domainId);
    if (existing) {
      existing.total += 1;
      if (item.isCorrect) existing.correct += 1;
    } else {
      map.set(item.domainId, {
        domainId: item.domainId,
        domainName: item.domainName,
        weightPct: item.weightPct,
        order: item.order,
        total: 1,
        correct: item.isCorrect ? 1 : 0,
      });
    }
  }

  return Array.from(map.values())
    .map((row) => {
      const pct = row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0;
      return {
        ...row,
        pct,
        isWeak: pct < passingScorePct,
      };
    })
    .sort((a, b) => a.order - b.order || a.domainName.localeCompare(b.domainName));
}

export function getWeakDomains(breakdown: readonly DomainBreakdownRow[]): DomainBreakdownRow[] {
  return [...breakdown].filter((row) => row.isWeak).sort((a, b) => a.pct - b.pct || b.weightPct - a.weightPct);
}

/** Major strikes count towards auto-submit in Exam Mode when maxIntegrityStrikes is configured. */
export function isMajorIntegrityEvent(type: ExamIntegrityEventKind): boolean {
  return type === 'TAB_SWITCH' || type === 'WINDOW_BLUR' || type === 'FULLSCREEN_EXIT';
}

export const INTEGRITY_EVENT_LABELS: Record<ExamIntegrityEventKind, string> = {
  TAB_SWITCH: 'Tab switched or page hidden',
  WINDOW_BLUR: 'Exam window lost focus',
  FULLSCREEN_EXIT: 'Exited fullscreen mode',
  COPY_ATTEMPT: 'Copy or cut attempt blocked',
  CONTEXT_MENU: 'Right-click menu blocked',
  DEVTOOLS_SHORTCUT: 'Developer tools or view-source shortcut blocked',
  PRINT_ATTEMPT: 'Print or save shortcut blocked',
};

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
