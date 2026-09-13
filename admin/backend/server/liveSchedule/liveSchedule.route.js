const express = require("express");

const controller = require("./liveSchedule.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.get("/", checkAccessWithKey(), controller.index);
router.post("/", checkAccessWithKey(), controller.store);
router.patch("/:id/cancel", checkAccessWithKey(), controller.cancel);

module.exports = router;
