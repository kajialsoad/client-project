const express = require("express");

const controller = require("./stealth.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.get("/status", checkAccessWithKey(), controller.status);
router.patch("/settings", checkAccessWithKey(), controller.update);

module.exports = router;
