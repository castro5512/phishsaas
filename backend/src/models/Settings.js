const { runQuery, getRow, allRows } = require("../config/db");

const Settings = {
  async get(key) {
    const row = await getRow(`SELECT value FROM settings WHERE key = ?`, [key]);
    return row ? row.value : null;
  },

  async set(key, value) {
    await runQuery(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP`,
      [key, value]
    );
  },

  async getAll() {
    const rows = await allRows(`SELECT key, value FROM settings`);
    return Object.fromEntries(rows.map(r => [r.key, r.value]));
  }
};

module.exports = Settings;
