const express = require("express");
const router = express.Router();
const AdminMiddleware = require("../middleware/admin.middleware");
const controller = require("./staff.controller");
// Rate limiter
const { authRateLimit } = require("../middleware/rateLimit.middleware");


// Staff login — rate limited, no other auth required
router.post("/login", authRateLimit, controller.login);

// Real-time Staff Profile sync
const StaffMiddleware = require("../middleware/staff.middleware");
router.get("/profile", StaffMiddleware, controller.getProfile);

// All other routes — admin auth required
router.get("/all", AdminMiddleware, controller.getAll);
router.post("/create", AdminMiddleware, controller.create);
router.put("/:id", AdminMiddleware, controller.update);
router.patch("/:id/status", AdminMiddleware, controller.toggleStatus);
router.delete("/:id", AdminMiddleware, controller.deleteStaff);

module.exports = router;
