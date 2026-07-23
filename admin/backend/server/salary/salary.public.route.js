const express = require("express");
const controller = require("./salary.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

// App-facing salary progress for a host (Live + Voice in one response).
// Protected with the same app key middleware used by other /user routes.
router.get("/myProgress", checkAccessWithKey(), controller.getMyProgress);
router.get("/rules", checkAccessWithKey(), controller.publicRules);

module.exports = router;
