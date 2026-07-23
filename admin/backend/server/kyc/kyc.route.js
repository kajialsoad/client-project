const express = require("express");
const router = express.Router();
const multer = require("multer");
const { storage } = require("../../util/multer");
const upload = multer({ storage });

const KycController = require("./kyc.controller");
const checkAccessWithKey = require("../../checkAccess");

// App-facing (key protected)
router.post(
  "/submit",
  checkAccessWithKey(),
  upload.fields([
    { name: "idFrontImage", maxCount: 1 },
    { name: "idBackImage", maxCount: 1 },
    { name: "selfieImage", maxCount: 1 },
  ]),
  KycController.submit
);
router.get("/myKyc", checkAccessWithKey(), KycController.myKyc);

// Admin / review
router.get("/", checkAccessWithKey(), KycController.index);
router.get("/:id", checkAccessWithKey(), KycController.getOne);
router.patch("/:id/status", checkAccessWithKey(), KycController.updateStatus);
router.delete("/:id", checkAccessWithKey(), KycController.destroy);

module.exports = router;
