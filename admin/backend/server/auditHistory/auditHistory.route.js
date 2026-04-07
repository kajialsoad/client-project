const express = require("express");
const router = express.Router();
const checkAccess = require("../../checkAccess");
const adminMiddleware = require("../middleware/admin.middleware");
const AuditHistoryController = require("./auditHistory.controller");

// All audit routes require admin auth + API key
router.get("/all", checkAccess(), adminMiddleware, AuditHistoryController.index);
router.get("/modules", checkAccess(), adminMiddleware, AuditHistoryController.getModules);

module.exports = router;
