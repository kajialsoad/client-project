const express = require("express");
const router = express.Router();
const controller = require("./cmSettlement.controller");
const checkAccessWithKey = require("../../checkAccess");

// Get all settlements (with optional filters)
router.get(
  "/",
  checkAccessWithKey({ allowAppKey: true }),
  controller.getSettlements
);

// Create new settlement request
router.post(
  "/",
  checkAccessWithKey({ allowAppKey: true }),
  controller.createSettlement
);

// Update settlement status (approve/escalate/reject)
router.patch(
  "/:id/status",
  checkAccessWithKey({ requireAdmin: true }),
  controller.updateSettlementStatus
);

// Delete settlement (admin only)
router.delete(
  "/:id",
  checkAccessWithKey({ requireAdmin: true }),
  controller.deleteSettlement
);

module.exports = router;
