const express = require("express");
const router = express.Router();
const DailyRewardController = require("./dailyReward.controller");
const checkAccessWithKey = require("../../checkAccess");

router.get("/status", checkAccessWithKey(), DailyRewardController.status);
router.post("/claim", checkAccessWithKey(), DailyRewardController.claim);
router.post("/spinWheel", checkAccessWithKey(), DailyRewardController.spinWheel);
router.get("/history", checkAccessWithKey(), DailyRewardController.history);

module.exports = router;
