const express = require("express");
const router = express.Router();

const DashboardController = require("./dashboard.controller");
const RoleAnalyticsController = require("./roleAnalytics.controller");

var checkAccessWithKey = require("../../checkAccess");

// get dashboard
router.get("/", checkAccessWithKey(), DashboardController.dashboard);

// analytic
router.get("/analytic", checkAccessWithKey(), DashboardController.analytic);

// role analytics for BD, Agency, Host, Country Manager, Coin Seller
router.get("/roleAnalytics", checkAccessWithKey(), RoleAnalyticsController.getRoleAnalytics);

module.exports = router;
