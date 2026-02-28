const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const ctrl = require("../controllers/admin.controller");

router.get("/users", auth, role("admin"), ctrl.getUsers);
router.get("/settings", auth, role("admin"), ctrl.getSettings);
router.post("/settings", auth, role("admin"), ctrl.updateSettings);

router.post("/seed-pages", auth, role("admin"), ctrl.seedPages);

module.exports = router;

// Seed all built-in page templates into the database (safe — skips existing)
// Removed last line and re-export
