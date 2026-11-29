import { describe, expect, it } from 'vitest';

import migrationUtils from './topic-migration-utils.js';

const { mapLegacyCategory, mapLegacySource, normalizeTitle } = migrationUtils;

describe('topic migration mapping', () => {
  it('maps legacy categories to the new categories', () => {
    expect(mapLegacyCategory({ category: 'career_opportunity' })).toBe('healthcare_careers');
    expect(mapLegacyCategory({ category: 'education_training' })).toBe('healthcare_education');
    expect(mapLegacyCategory({ category: 'digital_health' })).toBe('healthcare_information');
    expect(mapLegacyCategory({ category: 'health_workforce' })).toBe('healthcare_employment');
  });

  it('keeps already-migrated categories', () => {
    expect(mapLegacyCategory({ category: 'clinical_practice' })).toBe('clinical_practice');
  });

  it('falls back to other for unknown categories', () => {
    expect(mapLegacyCategory({ category: 'unknown' })).toBe('other');
  });

  it('maps source references when possible', () => {
    expect(
      mapLegacySource({
        source_references: JSON.stringify([{ source: 'Google People Also Ask' }]),
      })
    ).toBe('google_people_also_ask');
    expect(
      mapLegacySource({
        source_references: [{ source: 'AnswerThePublic' }],
      })
    ).toBe('answer_the_public');
  });

  it('keeps valid source values and falls back to other', () => {
    expect(mapLegacySource({ source: 'google_trends' })).toBe('google_trends');
    expect(mapLegacySource({ source_references: [{ source: 'test-harness' }] })).toBe('other');
  });

  it('normalizes titles for duplicate verification', () => {
    expect(normalizeTitle('  What   DOES a Clinical Officer Earn? ')).toBe(
      'what does a clinical officer earn?'
    );
  });
});
