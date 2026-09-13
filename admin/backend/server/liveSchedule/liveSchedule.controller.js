const mongoose = require("mongoose");

const {
  cancelScheduleForHost,
  createScheduleForHost,
  listSchedulesForHost,
} = require("./liveSchedule.service");

const sendError = (res, error) =>
  res.status(error.statusCode && error.statusCode >= 500 ? error.statusCode : 200).json({
    status: false,
    message: error.message || "Internal Server Error",
  });

exports.index = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res
        .status(200)
        .json({ status: false, message: "Valid host userId is required" });
    }

    const data = await listSchedulesForHost(userId);
    return res.status(200).json({
      status: true,
      message: "Live schedules fetched successfully",
      data,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.store = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    const title = String(req.body.title || "").trim();
    const scheduledAt = req.body.scheduledAt || req.query.scheduledAt;
    const timezone = req.body.timezone || req.query.timezone;

    if (!mongoose.isValidObjectId(userId)) {
      return res
        .status(200)
        .json({ status: false, message: "Valid host userId is required" });
    }

    const data = await createScheduleForHost({
      userId,
      title,
      scheduledAt,
      timezone,
    });

    return res.status(200).json({
      status: true,
      message: "Live schedule created successfully",
      data,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.cancel = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    const scheduleId = req.params.id || req.body.scheduleId || req.query.scheduleId;

    if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(scheduleId)) {
      return res.status(200).json({
        status: false,
        message: "Valid host userId and schedule id are required",
      });
    }

    const data = await cancelScheduleForHost({ scheduleId, userId });
    return res.status(200).json({
      status: true,
      message: "Live schedule cancelled successfully",
      data,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
