const express = require("express");
const router = express.Router();
const AdminMiddleware = require("../middleware/admin.middleware");
const controller = require("./accessRole.controller");

// All routes protected by admin auth
router.get("/all", AdminMiddleware, controller.getAll);
router.get("/:id", AdminMiddleware, controller.getById);
router.post("/create", AdminMiddleware, controller.create);
router.put("/:id", AdminMiddleware, controller.update);
router.patch("/:id/status", AdminMiddleware, controller.toggleStatus);
router.delete("/:id", AdminMiddleware, controller.deleteRole);

module.exports = router;
