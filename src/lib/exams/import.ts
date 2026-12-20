export type ParsedImportOption = {
  text: string;
  isCorrect: boolean;
  explanation: string | null;
};

export type ParsedImportQuestion = {
  domainName: string;
  prompt: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE';
  selectCount: number;
  explanation: string;
  referenceUrl: string | null;
  options: ParsedImportOption[];
};

export type ImportParseError = {
  row: number;
  message: string;
};

export type ImportParseResult = {
  questions: ParsedImportQuestion[];
  errors: ImportParseError[];
};

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function normaliseDomainMap(domainNames: readonly string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const name of domainNames) {
    map.set(name.trim().toLowerCase(), name);
  }
  return map;
}

function validateImportCandidate(
  candidate: {
    domain?: unknown;
    prompt?: unknown;
    type?: unknown;
    explanation?: unknown;
    referenceUrl?: unknown;
    options?: unknown;
  },
  rowNumber: number,
  domainMap: Map<string, string>,
): { ok: true; question: ParsedImportQuestion } | { ok: false; error: ImportParseError } {
  const rawDomain = typeof candidate.domain === 'string' ? candidate.domain.trim() : '';
  const matchedDomain = domainMap.get(rawDomain.toLowerCase());
  if (!matchedDomain) {
    return {
      ok: false,
      error: {
        row: rowNumber,
        message: rawDomain
          ? `Unknown domain "${rawDomain}". Match one of the track's domains exactly.`
          : 'Domain is required.',
      },
    };
  }

  const prompt = typeof candidate.prompt === 'string' ? candidate.prompt.trim() : '';
  if (prompt.length < 5) {
    return { ok: false, error: { row: rowNumber, message: 'Prompt must be at least 5 characters.' } };
  }

  const explanation = typeof candidate.explanation === 'string' ? candidate.explanation.trim() : '';
  if (explanation.length < 5) {
    return { ok: false, error: { row: rowNumber, message: 'Explanation must be at least 5 characters.' } };
  }

  let referenceUrl: string | null = null;
  if (candidate.referenceUrl !== undefined && candidate.referenceUrl !== null && String(candidate.referenceUrl).trim() !== '') {
    const rawRef = String(candidate.referenceUrl).trim();
    if (!isHttpsUrl(rawRef)) {
      return { ok: false, error: { row: rowNumber, message: 'Reference URL must start with https://' } };
    }
    referenceUrl = rawRef;
  }

  if (!Array.isArray(candidate.options) || candidate.options.length < 2 || candidate.options.length > 6) {
    return { ok: false, error: { row: rowNumber, message: 'Provide between 2 and 6 options.' } };
  }

  const parsedOptions: ParsedImportOption[] = [];
  for (let i = 0; i < candidate.options.length; i += 1) {
    const opt = candidate.options[i] as { text?: unknown; isCorrect?: unknown; explanation?: unknown } | null;
    const text = opt && typeof opt.text === 'string' ? opt.text.trim() : '';
    if (!text) {
      return { ok: false, error: { row: rowNumber, message: `Option ${i + 1} text is required.` } };
    }
    const isCorrect = Boolean(opt?.isCorrect);
    const optExplanation = opt && typeof opt.explanation === 'string' && opt.explanation.trim() ? opt.explanation.trim() : null;
    parsedOptions.push({ text, isCorrect, explanation: optExplanation });
  }

  const correctCount = parsedOptions.filter((o) => o.isCorrect).length;
  if (correctCount < 1) {
    return { ok: false, error: { row: rowNumber, message: 'Mark at least one option as correct.' } };
  }

  const rawType = typeof candidate.type === 'string' ? candidate.type.trim().toUpperCase() : '';
  const type: 'SINGLE_CHOICE' | 'MULTIPLE_RESPONSE' =
    correctCount > 1 || rawType === 'MULTIPLE_RESPONSE' ? 'MULTIPLE_RESPONSE' : 'SINGLE_CHOICE';

  if (type === 'SINGLE_CHOICE' && correctCount !== 1) {
    return { ok: false, error: { row: rowNumber, message: 'Single choice questions must have exactly 1 correct option.' } };
  }
  if (rawType === 'MULTIPLE_RESPONSE' && correctCount < 2) {
    return { ok: false, error: { row: rowNumber, message: 'Multiple response questions must have at least 2 correct options.' } };
  }

  return {
    ok: true,
    question: {
      domainName: matchedDomain,
      prompt,
      type,
      selectCount: correctCount,
      explanation,
      referenceUrl,
      options: parsedOptions,
    },
  };
}

/** Parses a JSON array of questions (or `{ questions: [...] }`). */
export function parseExamQuestionsJson(raw: string, domainNames: readonly string[]): ImportParseResult {
  const domainMap = normaliseDomainMap(domainNames);
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { questions: [], errors: [{ row: 0, message: 'Invalid JSON syntax. Check commas, quotes, and brackets.' }] };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { questions?: unknown }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : null;

  if (!list) {
    return { questions: [], errors: [{ row: 0, message: 'JSON must be an array of question objects.' }] };
  }

  if (list.length === 0) {
    return { questions: [], errors: [{ row: 0, message: 'No questions found in JSON.' }] };
  }

  const questions: ParsedImportQuestion[] = [];
  const errors: ImportParseError[] = [];

  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (typeof item !== 'object' || item === null) {
      errors.push({ row: i + 1, message: 'Each item must be an object.' });
      continue;
    }
    const result = validateImportCandidate(item as Record<string, unknown>, i + 1, domainMap);
    if (result.ok) questions.push(result.question);
    else errors.push(result.error);
  }

  return { questions, errors };
}

/** RFC-4180 CSV parser supporting quoted commas, escaped quotes, and multiline fields. */
export function parseCsvRows(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

/**
 * Parses CSV with headers:
 * domain,prompt,type,option_a,option_b,option_c,option_d,option_e,option_f,correct,explanation,reference_url
 * `correct` accepts letters separated by commas, semicolons, or spaces (for example "B" or "A,C").
 */
export function parseExamQuestionsCsv(raw: string, domainNames: readonly string[]): ImportParseResult {
  const rows = parseCsvRows(raw);
  if (rows.length < 2) {
    return { questions: [], errors: [{ row: 0, message: 'CSV must include a header row and at least one question row.' }] };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const indexOf = (name: string) => headers.indexOf(name);
  const missing = ['domain', 'prompt', 'option_a', 'option_b', 'correct', 'explanation'].filter((col) => indexOf(col) === -1);
  if (missing.length > 0) {
    return { questions: [], errors: [{ row: 1, message: `Missing required CSV column(s): ${missing.join(', ')}.` }] };
  }

  const domainMap = normaliseDomainMap(domainNames);
  const questions: ParsedImportQuestion[] = [];
  const errors: ImportParseError[] = [];

  for (let r = 1; r < rows.length; r += 1) {
    const cells = rows[r];
    const get = (name: string) => {
      const idx = indexOf(name);
      return idx >= 0 ? (cells[idx] ?? '').trim() : '';
    };

    const correctLetters = new Set(
      get('correct')
        .toUpperCase()
        .split(/[\s,;|]+/)
        .filter(Boolean),
    );

    const options: { text: string; isCorrect: boolean; explanation: string | null }[] = [];
    for (const letter of OPTION_LETTERS) {
      const key = `option_${letter.toLowerCase()}`;
      const text = get(key);
      if (!text) continue;
      options.push({
        text,
        isCorrect: correctLetters.has(letter),
        explanation: get(`explanation_${letter.toLowerCase()}`) || null,
      });
    }

    const result = validateImportCandidate(
      {
        domain: get('domain'),
        prompt: get('prompt'),
        type: get('type'),
        explanation: get('explanation'),
        referenceUrl: get('reference_url'),
        options,
      },
      r + 1,
      domainMap,
    );

    if (result.ok) questions.push(result.question);
    else errors.push(result.error);
  }

  return { questions, errors };
}

export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  [
    {
      domain: 'Security and Compliance',
      prompt: 'Which AWS responsibility applies under the Shared Responsibility Model for Amazon EC2?',
      type: 'SINGLE_CHOICE',
      explanation: 'Customers manage the guest operating system, patching, security groups, and application data on Amazon EC2. AWS manages the physical facilities and hypervisor.',
      referenceUrl: 'https://aws.amazon.com/compliance/shared-responsibility-model/',
      options: [
        { text: 'Physical security of data centres', isCorrect: false, explanation: 'Managed by AWS.' },
        { text: 'Patching the guest operating system', isCorrect: true, explanation: 'Customers are responsible for OS updates on EC2.' },
        { text: 'Replacing failed host servers', isCorrect: false, explanation: 'Managed by AWS.' },
        { text: 'Maintaining the hypervisor', isCorrect: false, explanation: 'Managed by AWS.' },
      ],
    },
    {
      domain: 'Cloud Technology and Services',
      prompt: 'Which two AWS services are designed primarily for object or block storage? (Select TWO.)',
      type: 'MULTIPLE_RESPONSE',
      explanation: 'Amazon S3 provides object storage and Amazon EBS provides block storage for Amazon EC2 instances.',
      referenceUrl: 'https://aws.amazon.com/products/storage/',
      options: [
        { text: 'Amazon S3', isCorrect: true },
        { text: 'Amazon EBS', isCorrect: true },
        { text: 'Amazon Route 53', isCorrect: false },
        { text: 'AWS IAM', isCorrect: false },
        { text: 'Amazon SQS', isCorrect: false },
      ],
    },
  ],
  null,
  2,
);

export const SAMPLE_CSV_TEMPLATE = [
  'domain,prompt,type,option_a,option_b,option_c,option_d,option_e,option_f,correct,explanation,reference_url',
  '"Security and Compliance","Which task is the customer responsibility for Amazon EC2?",SINGLE_CHOICE,"Physical data centre security","Patching the guest operating system","Maintaining the hypervisor","Replacing failed host hardware",,,B,"Customers patch the guest OS and configure firewalls on EC2 while AWS manages the underlying infrastructure.","https://aws.amazon.com/compliance/shared-responsibility-model/"',
  '"Cloud Technology and Services","Which two AWS services provide storage? (Select TWO.)",MULTIPLE_RESPONSE,"Amazon S3","Amazon Route 53","Amazon EBS","AWS IAM","Amazon SQS",,A;C,"Amazon S3 is object storage and Amazon EBS is block storage for Amazon EC2.","https://aws.amazon.com/products/storage/"',
].join('\n');
