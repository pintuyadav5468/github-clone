const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'github_clone.db');
let _sqlDb = null;

// Compatibility shim that mimics better-sqlite3's synchronous API on top of sql.js
class CompatStatement {
  constructor(db, sql, persist) {
    this._db = db;
    this._sql = sql;
    this._persist = persist;
  }

  get(...args) {
    const params = args.flat();
    const stmt = this._db.prepare(this._sql);
    stmt.bind(params);
    const result = stmt.step() ? stmt.getAsObject() : undefined;
    stmt.free();
    return result;
  }

  all(...args) {
    const params = args.flat();
    const stmt = this._db.prepare(this._sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push({ ...stmt.getAsObject() });
    stmt.free();
    return rows;
  }

  run(...args) {
    const params = args.flat();
    const stmt = this._db.prepare(this._sql);
    stmt.bind(params);
    stmt.step();
    stmt.free();
    // capture rowid and changes BEFORE persisting (export is read-only, safe)
    const changes = this._db.getRowsModified();
    const idResult = this._db.exec('SELECT last_insert_rowid()');
    const lastInsertRowid = idResult[0]?.values?.[0]?.[0] ?? 0;
    this._persist();
    return { changes, lastInsertRowid };
  }
}

class CompatDB {
  constructor(sqlDb) {
    this._db = sqlDb;
  }

  _persist() {
    const data = this._db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }

  prepare(sql) {
    return new CompatStatement(this._db, sql, () => this._persist());
  }

  exec(sql) {
    this._db.run(sql);
    this._persist();
  }
}

let db = null;

async function initDB() {
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  let sqlDb;
  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    sqlDb = new SQL.Database(buf);
  } else {
    sqlDb = new SQL.Database();
  }

  db = new CompatDB(sqlDb);

  // Schema — split into individual statements to avoid WAL/FK pragmas that fail in WASM
  const schema = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      bio TEXT,
      location TEXT,
      website TEXT,
      avatar_url TEXT,
      followers_count INTEGER DEFAULT 0,
      following_count INTEGER DEFAULT 0,
      repos_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS repositories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      is_private INTEGER DEFAULT 0,
      language TEXT,
      stars_count INTEGER DEFAULT 0,
      forks_count INTEGER DEFAULT 0,
      open_issues_count INTEGER DEFAULT 0,
      default_branch TEXT DEFAULT 'main',
      readme TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_repos_owner_name ON repositories(owner_id, name)`,
    `CREATE TABLE IF NOT EXISTS repo_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL,
      path TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'file',
      content TEXT,
      size INTEGER DEFAULT 0,
      commit_msg TEXT DEFAULT 'Add file',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_files_repo_path ON repo_files(repo_id, path)`,
    `CREATE TABLE IF NOT EXISTS commits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      sha TEXT UNIQUE NOT NULL,
      files_changed INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      number INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT,
      state TEXT DEFAULT 'open',
      label TEXT,
      comments_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS issue_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      issue_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      body TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS pull_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      number INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT,
      state TEXT DEFAULT 'open',
      head_branch TEXT NOT NULL,
      base_branch TEXT DEFAULT 'main',
      merged INTEGER DEFAULT 0,
      comments_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS stars (
      user_id INTEGER NOT NULL,
      repo_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, repo_id)
    )`,
    `CREATE TABLE IF NOT EXISTS follows (
      follower_id INTEGER NOT NULL,
      following_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (follower_id, following_id)
    )`,
    `CREATE TABLE IF NOT EXISTS forks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL,
      forked_repo_id INTEGER NOT NULL,
      forked_by_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
  ];

  for (const stmt of schema) {
    try { sqlDb.run(stmt) } catch (e) { /* table already exists */ }
  }
  db._persist();
  console.log('✅ Database initialized');
}

// Proxy so `const { db } = require('./database')` captures a live reference
const dbProxy = new Proxy({}, {
  get(_, key) {
    if (!db) throw new Error('Database not initialized');
    const val = db[key];
    return typeof val === 'function' ? val.bind(db) : val;
  }
});

module.exports = { db: dbProxy, initDB };
