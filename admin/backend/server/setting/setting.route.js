const express = require("express");
const router = express.Router();

const multer = require("multer");
const { storage } = require("../../util/multer");
const upload = multer({ storage });

const SettingController = require("./setting.controller");

const adminMiddleware = require("../middleware/admin.middleware");

// Middleware: Block Staff from accessing sensitive setting endpoints (Admin only)
const adminOnly = (req, res, next) => {
  if (req.isStaff === true) {
    return res.status(403).json({
      status: false,
      message: "Access Denied: Settings are restricted to Admin only.",
    });
  }
  next();
};

// Public endpoints for mobile app - no authentication required
router.get("/", SettingController.getSetting);
router.get("/getLiveStatus", SettingController.getLiveStatus);

// Admin-only endpoints — Staff is blocked at the backend level
router.get("/getGameSetting", adminMiddleware, adminOnly, SettingController.getGameSetting);

router.patch("/:settingId", adminMiddleware, adminOnly, SettingController.update);

router.patch("/uploadBackgroundVideo/:settingId", adminMiddleware, adminOnly, upload.single("homeBackgroundVideo"), SettingController.uploadBackgroundVideo);
router.post("/uploadRoomFrame", adminMiddleware, adminOnly, upload.single("frame"), SettingController.uploadRoomFrame);

router.put("/:settingId", adminMiddleware, adminOnly, SettingController.handleSwitch);

router.patch("/addGame/:settingId", adminMiddleware, adminOnly, upload.single("image"), SettingController.addGame);

router.patch("/updateGame/:settingId", adminMiddleware, adminOnly, upload.single("image"), SettingController.updateGame);

router.patch("/updateGameStatus/:gameId", adminMiddleware, adminOnly, SettingController.updateGameStatus);

router.delete("/deleteGame/:settingId", adminMiddleware, adminOnly, SettingController.deleteGame);

// Room Settings — accessible by both Admin and Staff (staff permission check is UI-level + RBAC)
router.get("/roomSettings", adminMiddleware, SettingController.getRoomSettings);
router.patch("/roomSettings/:settingId", adminMiddleware, SettingController.updateRoomSettings);

module.exports = router;
