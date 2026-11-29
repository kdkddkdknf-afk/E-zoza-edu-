import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { eq, inArray, sql } from 'drizzle-orm';
import { drizzle as sqliteDrizzle } from 'drizzle-orm/sqlite-proxy';
import { drizzle as pgDrizzle } from 'drizzle-orm/node-postgres';
import { integer as sqliteInteger, sqliteTable, text as sqliteText, primaryKey as sqlitePrimaryKey } from 'drizzle-orm/sqlite-core';
import { integer as pgInteger, pgTable, text as pgText, primaryKey as pgPrimaryKey } from 'drizzle-orm/pg-core';
import pg from 'pg';

export const portableCollections = [
  'users', 'grades', 'attendance', 'assignments', 'submissions', 'messages', 'activityNotes',
  'audits', 'tests', 'testAttempts', 'gameLevels', 'gameRuns'
];
const collections = [...portableCollections, 'sessions', 'limits'];

function schema(table, text, integer, primaryKey) {
  const records = table('ezoza_records', {
    collection: text('collection').notNull(),
    id: text('id').notNull(),
    position: integer('position').notNull(),
    document: text('document').notNull()
  }, (columns) => [primaryKey({ columns: [columns.collection, columns.id] })]);
  const gate = table('ezoza_gate', { id: integer('id').primaryKey() });
  return { records, gate };
}

const createRecords = sql`CREATE TABLE IF NOT EXISTS ezoza_records (
  collection TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL,
  document TEXT NOT NULL, PRIMARY KEY (collection, id)
)`;
const createGate = sql`CREATE TABLE IF NOT EXISTS ezoza_gate (id INTEGER PRIMARY KEY)`;

function stateFrom(rows, selected) {
  const state = Object.fromEntries(selected.map((name) => [name, []]));
  for (const row of rows) state[row.collection].push(JSON.parse(row.document));
  return state;
}

function differences(before, state, selected) {
  const updated = [];
  const deleted = [];
  for (const collection of selected) {
    const original = new Map(before.filter((row) => row.collection === collection).map((row) => [row.id, row]));
    const ids = new Set();
    state[collection].forEach((item, position) => {
      const id = item?.id;
      if (typeof id !== 'string' || !id || ids.has(id)) throw new Error('Yozuv identifikatori yaroqsiz yoki takrorlangan.');
      ids.add(id);
      const document = JSON.stringify(item);
      const old = original.get(id);
      if (!old || old.position !== position || old.document !== document) {
        updated.push({collection, id, position, document});
      }
      original.delete(id);
    });
    deleted.push([collection, [...original.keys()]]);
  }
  return {updated, deleted};
}

function sqliteDatabase(client) {
  return sqliteDrizzle(async (statement, parameters, method) => {
    const query = client.prepare(statement);
    if (method === 'run') {
      query.run(...parameters);
      return {rows: []};
    }
    query.setReturnArrays(true);
    return {rows: method === 'get' ? query.get(...parameters) : query.all(...parameters)};
  });
}

export async function openDatabase({ databaseUrl, databaseFile }) {
  const postgres = Boolean(databaseUrl);
  const tables = postgres
    ? schema(pgTable, pgText, pgInteger, pgPrimaryKey)
    : schema(sqliteTable, sqliteText, sqliteInteger, sqlitePrimaryKey);
  let database, close;
  if (postgres) {
    const pool = new pg.Pool({ connectionString: databaseUrl, max: 8, connectionTimeoutMillis: 5000 });
    pool.on('error', () => console.error('PostgreSQL ulanishi uzildi.'));
    database = pgDrizzle(pool);
    close = () => pool.end();
    await database.execute(createRecords);
    await database.execute(createGate);
    await database.insert(tables.gate).values({id: 1}).onConflictDoNothing();
  } else {
    if (databaseFile !== ':memory:') await mkdir(dirname(databaseFile), {recursive: true});
    const client = new DatabaseSync(databaseFile);
    close = () => client.close();
    database = sqliteDatabase(client);
    await database.run(sql`PRAGMA busy_timeout = 5000`);
    await database.run(sql`PRAGMA journal_mode = WAL`);
    await database.run(createRecords);
    await database.run(createGate);
    await database.insert(tables.gate).values({id: 1}).onConflictDoNothing();
  }

  const {records, gate} = tables;
  const select = (db, selected) => db.select().from(records)
    .where(inArray(records.collection, selected)).orderBy(records.collection, records.position);
  const upsert = (db, item) => db.insert(records).values(item).onConflictDoUpdate({
    target: [records.collection, records.id],
    set: {position: item.position, document: item.document}
  });
  const remove = (db, collection, id) => db.delete(records)
    .where(sql`${records.collection} = ${collection} AND ${records.id} = ${id}`);
  const mutate = (rows, selected, callback) => {
    const state = stateFrom(rows, selected);
    const result = callback(state);
    if (result?.then) throw new Error('Ma’lumotlar o‘zgarishi bir amalda yakunlanishi kerak.');
    return {result, ...differences(rows, state, selected)};
  };

  let sqliteQueue = Promise.resolve();
  function execute(task) {
    if (postgres) return task();
    // Bir ulanishda boshqa so‘rov bitmagan SQLite tranzaksiyasiga qo‘shilib qolmasin.
    const result = sqliteQueue.then(task);
    sqliteQueue = result.catch(() => {});
    return result;
  }

  return {
    read(selected = collections) {
      return execute(async () => stateFrom(await select(database, selected), selected));
    },
    change(callback, selected = collections) {
      return execute(() => database.transaction(async (tx) => {
        if (postgres) await tx.select().from(gate).where(eq(gate.id, 1)).for('update');
        const change = mutate(await select(tx, selected), selected, callback);
        for (const item of change.updated) await upsert(tx, item);
        for (const [collection, ids] of change.deleted) {
          for (const id of ids) await remove(tx, collection, id);
        }
        return change.result;
      }, postgres ? undefined : {behavior: 'immediate'}));
    },
    close: () => execute(close)
  };
}
