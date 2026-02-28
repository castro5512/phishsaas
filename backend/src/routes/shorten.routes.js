const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const { shortenUrl } = require("../utils/urlShortener");

/**
 * POST /api/shorten
 * Body: { url: "https://..." }
 * Returns: { short_url: "https://spoo.me/xxxx", original: "..." }
 *
 * Proxies to spoo.me so the browser avoids any CORS issues.
 * Auth required so anonymous visitors can't abuse the endpoint.
 */
router.post("/", auth, async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url is required" });
  }

  // Basic URL validation
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({ error: "Only http/https URLs are supported" });
    }
  } catch {
    return res.status(400).json({ error: "Invalid URL" });
  }

  // Temporarily force the shortener on for this endpoint regardless of env flag,
  // but still respect the API key if configured.
  const originalFlag = process.env.SPOO_ME_ENABLED;
  process.env.SPOO_ME_ENABLED = "true";
  const short = await shortenUrl(url);
  process.env.SPOO_ME_ENABLED = originalFlag;

  res.json({ short_url: short, original: url });
});

module.exports = router;
