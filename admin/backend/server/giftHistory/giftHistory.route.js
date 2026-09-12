const express = require("express");
const router = express.Router();

const GiftHistoryController = require("./giftHistory.controller");
const WalletController = require("../wallet/wallet.controller");

const checkAccessWithKey = require("../../checkAccess");

// Same settlement as POST /history/addGift (HTTP gift with commission + history)
router.post("/addGift", checkAccessWithKey({ allowAppKey: true }), WalletController.addGift);

// Broadcast Data / Gift & Earning history (role-scoped, date-filtered).
router.get("/broadcastData", checkAccessWithKey(), GiftHistoryController.broadcastData);

// Admin-wide, real-time Broadcast Data feed across ALL users (no role scope).
router.get("/allBroadcastData", checkAccessWithKey(), GiftHistoryController.allBroadcastData);

// Per-account "Broadcast Data Enable" switch.
router.get("/broadcastAccess", checkAccessWithKey(), GiftHistoryController.getBroadcastAccess);
router.post("/broadcastAccess", checkAccessWithKey(), GiftHistoryController.setBroadcastAccess);

module.exports = router;
