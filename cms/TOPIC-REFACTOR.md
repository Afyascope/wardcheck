# WardCheck Topic Refactor

This document describes the refactored Strapi Topic content type, its relationship to
Article, the REST API surface used by n8n, and the migration steps required for existing
installations.

## Content model

`api::topic.topic` now contains only:

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | Required. The real search question/query. |
| `source` | enumeration | Optional. Where the query was discovered. |
| `category` | enumeration | Optional. The healthcare content area. |
| `article` | one-to-one relation | Optional. Points to `api::article.article`. |

Strapi system fields (`documentId`, `createdAt`, `updatedAt`, `publishedAt`, locale,
created/updated by) remain available. Publication state uses Strapi Draft & Publish.

`api::article.article` has the inverse `topic` relation (`mappedBy: "article"`). The
relationship is queryable from either content type.

### Source values

`answer_the_public`, `also_asked`, `google_autocomplete`, `google_people_also_ask`,
`google_trends`, `manual`, `other`.

### Category values

`healthcare_careers`, `healthcare_education`, `healthcare_employment`, `clinical_practice`,
`healthcare_information`, `other`.

### Removed fields

The following legacy fields were removed from the schema after backing up the existing
data: `slug`, `description`, `region`, `relevanceScore`, `timelinessScore`,
`originalityScore`, `sourceReferences`, `fingerprint`, `editorialStatus`, `researchNotes`,
`discoveredAt`.

Legacy mapping:

| Legacy category | New category |
| --- | --- |
| `career_opportunity` | `healthcare_careers` |
| `education_training` | `healthcare_education` |
| `digital_health` | `healthcare_information` |
| `health_workforce` | `healthcare_employment` |
| already-new values | unchanged |
| anything else | `other` |

Legacy source values were read from `sourceReferences[].source` where possible. Known
aliases such as `AnswerThePublic` are mapped to the new enumeration. Unknown sources such
as test harnesses become `other`.

## Lifecycle

1. Automation creates Topics. REST creation is forced to **draft**.
2. Duplicate titles are rejected at the document-service level. Whitespace is collapsed,
   casing is ignored, and the existing Topic is returned.
3. An administrator reviews the Topic in Strapi and manually publishes approved Topics.
4. Article generation reads only published Topics that have no Article in any state.
5. Generated Articles are drafts and are linked to the Topic. The Topic stays published.
6. An administrator publishes the Article. Strapi records `publishedAt`; the Topic remains
   published and is no longer eligible for generation.
7. Returning an Article to draft does not unpublish or modify the Topic. The existing draft
   Article still blocks duplicate generation.

No database unique constraint is added on titles. Strapi Draft & Publish stores draft and
published versions as separate rows, and the existing database already contains legacy
duplicate titles that must be preserved. Duplicate prevention is therefore enforced in the
document-service lifecycle and service API.

Strapi uses separate draft/published entries. A published Topic can therefore have a
published Article relationship while its draft Article is being edited. The
`/api/topics/pending-article` endpoint checks Articles in every state so generation is not
repeated while the Article is still a draft.

## REST API

All endpoints use the existing Strapi content API and API-token authentication. Do not put
tokens in source control or frontend code; n8n should use its Strapi API credential.

### List and filter Topics

```http
GET /api/topics?status=published&filters[source][$eq]=google_people_also_ask&filters[category][$eq]=healthcare_careers&populate=article
GET /api/topics?status=draft&filters[source][$eq]=also_asked
```

Standard Strapi filters, sorting, pagination and population are available.

### Create a Topic from automation

```http
POST /api/topics
Content-Type: application/json
Authorization: Bearer <strapi-api-token>

{
  "data": {
    "title": "How do I become a clinical officer in Kenya?",
    "source": "google_people_also_ask",
    "category": "healthcare_careers"
  }
}
```

The Topic is always created as a draft. If a Topic with the same normalized title exists,
the existing Topic is returned and no new record is created.

### Check for a duplicate

```http
GET /api/topics/check-duplicate?title=How%20do%20I%20become%20a%20clinical%20officer%20in%20Kenya%3F
```

Response:

```json
{
  "data": {
    "duplicate": true,
    "topic": { "documentId": "...", "title": "..." }
  }
}
```

### Fetch published Topics without an Article

```http
GET /api/topics/pending-article?start=0&limit=25
```

Returns only published Topics that have no linked Article, including when that Article is
still a draft. Use `limit=-1` to return all pending Topics.

### Generate a draft Article for a Topic

```http
POST /api/topics/<topicDocumentId>/article
Content-Type: application/json
Authorization: Bearer <strapi-api-token>

{
  "excerpt": "Optional article metadata",
  "content": []
}
```

The endpoint creates a draft Article, links it to the published Topic, and generates a
unique slug if one is not supplied. The Topic `title` is used when no article title is
provided. If the Topic already has an Article, the existing Article is returned with
`meta.created: false`.

The normal `POST /api/articles` endpoint also supports a `topic` relation. When a `topic` is
present, the controller forces the new Article to draft so generated content cannot be
published accidentally. Supplying the same Topic again returns the existing Article.

## Migration

### Automatic database migration

`cms/database/migrations/20261129000000_topic_refactor.js` runs before Strapi synchronises
schema changes when `DATABASE_RUN_MIGRATIONS=true` (the default in this project). It:

- adds `topics.source` if it does not exist;
- stores every legacy Topic row in `topics_legacy_backup` as JSON;
- maps legacy `category` and `sourceReferences` values;
- leaves `title` and `published_at` unchanged.

The legacy columns are removed by Strapi's schema sync afterwards. The snapshot remains in
`topics_legacy_backup`.

### Manual backup and verification

Run these from `cms/`:

```bash
npm run backup:topics    # JSON snapshot plus SQLite file copy in .tmp/backups
npm run migrate:topics   # idempotent source/category mapping and verification
npm run verify:topics    # counts, invalid enum values, duplicate title groups
```

For PostgreSQL, set the normal `DATABASE_*`/`DATABASE_URL` environment variables. The script
uses `pg` and creates a JSON snapshot (use your normal PostgreSQL backup process for a full
database dump).

Run the backup **before** deploying the new schema if you disable automatic migrations.
Existing records are never deleted by these scripts; duplicate legacy Topics are reported
but preserved.

## Integrations that must change

No n8n workflow files are stored in this repository. The following external workflows need
updating:

- **Topic discovery / n8n:** stop sending removed fields (`slug`, `description`, `region`,
  scores, `fingerprint`, `editorialStatus`, `researchNotes`, `discoveredAt`). Send only
  `title`, `source`, `category`. Treat a returned `documentId` as the canonical Topic.
- **Approval workflow:** an `editorialStatus` of `approved` no longer exists. Approval is now
  publishing the Topic in Strapi. Query approved topics with `status=published`.
- **Article generation / n8n:** replace filters on `editorialStatus` and `fingerprint` with
  `GET /api/topics/pending-article`. Generate Articles through
  `POST /api/topics/<documentId>/article`, or create a draft Article with a `topic`
  relation. Do not send `status=published`.
- **Article publication:** continue to use Strapi's separate publish action. Generated
  Articles are drafts until a human publishes them.
- **Strapi admin:** the Topic list shows title, source, category and related Article.
  Publication status is Strapi's native status badge. Filters by source, category and
  publication status are available.
- **API tokens:** existing full-access n8n tokens continue to work. Custom/read-only tokens
  need the new Topic and Article actions if those endpoints are not covered by their
  permission set.
- **Frontend:** no frontend code currently reads the Topic content type, so no frontend
  change is required.

## Tests

```bash
npm test                       # unit tests
npm run typecheck:server
npm run typecheck:admin
npm run test:topic-lifecycle   # builds, then runs the Strapi lifecycle integration test
```

The lifecycle test covers draft creation, duplicate rejection, publication, pending-topic
selection, Article draft creation, duplicate generation prevention, Article publication,
Article unpublish behaviour, and Topic persistence.
