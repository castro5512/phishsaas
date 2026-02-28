const { createClient } = require("@libsql/client");
const bcrypt = require("bcryptjs");

let client;

function getDB() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}

async function runQuery(sql, params = []) {
  const db = getDB();
  const result = await db.execute({ sql, args: params });
  // Mirror sqlite3 "this" object: lastID and changes
  return {
    lastID: result.lastInsertRowid ? Number(result.lastInsertRowid) : null,
    changes: result.rowsAffected,
  };
}

async function getRow(sql, params = []) {
  const db = getDB();
  const result = await db.execute({ sql, args: params });
  if (!result.rows || result.rows.length === 0) return undefined;
  // Convert libsql row to plain object
  return rowToObj(result.columns, result.rows[0]);
}

async function allRows(sql, params = []) {
  const db = getDB();
  const result = await db.execute({ sql, args: params });
  if (!result.rows) return [];
  return result.rows.map((row) => rowToObj(result.columns, row));
}

function rowToObj(columns, row) {
  const obj = {};
  columns.forEach((col, i) => {
    obj[col] = row[i];
  });
  return obj;
}

async function initDB() {
  const db = getDB();

  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS phishing_pages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'custom',
      html_content TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      page_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (page_id) REFERENCES phishing_pages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS victims (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      email TEXT,
      password TEXT,
      extra_data TEXT,
      ip TEXT,
      user_agent TEXT,
      captured_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log("✅ All Turso tables ready");
}

async function bootstrapAdmin() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email || !password) return;

  const row = await getRow("SELECT COUNT(*) as count FROM users");
  if (row && Number(row.count) === 0) {
    const { v4: uuid } = require("uuid");
    const hash = await bcrypt.hash(password, 12);
    await runQuery(
      "INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)",
      [uuid(), email, hash, "admin"]
    );
    console.log("✅ Bootstrap admin created: " + email);
  }
}

module.exports = { getDB, initDB, bootstrapAdmin, runQuery, getRow, allRows };
