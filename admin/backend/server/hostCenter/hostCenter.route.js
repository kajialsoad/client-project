const express = require("express");

const controller = require("./hostCenter.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.get("/hub", checkAccessWithKey(), controller.hub);

module.exports = router;
