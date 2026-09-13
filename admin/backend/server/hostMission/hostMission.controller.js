const mongoose = require("mongoose");

const {
  claimMissionReward,
  getMissionStatus,
} = require("./hostMission.service");

const sendError = (res, error) =>
  res.status(error.statusCode && error.statusCode >= 500 ? error.statusCode : 200).json({
    status: false,
    message: error.message || "Internal Server Error",
  });

exports.status = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res
        .status(200)
        .json({ status: false, message: "Valid host userId is required" });
    }

    const data = await getMissionStatus(userId);
    return res.status(200).json({
      status: true,
      message: "Host mission status fetched successfully",
      data,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.claim = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    const missionCode = String(req.body.missionCode || req.query.missionCode || "").trim();

    if (!mongoose.isValidObjectId(userId) || !missionCode) {
      return res.status(200).json({
        status: false,
        message: "Valid userId and missionCode are required",
      });
    }

    const data = await claimMissionReward(userId, missionCode);
    return res.status(200).json({
      status: true,
      message: `${data.mission.title} reward claimed successfully`,
      data,
      user: data.user,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
