const express = require("express");

const controller = require("./permission.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.get("/status", checkAccessWithKey(), controller.status);

module.exports = router;
