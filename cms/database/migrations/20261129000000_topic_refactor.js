const {
  mapLegacyCategory,
  mapLegacySource,
} = require('../../scripts/topic-migration-utils');

/**
 * Preserves legacy Topic data and maps it to the refactored source/category fields.
 *
 * Strapi runs user migrations before synchronising the content-type schema, so the
 * legacy columns are still available here. The full legacy row is also stored in
 * `topics_legacy_backup` before the obsolete columns are removed by schema sync.
 */
async function up(knex) {
  const hasTopics = await knex.schema.hasTable('topics');

  if (!hasTopics) return;

  const hasSource = await knex.schema.hasColumn('topics', 'source');

  if (!hasSource) {
    await knex.schema.alterTable('topics', (table) => {
      table.string('source');
    });
  }

  const hasBackup = await knex.schema.hasTable('topics_legacy_backup');

  if (!hasBackup) {
    await knex.schema.createTable('topics_legacy_backup', (table) => {
      table.increments('id').primary();
      table.text('snapshot').notNullable();
      table.timestamp('backed_up_at').defaultTo(knex.fn.now());
    });
  }

  const backupCount = await knex('topics_legacy_backup').count({ count: '*' }).first();
  const count = Number(backupCount?.count ?? 0);

  if (count === 0) {
    const rows = await knex('topics').select('*');

    if (rows.length) {
      await knex('topics_legacy_backup').insert(
        rows.map((row) => ({
          snapshot: JSON.stringify(row),
        }))
      );
    }
  }

  const columns = await knex('topics').columnInfo();
  const selectColumns = ['id', 'title', 'published_at', 'source'];

  if (columns.category) selectColumns.push('category');
  if (columns.source_references) selectColumns.push('source_references');
  if (columns.sourceReferences) selectColumns.push('sourceReferences');

  const topics = await knex('topics').select(selectColumns);

  for (const topic of topics) {
    await knex('topics')
      .where({ id: topic.id })
      .update({
        source: mapLegacySource(topic),
        category: mapLegacyCategory(topic),
      });
  }
}

async function down() {
  // The legacy columns are intentionally not recreated. Legacy rows remain available
  // in the topics_legacy_backup table.
}

module.exports = { up, down };
