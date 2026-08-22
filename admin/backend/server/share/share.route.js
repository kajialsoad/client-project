const express = require("express");
const router = express.Router();
const checkAccessWithKey = require("../../checkAccess");
const ShareController = require("./share.controller");

// App client endpoints
router.get("/suggestedFriends", checkAccessWithKey(), ShareController.getSuggestedFriends);
router.get("/roomMembers", checkAccessWithKey(), ShareController.getRoomMembers);
router.get("/history", checkAccessWithKey(), ShareController.getHistory);
router.post("/log", checkAccessWithKey(), ShareController.logShare);
router.post("/sendInApp", checkAccessWithKey(), ShareController.sendInApp);
router.post("/story", checkAccessWithKey(), ShareController.postStory);
router.get("/stories", checkAccessWithKey(), ShareController.getStories);

module.exports = router;
