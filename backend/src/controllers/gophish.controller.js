/**
 * Gophish API Proxy Controller
 * Uses Node's built-in https module to handle self-signed certs.
 */

const https   = require("https");
const http    = require("http");
const Assignment = require("../models/Assignment");

const GOPHISH_BASE = process.env.GOPHISH_API_URL || "https://localhost:3333";
const API_KEY      = process.env.GOPHISH_API_KEY;

// Works with both http:// and https://, ignores self-signed certs
function gophishRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    if (!API_KEY) {
      return reject(Object.assign(new Error("GOPHISH_API_KEY is not set in .env"), { status: 503 }));
    }

    const url      = new URL(`${GOPHISH_BASE}/api${path}`);
    const isHttps  = url.protocol === "https:";
    const lib      = isHttps ? https : http;
    const bodyData = body ? JSON.stringify(body) : null;

    const options = {
      hostname:           url.hostname,
      port:               url.port || (isHttps ? 443 : 80),
      path:               url.pathname + url.search,
      method,
      rejectUnauthorized: false, // GoPhish uses self-signed cert
      headers: {
        "Content-Type":  "application/json",
        "Authorization": API_KEY,
      },
    };

    if (bodyData) {
      options.headers["Content-Length"] = Buffer.byteLength(bodyData);
    }

    const req = lib.request(options, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 400) {
            const err = new Error(parsed.message || `GoPhish error ${res.statusCode}`);
            err.status = res.statusCode;
            return reject(err);
          }
          resolve(parsed);
        } catch (e) {
          reject(new Error("Invalid JSON from GoPhish: " + data.slice(0, 100)));
        }
      });
    });

    req.on("error", (err) => {
      err.status = 502;
      reject(err);
    });

    if (bodyData) req.write(bodyData);
    req.end();
  });
}

const isAdmin = (req) => req.user.role === "admin";

// ─── Campaigns ───────────────────────────────────────────────────────────────

exports.getCampaigns = async (req, res) => {
  try {
    const all = await gophishRequest("GET", "/campaigns/");
    if (isAdmin(req)) return res.json(all);
    const ids = await Assignment.getUserCampaignIds(req.user.id);
    res.json(all.filter(c => ids.includes(c.id)));
  } catch (err) {
    console.error("GoPhish getCampaigns:", err.message);
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.getCampaign = async (req, res) => {
  try {
    const campaign = await gophishRequest("GET", `/campaigns/${req.params.id}`);
    if (!isAdmin(req)) {
      const ids = await Assignment.getUserCampaignIds(req.user.id);
      if (!ids.includes(campaign.id))
        return res.status(403).json({ error: "Not assigned to this campaign" });
    }
    res.json(campaign);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.getCampaignResults = async (req, res) => {
  try {
    if (!isAdmin(req)) {
      const ids = await Assignment.getUserCampaignIds(req.user.id);
      if (!ids.includes(parseInt(req.params.id)))
        return res.status(403).json({ error: "Not assigned to this campaign" });
    }
    const data = await gophishRequest("GET", `/campaigns/${req.params.id}/results`);
    res.json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.createCampaign = async (req, res) => {
  try {
    const data = await gophishRequest("POST", "/campaigns/", req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const data = await gophishRequest("DELETE", `/campaigns/${req.params.id}`);
    res.json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

// ─── Templates ───────────────────────────────────────────────────────────────

exports.getTemplates = async (req, res) => {
  try {
    const all = await gophishRequest("GET", "/templates/");
    if (isAdmin(req)) return res.json(all);
    const ids = await Assignment.getUserTemplateIds(req.user.id);
    res.json(all.filter(t => ids.includes(t.id)));
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.createTemplate = async (req, res) => {
  try {
    const data = await gophishRequest("POST", "/templates/", req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.deleteTemplate = async (req, res) => {
  try {
    const data = await gophishRequest("DELETE", `/templates/${req.params.id}`);
    res.json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

// ─── Groups ──────────────────────────────────────────────────────────────────

exports.getGroups = async (req, res) => {
  try {
    const all = await gophishRequest("GET", "/groups/");
    if (isAdmin(req)) return res.json(all);
    const ids = await Assignment.getUserGroupIds(req.user.id);
    res.json(all.filter(g => ids.includes(g.id)));
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.createGroup = async (req, res) => {
  try {
    const data = await gophishRequest("POST", "/groups/", req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const data = await gophishRequest("DELETE", `/groups/${req.params.id}`);
    res.json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};

// ─── Sending Profiles ────────────────────────────────────────────────────────

exports.getSendingProfiles = async (req, res) => {
  try {
    const data = await gophishRequest("GET", "/smtp/");
    res.json(data);
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message });
  }
};
