const { getDB } = require("../config/db");
const db = () => getDB();

// ─── Campaign Assignments ────────────────────────────────────────────────────

exports.assignCampaign = (userId, campaignId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_campaigns (user_id, gophish_campaign_id, assigned_by)
       VALUES (?, ?, ?)`,
      [userId, campaignId, assignedBy],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.unassignCampaign = (userId, campaignId) =>
  new Promise((resolve, reject) => {
    db().run(
      `DELETE FROM user_campaigns WHERE user_id = ? AND gophish_campaign_id = ?`,
      [userId, campaignId],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.getUserCampaignIds = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT gophish_campaign_id FROM user_campaigns WHERE user_id = ?`,
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_campaign_id))
    );
  });

exports.getCampaignAssignments = (campaignId) =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT uc.*, u.email FROM user_campaigns uc
       JOIN users u ON uc.user_id = u.id
       WHERE uc.gophish_campaign_id = ?`,
      [campaignId],
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });

exports.getAllCampaignAssignments = () =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT uc.*, u.email FROM user_campaigns uc
       JOIN users u ON uc.user_id = u.id`,
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });

// ─── Template Assignments ────────────────────────────────────────────────────

exports.assignTemplate = (userId, templateId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_templates (user_id, gophish_template_id, assigned_by)
       VALUES (?, ?, ?)`,
      [userId, templateId, assignedBy],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.unassignTemplate = (userId, templateId) =>
  new Promise((resolve, reject) => {
    db().run(
      `DELETE FROM user_templates WHERE user_id = ? AND gophish_template_id = ?`,
      [userId, templateId],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.getUserTemplateIds = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT gophish_template_id FROM user_templates WHERE user_id = ?`,
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_template_id))
    );
  });

exports.getAllTemplateAssignments = () =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT ut.*, u.email FROM user_templates ut
       JOIN users u ON ut.user_id = u.id`,
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });

// ─── Group Assignments ───────────────────────────────────────────────────────

exports.assignGroup = (userId, groupId, assignedBy) =>
  new Promise((resolve, reject) => {
    db().run(
      `INSERT OR IGNORE INTO user_groups (user_id, gophish_group_id, assigned_by)
       VALUES (?, ?, ?)`,
      [userId, groupId, assignedBy],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.unassignGroup = (userId, groupId) =>
  new Promise((resolve, reject) => {
    db().run(
      `DELETE FROM user_groups WHERE user_id = ? AND gophish_group_id = ?`,
      [userId, groupId],
      function (err) { err ? reject(err) : resolve(this.changes > 0); }
    );
  });

exports.getUserGroupIds = (userId) =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT gophish_group_id FROM user_groups WHERE user_id = ?`,
      [userId],
      (err, rows) => err ? reject(err) : resolve(rows.map(r => r.gophish_group_id))
    );
  });

exports.getAllGroupAssignments = () =>
  new Promise((resolve, reject) => {
    db().all(
      `SELECT ug.*, u.email FROM user_groups ug
       JOIN users u ON ug.user_id = u.id`,
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });
