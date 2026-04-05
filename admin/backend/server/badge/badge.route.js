const express              = require("express");
const router               = express.Router();
const multer               = require("multer");
const { storage }          = require("../../util/multer");
const checkAccessWithKey   = require("../../checkAccess");

const BadgeController      = require("./badge.controller");
const upload               = multer({ storage });

// list / search badges
router.get   ("/badges",BadgeController.index);

// create badge
router.post  ("/badges",
  upload.fields([{ name: "image" }]),
  BadgeController.create
);

// edit badge
router.patch ("/badges/:badgeId",
  upload.fields([{ name: "image" }]),
  BadgeController.update
);

// delete badge
router.delete("/badges/:badgeId", BadgeController.remove);

module.exports = router;
