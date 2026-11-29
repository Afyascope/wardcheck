const TOPIC_SOURCES = [
  'answer_the_public',
  'also_asked',
  'google_autocomplete',
  'google_people_also_ask',
  'google_trends',
  'manual',
  'other',
];

const TOPIC_CATEGORIES = [
  'healthcare_careers',
  'healthcare_education',
  'healthcare_employment',
  'clinical_practice',
  'healthcare_information',
  'other',
];

const CATEGORY_MAP = {
  career_opportunity: 'healthcare_careers',
  education_training: 'healthcare_education',
  digital_health: 'healthcare_information',
  health_workforce: 'healthcare_employment',
  healthcare_careers: 'healthcare_careers',
  healthcare_education: 'healthcare_education',
  healthcare_employment: 'healthcare_employment',
  clinical_practice: 'clinical_practice',
  healthcare_information: 'healthcare_information',
  other: 'other',
};

const SOURCE_ALIASES = {
  answer_the_public: 'answer_the_public',
  answerthepublic: 'answer_the_public',
  answer_public: 'answer_the_public',
  also_asked: 'also_asked',
  alsoasked: 'also_asked',
  google_autocomplete: 'google_autocomplete',
  google_autocomplete_api: 'google_autocomplete',
  google_people_also_ask: 'google_people_also_ask',
  people_also_ask: 'google_people_also_ask',
  pa: 'google_people_also_ask',
  google_paa: 'google_people_also_ask',
  google_trends: 'google_trends',
  trends: 'google_trends',
  manual: 'manual',
  other: 'other',
};

function cleanTitle(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
}

function normalizeTitle(value) {
  return cleanTitle(value).toLowerCase();
}

function normalizeSourceValue(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (TOPIC_SOURCES.includes(normalized)) return normalized;
  return SOURCE_ALIASES[normalized] ?? null;
}

function parseSourceReferences(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'object') return [value];
  if (typeof value !== 'string') return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') return [parsed];
  } catch {
    return [];
  }

  return [];
}

function mapLegacySource(row) {
  const existing = normalizeSourceValue(row.source);
  if (existing) return existing;

  const references = parseSourceReferences(row.source_references ?? row.sourceReferences);

  for (const reference of references) {
    if (!reference || typeof reference !== 'object') continue;
    const source = normalizeSourceValue(reference.source);
    if (source) return source;
  }

  return 'other';
}

function mapLegacyCategory(row) {
  const category = typeof row.category === 'string' ? row.category.trim() : '';
  return CATEGORY_MAP[category] ?? 'other';
}

module.exports = {
  TOPIC_SOURCES,
  TOPIC_CATEGORIES,
  CATEGORY_MAP,
  cleanTitle,
  normalizeTitle,
  normalizeSourceValue,
  parseSourceReferences,
  mapLegacySource,
  mapLegacyCategory,
};
