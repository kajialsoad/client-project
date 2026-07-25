const express = require("express");
const router = express.Router();

const controller = require("./portalAuth.controller");
const checkAccessWithKey = require("../../checkAccess");

// Public: app key protected (same as other app-facing routes)
router.post("/signup", checkAccessWithKey(), controller.signup);
router.post("/login", checkAccessWithKey(), controller.login);
// Existing account setting a password for the first time (ID + email verified)
router.post("/claimAccount", checkAccessWithKey(), controller.claimAccount);

// Requires a valid portal session token
router.get("/me", checkAccessWithKey(), controller.requirePortalAuth, controller.me);
router.post(
  "/changePassword",
  checkAccessWithKey(),
  controller.requirePortalAuth,
  controller.changePassword
);

module.exports = router;
