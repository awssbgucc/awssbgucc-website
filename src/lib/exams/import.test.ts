import { describe, expect, it } from 'vitest';
import {
  parseCsvRows,
  parseExamQuestionsCsv,
  parseExamQuestionsJson,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_JSON_TEMPLATE,
} from './import';

const DOMAINS = [
  'Cloud Concepts',
  'Security and Compliance',
  'Cloud Technology and Services',
  'Billing, Pricing, and Support',
];

describe('parseExamQuestionsJson', () => {
  it('parses the built-in sample template cleanly', () => {
    const result = parseExamQuestionsJson(SAMPLE_JSON_TEMPLATE, DOMAINS);
    expect(result.errors).toEqual([]);
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].type).toBe('SINGLE_CHOICE');
    expect(result.questions[0].selectCount).toBe(1);
    expect(result.questions[1].type).toBe('MULTIPLE_RESPONSE');
    expect(result.questions[1].selectCount).toBe(2);
  });

  it('reports invalid domains, missing correct options, and bad URLs', () => {
    const bad = JSON.stringify([
      {
        domain: 'Not A Real Domain',
        prompt: 'What is Amazon S3 used for?',
        explanation: 'Object storage on AWS.',
        options: [
          { text: 'Object storage', isCorrect: true },
          { text: 'DNS', isCorrect: false },
        ],
      },
      {
        domain: 'cloud concepts',
        prompt: 'Valid prompt question?',
        explanation: 'Valid explanation text.',
        referenceUrl: 'http://insecure.example.com',
        options: [
          { text: 'A', isCorrect: false },
          { text: 'B', isCorrect: false },
        ],
      },
    ]);
    const result = parseExamQuestionsJson(bad, DOMAINS);
    expect(result.questions).toHaveLength(0);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0].row).toBe(1);
    expect(result.errors[0].message).toContain('Unknown domain');
    expect(result.errors[1].message).toContain('https://');
  });
});

describe('parseCsvRows and parseExamQuestionsCsv', () => {
  it('handles quoted commas and escaped double quotes', () => {
    const rows = parseCsvRows('a,b\n"one, two","three ""four"""\n');
    expect(rows).toEqual([
      ['a', 'b'],
      ['one, two', 'three "four"'],
    ]);
  });

  it('parses the built-in CSV sample template cleanly', () => {
    const result = parseExamQuestionsCsv(SAMPLE_CSV_TEMPLATE, DOMAINS);
    expect(result.errors).toEqual([]);
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].options).toHaveLength(4);
    expect(result.questions[0].options[1].isCorrect).toBe(true);
    expect(result.questions[1].type).toBe('MULTIPLE_RESPONSE');
    expect(result.questions[1].selectCount).toBe(2);
  });

  it('reports missing required CSV headers', () => {
    const result = parseExamQuestionsCsv('domain,prompt\nCloud Concepts,Hello world', DOMAINS);
    expect(result.questions).toHaveLength(0);
    expect(result.errors[0].message).toContain('Missing required CSV column');
  });
});
