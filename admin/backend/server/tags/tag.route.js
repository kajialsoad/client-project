const express             = require("express");
const router              = express.Router();
const multer              = require("multer");
const { storage }         = require("../../util/multer");
const TagController       = require("./tag.controller");

const upload              = multer({ storage });

// list / search tags
router.get("/tags", TagController.index);

// create tag
router.post(
  "/tags",
  upload.fields([{ name: "image" }]),
  TagController.create
);

// edit tag
router.patch(
  "/tags/:tagId",
  upload.fields([{ name: "image" }]),
  TagController.update
);

// delete tag
router.delete("/tags/:tagId", TagController.remove);

module.exports = router;
