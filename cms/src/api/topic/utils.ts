export const TOPIC_SOURCES = [
  'answer_the_public',
  'also_asked',
  'google_autocomplete',
  'google_people_also_ask',
  'google_trends',
  'manual',
  'other',
] as const;

export const TOPIC_CATEGORIES = [
  'healthcare_careers',
  'healthcare_education',
  'healthcare_employment',
  'clinical_practice',
  'healthcare_information',
  'other',
] as const;

export type TopicSource = (typeof TOPIC_SOURCES)[number];
export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];

/**
 * Cleans a title for storage while preserving its original casing.
 */
export function cleanTitle(value: unknown): string {
  return String(value ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Produces the comparison key used for duplicate detection.
 */
export function normalizeTitle(value: unknown): string {
  return cleanTitle(value).toLowerCase();
}


/**
 * Creates a URL-safe slug for generated article drafts.
 */
export function slugify(value: unknown): string {
  const slug = cleanTitle(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'article';
}

export function isTopicSource(value: unknown): value is TopicSource {
  return typeof value === 'string' && (TOPIC_SOURCES as readonly string[]).includes(value);
}

export function isTopicCategory(value: unknown): value is TopicCategory {
  return typeof value === 'string' && (TOPIC_CATEGORIES as readonly string[]).includes(value);
}

/**
 * Extracts a documentId from the different relation shapes accepted by Strapi.
 */
export function extractDocumentId(value: unknown): string | undefined {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const documentId = extractDocumentId(item);
      if (documentId) return documentId;
    }
    return undefined;
  }

  if (value && typeof value === 'object') {
    const relation = value as Record<string, unknown>;

    if (typeof relation.documentId === 'string' && relation.documentId.length > 0) {
      return relation.documentId;
    }

    for (const key of ['set', 'connect']) {
      const documentId = extractDocumentId(relation[key]);
      if (documentId) return documentId;
    }
  }

  return undefined;
}
