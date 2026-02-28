/**
 * URL Shortener utility using spoo.me API
 * Docs: https://docs.spoo.me
 *
 * Set SPOO_ME_ENABLED=true in your .env to activate.
 * No API key required for basic shortening (up to 5 req/min, 50/hr, 500/day).
 * Set SPOO_ME_API_KEY in .env for higher limits via API v1.
 */

const https = require("https");
const querystring = require("querystring");

/**
 * Shorten a URL using spoo.me.
 *
 * @param {string} longUrl  - The URL to shorten
 * @param {Object} [opts]   - Optional params
 * @param {string} [opts.alias]      - Custom alias (e.g. "my-campaign")
 * @param {number} [opts.maxClicks]  - Max clicks before link expires
 * @returns {Promise<string>}  Shortened URL, or the original if shortening fails
 */
async function shortenUrl(longUrl, opts = {}) {
  if (process.env.SPOO_ME_ENABLED !== "true") return longUrl;

  const apiKey = process.env.SPOO_ME_API_KEY;

  return new Promise((resolve) => {
    try {
      const payload = { url: longUrl };
      if (opts.alias)     payload.alias = opts.alias;
      if (opts.maxClicks) payload["max-clicks"] = opts.maxClicks;

      const body = querystring.stringify(payload);

      // Use v1 endpoint if API key is provided, legacy endpoint otherwise
      const path = apiKey ? "/api/v1/shorten" : "/";
      const headers = {
        "Content-Type":  "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(body),
        "Accept":        "application/json",
      };
      if (apiKey) headers["X-API-Key"] = apiKey;

      const options = {
        hostname: "spoo.me",
        port: 443,
        path,
        method: "POST",
        headers,
      };

      const req = https.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          if (res.statusCode === 200 || res.statusCode === 201) {
            try {
              const json = JSON.parse(data);
              // v1 returns { short_url: "..." }, legacy returns { short_url: "..." }
              const shortened = json.short_url || json.shortened_url;
              if (shortened) {
                console.log(`[spoo.me] ${longUrl} → ${shortened}`);
                return resolve(shortened);
              }
            } catch (_) {
              // fall through
            }
          } else if (res.statusCode === 429) {
            console.warn("[spoo.me] Rate limit hit — returning original URL");
          } else {
            console.warn(`[spoo.me] Unexpected status ${res.statusCode}: ${data}`);
          }
          resolve(longUrl); // graceful fallback
        });
      });

      req.on("error", (err) => {
        console.warn("[spoo.me] Request error:", err.message);
        resolve(longUrl); // graceful fallback
      });

      req.write(body);
      req.end();
    } catch (err) {
      console.warn("[spoo.me] Unexpected error:", err.message);
      resolve(longUrl);
    }
  });
}

module.exports = { shortenUrl };
