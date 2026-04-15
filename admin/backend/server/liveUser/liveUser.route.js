const express = require("express");
const router = express.Router();

const LiveUserController = require("./liveUser.controller");

const checkAccessWithKey = require("../../checkAccess");

const multer = require("multer");
const { storage } = require("../../util/multer");
const upload = multer({ storage });

router.patch("/updateRoomImage", checkAccessWithKey(), upload.single("roomImage"), LiveUserController.updateRoomImage);

router.patch("/updatePrivateCode", checkAccessWithKey(), LiveUserController.updatePrivateCode);

router.get("/", LiveUserController.getLiveUser);

router.get("/fakeLiveUser", checkAccessWithKey(), LiveUserController.fakeLiveUser);

router.patch("/live", checkAccessWithKey(), upload.single("roomImage"), LiveUserController.userIsLive);

router.get("/getTime", checkAccessWithKey(), LiveUserController.liveTime);

router.get("/generateAgoraToken", checkAccessWithKey(), LiveUserController.generateToken);

router.get("/getLiveUserByAdmin", LiveUserController.getLiveUserByAdmin);

router.post("/liveStreamingCutByAdmin", checkAccessWithKey(), LiveUserController.liveStreamingCutByAdmin);

router.get("/checkLive", checkAccessWithKey(), LiveUserController.checkLive);

router.get("/fansRanking", checkAccessWithKey(), LiveUserController.fansRanking);

router.get("/fetchUserSpendingRankings", checkAccessWithKey(), LiveUserController.fetchUserSpendingRankings);

router.get("/fetchHostReceivingRankings", checkAccessWithKey(), LiveUserController.fetchHostReceivingRankings);

router.get("/fetchAgencyReceivingRankings", checkAccessWithKey(), LiveUserController.fetchAgencyReceivingRankings);

router.post("/toggleRoomStatus", checkAccessWithKey(), LiveUserController.toggleRoomStatus);

router.get("/fixAudioRooms", LiveUserController.fixAudioRooms);

router.delete("/deleteAudioRoom", checkAccessWithKey(), LiveUserController.deleteAudioRoom);

module.exports = router;
