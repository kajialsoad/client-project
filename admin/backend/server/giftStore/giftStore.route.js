const express = require("express");
const multer = require("multer");
const { svga } = require("../../util/multer");
const GiftStoreController = require("./giftStore.controller");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();
const upload = multer({ storage: svga });

router.get("/items", checkAccessWithKey({ allowAppKey: true }), GiftStoreController.index);
router.get("/grants", checkAccessWithKey({ allowAppKey: true }), GiftStoreController.userGrants);
router.post(
  "/items",
  checkAccessWithKey({ allowAppKey: false }),
  upload.any(),
  GiftStoreController.store
);
router.delete("/items/:id", checkAccessWithKey({ allowAppKey: false }), GiftStoreController.destroy);
router.post("/assign", checkAccessWithKey({ allowAppKey: true }), GiftStoreController.assign);

module.exports = router;
