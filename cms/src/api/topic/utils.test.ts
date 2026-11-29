import { describe, expect, it } from 'vitest';

import {
  cleanTitle,
  extractDocumentId,
  normalizeTitle,
  slugify,
} from './utils';

describe('topic title normalization', () => {
  it('trims and collapses repeated whitespace while preserving case', () => {
    expect(cleanTitle('  What   does a clinical officer earn?  ')).toBe(
      'What does a clinical officer earn?'
    );
  });

  it('compares titles case-insensitively', () => {
    expect(normalizeTitle('  What   DOES a Clinical Officer Earn? ')).toBe(
      'what does a clinical officer earn?'
    );
  });

  it('returns an empty key for missing titles', () => {
    expect(normalizeTitle(undefined)).toBe('');
    expect(normalizeTitle(null)).toBe('');
  });
});

describe('article slug generation', () => {
  it('creates a URL-safe slug', () => {
    expect(slugify('Clinical Officer Salary Expectations in Kenya')).toBe(
      'clinical-officer-salary-expectations-in-kenya'
    );
  });

  it('removes diacritics and repeated separators', () => {
    expect(slugify('  Café / Nursing — Kenya!  ')).toBe('cafe-nursing-kenya');
  });

  it('provides a fallback for untranslatable titles', () => {
    expect(slugify('---')).toBe('article');
  });
});

describe('relation document id extraction', () => {
  const documentId = 'abc123';

  it('accepts a direct document id', () => {
    expect(extractDocumentId(documentId)).toBe(documentId);
  });

  it('accepts relation objects and connect/set arrays', () => {
    expect(extractDocumentId({ documentId })).toBe(documentId);
    expect(extractDocumentId({ connect: [{ documentId }] })).toBe(documentId);
    expect(extractDocumentId({ set: [documentId] })).toBe(documentId);
  });

  it('ignores empty or unsupported relation values', () => {
    expect(extractDocumentId(undefined)).toBeUndefined();
    expect(extractDocumentId([])).toBeUndefined();
    expect(extractDocumentId({ id: 4 })).toBeUndefined();
  });
});
