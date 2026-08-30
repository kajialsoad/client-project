const express = require("express");
const router = express.Router();
const checkAccessWithKey = require("../../checkAccess");
const checkAdminAuth = require("../middleware/admin.middleware");
const InviteController = require("./invite.controller");

// App client endpoints (API key authenticated)
router.get("/summary", checkAccessWithKey(), InviteController.getSummary);
router.get("/sentPhones", checkAccessWithKey(), InviteController.getSentPhones);
router.post("/trackClick", checkAccessWithKey(), InviteController.trackClick);
router.post("/redeem", checkAccessWithKey(), InviteController.redeem);
router.post("/sendContact", checkAccessWithKey(), InviteController.sendContact);

// Admin dashboard & list endpoints
router.get("/admin/dashboard", checkAdminAuth, InviteController.adminDashboard);
router.get("/admin/list", checkAdminAuth, InviteController.adminList);

// Dynamic Web Landing & Deep Link Redirect (public, for web browsers & messengers)
router.get("/resolve/room", InviteController.resolveRoomInvite);
router.get("/resolve/:code", InviteController.resolveRoomInvite);
router.get("/room/:roomId", InviteController.renderInvitePage);
router.get("/:code", InviteController.renderInvitePage);

module.exports = router;
