const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const ctrl = require("../controllers/campaign.controller");

// Specific named routes FIRST (before /:id wildcards)
router.get("/my/victims", auth, ctrl.myVictims);
router.get("/admin/all", auth, role("admin"), ctrl.listAll);
router.get("/admin/victims", auth, role("admin"), ctrl.allVictims);

// User campaigns CRUD
router.post("/", auth, ctrl.create);
router.get("/", auth, ctrl.list);
router.get("/:id/victims", auth, ctrl.getVictims);
router.delete("/:id", auth, ctrl.remove);

module.exports = router;
