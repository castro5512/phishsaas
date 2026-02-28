const { allRows } = require("../config/db");
const Settings = require("../models/Settings");

exports.getUsers = async (req, res) => {
  try {
    const users = await allRows(
      `SELECT id, email, role, created_at FROM users ORDER BY created_at DESC`
    );
    res.json(users);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getSettings = async (req, res) => {
  try {
    const s = await Settings.getAll();
    res.json(s);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const allowed = ["phishing_base_url", "redirect_url"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        await Settings.set(key, req.body[key]);
      }
    }
    res.json({ message: "Settings saved" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.seedPages = async (req, res) => {
  try {
    const PhishingPage = require("../models/PhishingPage");
    const { getRow, runQuery } = require("../config/db");
    const { v4: uuid } = require("uuid");

    const types = PhishingPage.getAvailableTypes();
    const labels = {
      microsoft: "Microsoft Login",
      google: "Google Sign In",
      facebook: "Facebook Login",
      instagram: "Instagram Login",
      linkedin: "LinkedIn Sign In",
      apple: "Apple ID Sign In",
      netflix: "Netflix Sign In",
      paypal: "PayPal Login",
      amazon: "Amazon Sign In",
      twitter: "X (Twitter) Login",
      outlook: "Outlook / Hotmail",
      yahoo: "Yahoo Mail Login",
      dropbox: "Dropbox Sign In",
      github: "GitHub Sign In",
      tiktok: "TikTok Login",
      coinbase: "Coinbase Sign In",
      binance: "Binance Login",
      gtbank: "GTBank Internet Banking",
      mtn: "MTN My Account",
      opay: "OPay Sign In",
    };

    let seeded = 0;
    for (const type of types) {
      const existing = await getRow(
        `SELECT id FROM phishing_pages WHERE type = ?`,
        [type]
      );
      if (!existing) {
        const id = uuid();
        const html = PhishingPage.getTemplate(type);
        await runQuery(
          `INSERT INTO phishing_pages (id, name, type, html_content, created_by) VALUES (?, ?, ?, ?, ?)`,
          [id, labels[type] || type, type, html, req.user.id]
        );
        seeded++;
      }
    }

    res.json({ message: `Seeded ${seeded} new pages`, total: types.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
