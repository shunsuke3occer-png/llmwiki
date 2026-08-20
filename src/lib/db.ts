import Database from "better-sqlite3";
import path from "path";
import type { Page, UpsertPage, InputLog } from "@/types";

const DB_PATH = path.join(process.cwd(), "data", "wiki.db");

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (_db) return _db;

  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");

  _db.exec(`
    CREATE TABLE IF NOT EXISTS pages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      slug       TEXT    UNIQUE NOT NULL,
      title      TEXT    NOT NULL,
      topic      TEXT    NOT NULL,
      content    TEXT    NOT NULL,
      summary    TEXT,
      created_at TEXT    DEFAULT (datetime('now')),
      updated_at TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inputs (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      type       TEXT    NOT NULL CHECK(type IN ('text', 'url')),
      raw_input  TEXT    NOT NULL,
      extracted  TEXT,
      page_id    INTEGER REFERENCES pages(id) ON DELETE SET NULL,
      created_at TEXT    DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pages_topic ON pages(topic);
    CREATE INDEX IF NOT EXISTS idx_pages_title ON pages(title);
  `);

  const ftsExists = _db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='pages_fts'"
    )
    .get();

  if (!ftsExists) {
    _db.exec(`
      CREATE VIRTUAL TABLE pages_fts USING fts5(
        title, topic, content, summary,
        content='pages', content_rowid='id'
      );

      CREATE TRIGGER pages_ai AFTER INSERT ON pages BEGIN
        INSERT INTO pages_fts(rowid, title, topic, content, summary)
        VALUES (new.id, new.title, new.topic, new.content, new.summary);
      END;

      CREATE TRIGGER pages_ad AFTER DELETE ON pages BEGIN
        INSERT INTO pages_fts(pages_fts, rowid, title, topic, content, summary)
        VALUES ('delete', old.id, old.title, old.topic, old.content, old.summary);
      END;

      CREATE TRIGGER pages_au AFTER UPDATE ON pages BEGIN
        INSERT INTO pages_fts(pages_fts, rowid, title, topic, content, summary)
        VALUES ('delete', old.id, old.title, old.topic, old.content, old.summary);
        INSERT INTO pages_fts(rowid, title, topic, content, summary)
        VALUES (new.id, new.title, new.topic, new.content, new.summary);
      END;
    `);
  }

  return _db;
}

export function getPageBySlug(slug: string): Page | null {
  const db = getDb();
  return (db.prepare("SELECT * FROM pages WHERE slug = ?").get(slug) as Page) || null;
}

export function listPages(
  query?: string,
  topic?: string,
  limit = 50,
  offset = 0
): Page[] {
  const db = getDb();

  if (query) {
    const ftsQuery = query
      .split(/\s+/)
      .map((w) => `"${w}"*`)
      .join(" ");
    return db
      .prepare(
        `SELECT p.* FROM pages p
         JOIN pages_fts f ON p.id = f.rowid
         WHERE pages_fts MATCH ?
         ORDER BY rank
         LIMIT ? OFFSET ?`
      )
      .all(ftsQuery, limit, offset) as Page[];
  }

  if (topic) {
    return db
      .prepare("SELECT * FROM pages WHERE topic = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?")
      .all(topic, limit, offset) as Page[];
  }

  return db
    .prepare("SELECT * FROM pages ORDER BY updated_at DESC LIMIT ? OFFSET ?")
    .all(limit, offset) as Page[];
}

export function getPageCount(query?: string, topic?: string): number {
  const db = getDb();

  if (query) {
    const ftsQuery = query
      .split(/\s+/)
      .map((w) => `"${w}"*`)
      .join(" ");
    const row = db
      .prepare(
        `SELECT COUNT(*) as count FROM pages_fts WHERE pages_fts MATCH ?`
      )
      .get(ftsQuery) as { count: number };
    return row.count;
  }

  if (topic) {
    const row = db
      .prepare("SELECT COUNT(*) as count FROM pages WHERE topic = ?")
      .get(topic) as { count: number };
    return row.count;
  }

  const row = db.prepare("SELECT COUNT(*) as count FROM pages").get() as {
    count: number;
  };
  return row.count;
}

export function upsertPage(page: UpsertPage): Page {
  const db = getDb();
  const existing = getPageBySlug(page.slug);

  if (existing) {
    db.prepare(
      `UPDATE pages SET title = ?, topic = ?, content = ?, summary = ?, updated_at = datetime('now')
       WHERE slug = ?`
    ).run(page.title, page.topic, page.content, page.summary, page.slug);
  } else {
    db.prepare(
      `INSERT INTO pages (slug, title, topic, content, summary)
       VALUES (?, ?, ?, ?, ?)`
    ).run(page.slug, page.title, page.topic, page.content, page.summary);
  }

  return getPageBySlug(page.slug)!;
}

export function logInput(input: InputLog): number {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO inputs (type, raw_input, extracted, page_id)
       VALUES (?, ?, ?, ?)`
    )
    .run(input.type, input.raw_input, input.extracted || null, input.page_id || null);
  return Number(result.lastInsertRowid);
}

export function listTopics(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT topic FROM pages ORDER BY topic")
    .all() as { topic: string }[];
  return rows.map((r) => r.topic);
}

export function deletePage(slug: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM pages WHERE slug = ?").run(slug);
  return result.changes > 0;
}
