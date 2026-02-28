const { runQuery, getRow, allRows } = require("../config/db");
const { v4: uuid } = require("uuid");
const crypto = require("crypto");

const Campaign = {
  async create({ user_id, page_id, name, short_url = null }) {
    const id = uuid();
    // Short user prefix (first 5 chars of user_id) + random part
    // e.g. /p/u3f2a-AbCdEfGhIjKl  → admin can see whose link it is in logs
    const userPrefix = user_id.replace(/-/g, '').slice(0, 5);
    const token = userPrefix + '-' + crypto.randomBytes(10).toString("base64url");
    await runQuery(
      `INSERT INTO campaigns (id, user_id, page_id, token, name, short_url) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, user_id, page_id, token, name, short_url]
    );
    return { id, token };
  },

  async listByUser(user_id) {
    return allRows(
      `SELECT c.*, p.name as page_name, p.type as page_type,
              COUNT(v.id) as victim_count
       FROM campaigns c
       JOIN phishing_pages p ON c.page_id = p.id
       LEFT JOIN victims v ON v.campaign_id = c.id
       WHERE c.user_id = ?
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      [user_id]
    );
  },

  async listAll() {
    return allRows(
      `SELECT c.*, p.name as page_name, p.type as page_type,
              u.email as user_email,
              COUNT(v.id) as victim_count
       FROM campaigns c
       JOIN phishing_pages p ON c.page_id = p.id
       JOIN users u ON c.user_id = u.id
       LEFT JOIN victims v ON v.campaign_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    );
  },

  async getByToken(token) {
    return getRow(`SELECT * FROM campaigns WHERE token = ?`, [token]);
  },

  async getById(id) {
    return getRow(`SELECT * FROM campaigns WHERE id = ?`, [id]);
  },

  async delete(id) {
    await runQuery(`DELETE FROM campaigns WHERE id = ?`, [id]);
  }
};

module.exports = Campaign;
