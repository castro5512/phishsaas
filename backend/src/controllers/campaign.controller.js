const Campaign = require("../models/Campaign");
const Victim = require("../models/Victim");
const PhishingPage = require("../models/PhishingPage");
const Settings = require("../models/Settings");
const { shortenUrl } = require("../utils/urlShortener");

async function getPhishingBase() {
  const custom = await Settings.get("phishing_base_url");
  return (custom || process.env.BASE_URL || "http://localhost:5000").replace(/\/$/, "");
}

exports.create = async (req, res) => {
  try {
    const { page_id, name } = req.body;
    if (!page_id || !name) return res.status(400).json({ error: "page_id and name required" });

    const page = await PhishingPage.getById(page_id);
    if (!page) return res.status(404).json({ error: "Page not found" });

    const base = await getPhishingBase();
    // Build the full phishing link first, then shorten it
    // Token isn't generated yet — create campaign with a placeholder, then update
    // Instead: generate token via Campaign.create, then shorten
    const { id, token } = await Campaign.create({ user_id: req.user.id, page_id, name });
    const link = `${base}/p/${token}`;

    // Shorten asynchronously; gracefully falls back to original if disabled/rate-limited
    const shortLink = await shortenUrl(link);

    // Persist the short URL so it shows up in list views too
    if (shortLink !== link) {
      const { runQuery } = require("../config/db");
      await runQuery(`UPDATE campaigns SET short_url = ? WHERE id = ?`, [shortLink, id]);
    }

    res.json({ id, token, link, short_link: shortLink, message: "Campaign created" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.list = async (req, res) => {
  try {
    const campaigns = await Campaign.listByUser(req.user.id);
    const base = await getPhishingBase();
    res.json(
      campaigns.map((c) => ({
        ...c,
        link: `${base}/p/${c.token}`,
        short_link: c.short_url || `${base}/p/${c.token}`,
      }))
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.listAll = async (req, res) => {
  try {
    const campaigns = await Campaign.listAll();
    const base = await getPhishingBase();
    res.json(
      campaigns.map((c) => ({
        ...c,
        link: `${base}/p/${c.token}`,
        short_link: c.short_url || `${base}/p/${c.token}`,
      }))
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getVictims = async (req, res) => {
  try {
    const campaign = await Campaign.getById(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    if (req.user.role !== "admin" && campaign.user_id !== req.user.id)
      return res.status(403).json({ error: "Access denied" });
    const victims = await Victim.listByCampaign(req.params.id);
    res.json(victims);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.myVictims = async (req, res) => {
  try {
    res.json(await Victim.listByUser(req.user.id));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.allVictims = async (req, res) => {
  try {
    res.json(await Victim.listAll());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const campaign = await Campaign.getById(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Not found" });
    if (req.user.role !== "admin" && campaign.user_id !== req.user.id)
      return res.status(403).json({ error: "Access denied" });
    await Campaign.delete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
