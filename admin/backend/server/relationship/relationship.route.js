const express = require("express");

const router = express.Router();

const checkAccessWithKey = require("../../checkAccess");
const RelationshipController = require("./relationship.controller");

router.post("/invite", checkAccessWithKey(), RelationshipController.sendInvite);
router.get("/requests", checkAccessWithKey(), RelationshipController.getRequests);
router.post("/respond", checkAccessWithKey(), RelationshipController.respondToInvite);
router.get("/summary", checkAccessWithKey(), RelationshipController.getSummary);
router.delete("/unbind", checkAccessWithKey(), RelationshipController.unbind);

module.exports = router;
