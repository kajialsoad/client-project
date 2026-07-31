const express = require("express");
const router = express.Router();

const GiftHistoryController = require("./giftHistory.controller");

const checkAccessWithKey = require("../../checkAccess");

// Broadcast Data / Gift & Earning history (role-scoped, date-filtered).
router.get("/broadcastData", checkAccessWithKey(), GiftHistoryController.broadcastData);

// Admin-wide, real-time Broadcast Data feed across ALL users (no role scope).
router.get("/allBroadcastData", checkAccessWithKey(), GiftHistoryController.allBroadcastData);

module.exports = router;
