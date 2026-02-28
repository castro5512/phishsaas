const { getDB } = require("../config/db");
const { v4: uuid } = require("uuid");

const db = () => getDB();

exports.findByEmail = (email) =>
  new Promise((resolve, reject) => {
    db().get("SELECT * FROM users WHERE email = ?", [email], (err, row) =>
      err ? reject(err) : resolve(row)
    );
  });

exports.findById = (id) =>
  new Promise((resolve, reject) => {
    db().get("SELECT id, email, role, created_at FROM users WHERE id = ?", [id], (err, row) =>
      err ? reject(err) : resolve(row)
    );
  });

exports.create = (email, passwordHash, role = "user") =>
  new Promise((resolve, reject) => {
    const id = uuid();
    db().run(
      "INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)",
      [id, email, passwordHash, role],
      function (err) {
        if (err) return reject(err);
        resolve({ id, email, role });
      }
    );
  });

exports.countAll = () =>
  new Promise((resolve, reject) => {
    db().get("SELECT COUNT(*) as count FROM users", (err, row) =>
      err ? reject(err) : resolve(row.count)
    );
  });

exports.listAll = () =>
  new Promise((resolve, reject) => {
    db().all(
      "SELECT id, email, role, created_at FROM users ORDER BY created_at ASC",
      (err, rows) => (err ? reject(err) : resolve(rows))
    );
  });

exports.updateRole = (id, role) =>
  new Promise((resolve, reject) => {
    db().run(
      "UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [role, id],
      function (err) {
        if (err) return reject(err);
        resolve(this.changes > 0);
      }
    );
  });

exports.deleteById = (id) =>
  new Promise((resolve, reject) => {
    db().run("DELETE FROM users WHERE id = ?", [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
