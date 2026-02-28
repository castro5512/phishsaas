const router = require("express").Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString(), uptime: Math.floor(process.uptime()) });
});

router.use("/auth", require("./auth.routes"));
router.use("/admin", require("./admin.routes"));
router.use("/pages", require("./pages.routes"));
router.use("/campaigns", require("./campaign.routes"));
router.use("/shorten", require("./shorten.routes"));

// 404
router.use((req, res) => {
  res.status(404).json({ error: "Route not found: " + req.method + " " + req.originalUrl });
});

module.exports = router;
