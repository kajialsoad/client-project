const express = require("express");
const router = express.Router();

const CoinRequestController = require("./coinRequest.controller");
const checkAccessWithKey = require("../../checkAccess");

// App-facing
router.post("/create", checkAccessWithKey(), CoinRequestController.create);
router.get("/myRequests", checkAccessWithKey(), CoinRequestController.myRequests);

// Seller-facing (Coin Seller / Direct Seller Portals)
router.get("/sellerRequests", checkAccessWithKey(), CoinRequestController.sellerRequests);
router.post("/releaseCoins", checkAccessWithKey(), CoinRequestController.releaseCoins);

// Admin / review
router.get("/", checkAccessWithKey(), CoinRequestController.index);
router.patch("/:id/status", checkAccessWithKey(), CoinRequestController.updateStatus);

module.exports = router;
