const { getDB } = require("../config/db");

const db = () => getDB();

// ─── Campaigns ──────────────────────────────────────────────────────────────

exports.assignCampaign = (userId, gophishCampaignId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_campaigns 
       (user_id, gophish_campaign_id, assigned_by) VALUES (?, ?, ?)`,
      [userId, gophishCampaignId, assignedBy],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.unassignCampaign = (userId, gophishCampaignId) =>
  new Promise((resolve, reject) => {
    db().run(
      "DELETE FROM user_campaigns WHERE user_id = ? AND gophish_campaign_id = ?",
      [userId, gophishCampaignId],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.getCampaignIdsForUser = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      "SELECT gophish_campaign_id FROM user_campaigns WHERE user_id = ?",
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_campaign_id))
    );
  });

exports.getUsersForCampaign = (gophishCampaignId) =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT u.id, u.email, u.role, uc.assigned_at
       FROM user_campaigns uc
       JOIN users u ON u.id = uc.user_id
       WHERE uc.gophish_campaign_id = ?`,
      [gophishCampaignId],
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });

exports.getAllCampaignAssignments = () =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT uc.gophish_campaign_id, uc.user_id, u.email, uc.assigned_at
       FROM user_campaigns uc
       JOIN users u ON u.id = uc.user_id
       ORDER BY uc.assigned_at DESC`,
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });

// ─── Templates ──────────────────────────────────────────────────────────────

exports.assignTemplate = (userId, gophishTemplateId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_templates 
       (user_id, gophish_template_id, assigned_by) VALUES (?, ?, ?)`,
      [userId, gophishTemplateId, assignedBy],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.unassignTemplate = (userId, gophishTemplateId) =>
  new Promise((resolve, reject) => {
    db().run(
      "DELETE FROM user_templates WHERE user_id = ? AND gophish_template_id = ?",
      [userId, gophishTemplateId],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.getTemplateIdsForUser = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      "SELECT gophish_template_id FROM user_templates WHERE user_id = ?",
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_template_id))
    );
  });

// ─── Groups ─────────────────────────────────────────────────────────────────

exports.assignGroup = (userId, gophishGroupId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_groups 
       (user_id, gophish_group_id, assigned_by) VALUES (?, ?, ?)`,
      [userId, gophishGroupId, assignedBy],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.unassignGroup = (userId, gophishGroupId) =>
  new Promise((resolve, reject) => {
    db().run(
      "DELETE FROM user_groups WHERE user_id = ? AND gophish_group_id = ?",
      [userId, gophishGroupId],
      function (err) { if (err) reject(err); else resolve(this.changes > 0); }
    );
  });

exports.getGroupIdsForUser = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      "SELECT gophish_group_id FROM user_groups WHERE user_id = ?",
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_group_id))
    );
  });
