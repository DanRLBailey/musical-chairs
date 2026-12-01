import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databasePath = path.resolve(
  process.cwd(),
  process.env.SQLITE_DB_PATH || "data/musical-chairs.sqlite"
);
const globalForDatabase = globalThis;

const db =
  globalForDatabase.sqliteDatabase ||
  (() => {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });

    const database = new Database(databasePath);
    database.pragma("journal_mode = WAL");
    database.pragma("busy_timeout = 5000");
    database.exec(`
      CREATE TABLE IF NOT EXISTS songs2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        artist TEXT NOT NULL,
        slug TEXT NOT NULL,
        lines TEXT NOT NULL CHECK (json_valid(lines)),
        link TEXT NOT NULL,
        capo INTEGER,
        "key" TEXT,
        tuning TEXT,
        duration INTEGER,
        difficulty INTEGER,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        user_id INTEGER NOT NULL DEFAULT 0,
        deleted INTEGER NOT NULL DEFAULT 0,
        tabs TEXT CHECK (tabs IS NULL OR json_valid(tabs)),
        instrument TEXT,
        status TEXT NOT NULL,
        access TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        email TEXT NOT NULL,
        password TEXT NOT NULL,
        last_login TEXT,
        permission_level TEXT,
        display_name TEXT NOT NULL,
        user_name TEXT NOT NULL,
        saved TEXT CHECK (saved IS NULL OR json_valid(saved))
      );
    `);

    return database;
  })();

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.sqliteDatabase = db;
}

const jsonColumns = new Set(["lines", "tabs", "saved"]);

export function parseRequestBody(body) {
  if (typeof body === "string") {
    return JSON.parse(body);
  }
  if (body && typeof body === "object" && !Array.isArray(body)) {
    return body;
  }

  throw new TypeError("Expected a JSON request body.");
}

function decodeRow(row) {
  for (const column of jsonColumns) {
    if (typeof row[column] === "string") {
      row[column] = JSON.parse(row[column]);
    }
  }

  return row;
}

export function queryAll(query, values = []) {
  return db.prepare(query).all(...values).map(decodeRow);
}

export function queryGet(query, values = []) {
  const row = db.prepare(query).get(...values);
  return row ? decodeRow(row) : undefined;
}

export function queryRun(query, values = []) {
  const result = db.prepare(query).run(...values);

  return {
    lastInsertRowid: Number(result.lastInsertRowid),
    changes: result.changes,
  };
}

export default db;
