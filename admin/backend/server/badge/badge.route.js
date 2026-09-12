const express              = require("express");
const router               = express.Router();
const multer               = require("multer");
const { storage }          = require("../../util/multer");
const checkAccessWithKey   = require("../../checkAccess");

const BadgeController      = require("./badge.controller");
const upload               = multer({ storage });

// list / search badges (public read)
router.get   ("/badges",BadgeController.index);
router.get   ("/getBadges",BadgeController.index);

// create badge (admin only)
router.post  ("/badges",
  checkAccessWithKey({ requireAdmin: true }),
  upload.fields([{ name: "image" }]),
  BadgeController.create
);

// edit badge (admin only)
router.patch ("/badges/:badgeId",
  checkAccessWithKey({ requireAdmin: true }),
  upload.fields([{ name: "image" }]),
  BadgeController.update
);

// delete badge (admin only)
router.delete("/badges/:badgeId", 
  checkAccessWithKey({ requireAdmin: true }), 
  BadgeController.remove
);

module.exports = router;
