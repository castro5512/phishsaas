const { runQuery, allRows } = require("../config/db");
const { v4: uuid } = require("uuid");

const Victim = {
  async create({ campaign_id, user_id, email, password, extra_data, ip, user_agent }) {
    const id = uuid();
    await runQuery(
      `INSERT INTO victims (id, campaign_id, user_id, email, password, extra_data, ip, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, campaign_id, user_id, email || null, password || null,
       extra_data ? JSON.stringify(extra_data) : null, ip, user_agent]
    );
    return id;
  },

  async listByCampaign(campaign_id) {
    return allRows(
      `SELECT * FROM victims WHERE campaign_id = ? ORDER BY captured_at DESC`,
      [campaign_id]
    );
  },

  async listByUser(user_id) {
    return allRows(
      `SELECT v.*, c.name as campaign_name, c.token as campaign_token
       FROM victims v
       JOIN campaigns c ON v.campaign_id = c.id
       WHERE v.user_id = ?
       ORDER BY v.captured_at DESC`,
      [user_id]
    );
  },

  async listAll() {
    return allRows(
      `SELECT v.*, c.name as campaign_name, c.token as campaign_token,
              u.email as user_email
       FROM victims v
       JOIN campaigns c ON v.campaign_id = c.id
       JOIN users u ON v.user_id = u.id
       ORDER BY v.captured_at DESC`
    );
  },

  async delete(id) {
    await runQuery(`DELETE FROM victims WHERE id = ?`, [id]);
  }
};

module.exports = Victim;
