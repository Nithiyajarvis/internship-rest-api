const path = require("node:path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "internships.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    domain TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT 'Remote',
    work_mode TEXT NOT NULL DEFAULT 'Remote'
      CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
    description TEXT NOT NULL,
    skills TEXT NOT NULL DEFAULT '[]',
    stipend TEXT NOT NULL DEFAULT 'Not specified',
    apply_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
