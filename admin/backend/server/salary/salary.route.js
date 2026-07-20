const express = require("express");
const controller = require("./salary.controller");
const adminMiddleware = require("../middleware/admin.middleware");
const staffPermission = require("../middleware/staffPermission.middleware");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.use(adminMiddleware, checkAccessWithKey());

router.get(
  "/rules",
  staffPermission("admin/salary", "List"),
  controller.listRules
);
router.post(
  "/rules",
  staffPermission("admin/salary", "Create"),
  controller.createRule
);
router.patch(
  "/rules/:id",
  staffPermission("admin/salary", "Edit"),
  controller.updateRule
);
router.delete(
  "/rules/:id",
  staffPermission("admin/salary", "Delete"),
  controller.deleteRule
);

router.get(
  "/progress",
  staffPermission("admin/salary", "List"),
  controller.listHostProgress
);
router.get(
  "/progress/:userId",
  staffPermission("admin/salary", "List"),
  controller.getHostProgress
);
router.get(
  "/sessions",
  staffPermission("admin/salary", "List"),
  controller.listSessions
);
router.post(
  "/sessions/start",
  staffPermission("admin/salary", "Edit"),
  controller.startSession
);
router.post(
  "/sessions/end",
  staffPermission("admin/salary", "Edit"),
  controller.endSession
);

router.get(
  "/settlements",
  staffPermission("admin/salary", "List"),
  controller.listSettlements
);
router.post(
  "/settlements/:userId",
  staffPermission("admin/salary", "Create"),
  controller.createSettlement
);
router.patch(
  "/settlements/:id/status",
  staffPermission("admin/salary", "Edit"),
  controller.updateSettlementStatus
);

module.exports = router;
