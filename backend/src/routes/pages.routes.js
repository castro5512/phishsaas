const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const ctrl = require("../controllers/pages.controller");

// Admin only — manage phishing page templates
router.get("/", auth, ctrl.list);
router.get("/template/:type", auth, role("admin"), ctrl.getTemplate);
router.get("/:id", auth, ctrl.getById);
router.post("/", auth, role("admin"), ctrl.create);
router.put("/:id", auth, role("admin"), ctrl.update);
router.delete("/:id", auth, role("admin"), ctrl.remove);

module.exports = router;
