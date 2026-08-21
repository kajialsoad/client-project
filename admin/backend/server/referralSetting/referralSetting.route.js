const express = require("express");
const router = express.Router();
const checkAccessWithKey = require("../../checkAccess");
const checkAdminAuth = require("../middleware/adminAuth.middleware");
const ReferralSettingController = require("./referralSetting.controller");

// App client access (read rewards config)
router.get("/get", checkAccessWithKey(), ReferralSettingController.getSettings);

// Admin update
router.post("/update", checkAdminAuth, ReferralSettingController.updateSettings);

module.exports = router;
