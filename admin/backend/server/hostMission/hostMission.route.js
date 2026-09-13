const express = require("express");

const controller = require("./hostMission.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.get("/status", checkAccessWithKey(), controller.status);
router.post("/claim", checkAccessWithKey(), controller.claim);

module.exports = router;
