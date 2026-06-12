const express = require("express");
const route = express.Router();
const multer = require("multer");
const { storage } = require("../../util/multer");

const luckyBagController = require("./luckyBag.controller");
const upload = multer({ storage });

const checkAccessWithKey = require("../../checkAccess");

// Settings
route.get("/settings/get", checkAccessWithKey(), luckyBagController.settingsGet);
route.post("/settings/update", checkAccessWithKey(), luckyBagController.settingsUpdate);

// Banner & Audio customization
route.get("/banner/get", checkAccessWithKey(), luckyBagController.bannerGet);
route.post(
  "/banner/update",
  checkAccessWithKey(),
  upload.fields([
    { name: "banner", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  luckyBagController.bannerUpdate
);

// History & Monitoring logs
route.get("/history", checkAccessWithKey(), luckyBagController.history);
route.get("/userHistory", checkAccessWithKey(), luckyBagController.userHistory);
route.get("/details", checkAccessWithKey(), luckyBagController.details);
route.post("/expire", checkAccessWithKey(), luckyBagController.expire);

// Create and Claim HTTP APIs for Mobile App
route.get("/active", checkAccessWithKey(), luckyBagController.activeGet);
route.post("/create", checkAccessWithKey(), luckyBagController.create);
route.post("/claim", checkAccessWithKey(), luckyBagController.claim);

module.exports = route;
