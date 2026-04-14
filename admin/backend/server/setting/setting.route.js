const express = require("express");
const router = express.Router();

const multer = require("multer");
const { storage } = require("../../util/multer");
const upload = multer({ storage });

const SettingController = require("./setting.controller");

const checkAccessWithKey = require("../../checkAccess");

// Public endpoint for mobile app - no authentication required
router.get("/", SettingController.getSetting);
router.get("/getLiveStatus", SettingController.getLiveStatus);

router.get("/getGameSetting", checkAccessWithKey(), SettingController.getGameSetting);

router.patch("/:settingId", checkAccessWithKey(), SettingController.update);

router.put("/:settingId", checkAccessWithKey(), SettingController.handleSwitch);

router.patch("/addGame/:settingId", checkAccessWithKey(), upload.single("image"), SettingController.addGame);

router.patch("/updateGame/:settingId", checkAccessWithKey(), upload.single("image"), SettingController.updateGame);

router.patch("/updateGameStatus/:gameId", checkAccessWithKey(), SettingController.updateGameStatus);

router.delete("/deleteGame/:settingId", checkAccessWithKey(), SettingController.deleteGame);

module.exports = router;
    
