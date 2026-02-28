const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const auth = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

// Stricter rate limit for auth endpoints (brute force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { error: "Too many attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", authLimiter, auth.register);
router.post("/login", authLimiter, auth.login);
router.get("/me", authMiddleware, auth.me);

module.exports = router;
