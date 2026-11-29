#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const {
  mapLegacyCategory,
  mapLegacySource,
  normalizeTitle,
  TOPIC_CATEGORIES,
  TOPIC_SOURCES,
} = require('./topic-migration-utils');

const projectRoot = path.resolve(__dirname, '..');
const backupDir = path.join(projectRoot, '.tmp', 'backups');

function loadEnv() {
  const envPath = path.join(projectRoot, '.env');

  if (!fs.existsSync(envPath)) return;

  const contents = fs.readFileSync(envPath, 'utf8');

  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

async function connect() {
  const client = process.env.DATABASE_CLIENT || 'sqlite';

  if (client === 'sqlite') {
    const Database = require('better-sqlite3');
    const filename = path.resolve(
      projectRoot,
      process.env.DATABASE_FILENAME || '.tmp/data.db'
    );
    const db = new Database(filename);

    return {
      client,
      filename,
      async query(sql, bindings = []) {
        return db.prepare(sql).all(...bindings);
      },
      async run(sql, bindings = []) {
        return db.prepare(sql).run(...bindings);
      },
      async tableColumns(table) {
        const rows = db.prepare(`PRAGMA table_info(${table})`).all();
        return rows.map((row) => row.name);
      },
      async tableExists(table) {
        const row = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
          .get(table);
        return Boolean(row);
      },
      async close() {
        db.close();
      },
    };
  }

  if (client === 'postgres' || client === 'postgresql') {
    const { Client } = require('pg');
    const connectionString =
      process.env.DATABASE_URL ||
      `postgresql://${process.env.DATABASE_USERNAME || 'postgres'}:${
        process.env.DATABASE_PASSWORD || ''
      }@${process.env.DATABASE_HOST || 'localhost'}:${process.env.DATABASE_PORT || 5432}/${
        process.env.DATABASE_NAME || 'strapi'
      }`;
    const pg = new Client({ connectionString });
    const schema = process.env.DATABASE_SCHEMA || 'public';
    const toPgSql = (sql) => {
      let index = 0;
      return sql.replace(/\?/g, () => `$${(index += 1)}`);
    };

    await pg.connect();

    return {
      client,
      filename: process.env.DATABASE_URL || 'postgres',
      async query(sql, bindings = []) {
        const result = await pg.query(toPgSql(sql), bindings);
        return result.rows;
      },
      async run(sql, bindings = []) {
        return pg.query(toPgSql(sql), bindings);
      },
      async tableColumns(table) {
        const rows = await pg.query(
          `SELECT column_name FROM information_schema.columns
           WHERE table_schema = $1 AND table_name = $2
           ORDER BY ordinal_position`,
          [schema, table]
        );
        return rows.rows.map((row) => row.column_name);
      },
      async tableExists(table) {
        const rows = await pg.query('SELECT to_regclass($1) AS name', [
          `${schema}.${table}`,
        ]);
        return Boolean(rows.rows[0]?.name);
      },
      async close() {
        await pg.end();
      },
    };
  }

  throw new Error(`Unsupported DATABASE_CLIENT: ${client}`);
}

async function backup(db, label) {
  fs.mkdirSync(backupDir, { recursive: true });

  const topicsExist = await db.tableExists('topics');
  const articlesExist = await db.tableExists('articles');

  if (!topicsExist) {
    console.log('No topics table found. Nothing to back up.');
    return null;
  }

  if (db.client === 'sqlite' && db.filename && fs.existsSync(db.filename)) {
    await db.run('PRAGMA wal_checkpoint(FULL)');

    const copyPath = path.join(backupDir, `data.db.${label}`);
    fs.copyFileSync(db.filename, copyPath);
    console.log(`Database copy: ${path.relative(projectRoot, copyPath)}`);
  }

  const snapshot = {
    createdAt: new Date().toISOString(),
    databaseClient: db.client,
    topics: await db.query('SELECT * FROM topics ORDER BY id'),
    articles: articlesExist ? await db.query('SELECT * FROM articles ORDER BY id') : [],
  };

  const snapshotPath = path.join(backupDir, `topics-${label}.json`);
  fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2));

  console.log(`Data snapshot: ${path.relative(projectRoot, snapshotPath)}`);
  console.log(`Backed up ${snapshot.topics.length} topic rows and ${snapshot.articles.length} article rows.`);

  return snapshotPath;
}

async function migrate(db) {
  if (!(await db.tableExists('topics'))) {
    console.log('No topics table found. Nothing to migrate.');
    return;
  }

  const columns = await db.tableColumns('topics');
  const hasSourceColumn = columns.includes('source');

  if (!hasSourceColumn) {
    console.log('Adding topics.source column.');
    await db.run('ALTER TABLE topics ADD COLUMN source varchar(255)');
  }

  const hasLegacyCategory = columns.includes('category');
  const hasLegacyReferences = columns.includes('source_references');
  const selectColumns = ['id', 'title', 'published_at'];
  if (hasLegacyCategory) selectColumns.push('category');
  if (hasLegacyReferences) selectColumns.push('source_references');
  selectColumns.push('source');

  const rows = await db.query(`SELECT ${selectColumns.join(', ')} FROM topics ORDER BY id`);
  let updated = 0;

  for (const row of rows) {
    const source = mapLegacySource(row);
    const category = mapLegacyCategory(row);

    await db.run('UPDATE topics SET source = ?, category = ? WHERE id = ?', [
      source,
      category,
      row.id,
    ]);

    updated += 1;
  }

  console.log(`Mapped ${updated} topic rows to the new source/category values.`);
}

async function verify(db) {
  if (!(await db.tableExists('topics'))) {
    console.log('No topics table found.');
    return;
  }

  const rows = await db.query(
    'SELECT id, document_id, title, source, category, published_at FROM topics ORDER BY id'
  );

  const groups = new Map();

  for (const row of rows) {
    const key = normalizeTitle(row.title);
    const documents = groups.get(key) ?? new Set();

    if (row.document_id) {
      documents.add(row.document_id);
    }

    groups.set(key, documents);
  }

  const duplicates = [...groups.entries()]
    .filter(([, documentIds]) => documentIds.size > 1)
    .map(([title, documentIds]) => ({
      title,
      documentIds: [...documentIds],
    }));

  const invalidSources = rows.filter(
    (row) => row.source !== null && !TOPIC_SOURCES.includes(row.source)
  );
  const invalidCategories = rows.filter(
    (row) => row.category !== null && !TOPIC_CATEGORIES.includes(row.category)
  );
  const published = rows.filter((row) => row.published_at !== null).length;

  console.log(`Topics: ${rows.length}`);
  console.log(`Published: ${published}`);
  console.log(`Invalid sources: ${invalidSources.length}`);
  console.log(`Invalid categories: ${invalidCategories.length}`);
  console.log(`Duplicate title groups: ${duplicates.length}`);

  if (duplicates.length) {
    console.log(
      'Existing duplicate topics were preserved (not deleted):',
      JSON.stringify(duplicates, null, 2)
    );
  }
}

async function main() {
  loadEnv();

  const args = new Set(process.argv.slice(2));
  const backupOnly = args.has('--backup-only');
  const verifyOnly = args.has('--verify') && !args.has('--migrate');
  const shouldMigrate = !backupOnly && !verifyOnly;
  const shouldVerify = !backupOnly;

  const db = await connect();
  const label = timestamp();

  try {
    console.log(`Database: ${db.client}`);

    if (!args.has('--no-backup')) {
      await backup(db, label);
    }

    if (shouldMigrate && !backupOnly) {
      await migrate(db);
    }

    if (shouldVerify) {
      await verify(db);
    }
  } finally {
    await db.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
