const router = require("express").Router();
const authMiddleware = require("../middleware/auth.middleware");
const gophish = require("../controllers/gophish.controller");

// All gophish routes require authentication
router.use(authMiddleware);

// Campaigns
router.get("/campaigns", gophish.getCampaigns);
router.get("/campaigns/:id", gophish.getCampaign);
router.get("/campaigns/:id/results", gophish.getCampaignResults);
router.post("/campaigns", gophish.createCampaign);
router.delete("/campaigns/:id", gophish.deleteCampaign);

// Email Templates
router.get("/templates", gophish.getTemplates);
router.post("/templates", gophish.createTemplate);
router.delete("/templates/:id", gophish.deleteTemplate);

// Target Groups
router.get("/groups", gophish.getGroups);
router.post("/groups", gophish.createGroup);
router.delete("/groups/:id", gophish.deleteGroup);

// Sending Profiles
router.get("/sending-profiles", gophish.getSendingProfiles);

module.exports = router;
