const mongoose = require("mongoose");

const LiveSchedule = require("./liveSchedule.model");
const User = require("../user/user.model");
const { sendFavoriteLiveNotification } = require("../notification/liveNotification.service");

const getHostUser = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) return null;
  return User.findOne({ _id: userId, isHost: true, isBlock: false })
    .select("_id name username uniqueId image")
    .lean();
};

const serializeSchedule = (schedule) => ({
  _id: schedule._id,
  hostUserId: schedule.hostUserId,
  title: schedule.title,
  scheduledAt: schedule.scheduledAt,
  timezone: schedule.timezone,
  status: schedule.status,
  notifiedAt: schedule.notifiedAt,
  followerCount: Number(schedule.followerCount || 0),
  sentTokenCount: Number(schedule.sentTokenCount || 0),
  failureCount: Number(schedule.failureCount || 0),
  lastError: schedule.lastError || "",
  createdAt: schedule.createdAt,
  updatedAt: schedule.updatedAt,
});

const listSchedulesForHost = async (userId) => {
  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const schedules = await LiveSchedule.find({ hostUserId: hostUser._id })
    .sort({ scheduledAt: 1, createdAt: -1 })
    .lean();

  return {
    user: hostUser,
    schedules: schedules.map(serializeSchedule),
  };
};

const createScheduleForHost = async ({ userId, title, scheduledAt, timezone }) => {
  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const parsedDate = new Date(scheduledAt);
  if (!title || Number.isNaN(parsedDate.getTime())) {
    const error = new Error("A valid title and scheduledAt are required");
    error.statusCode = 400;
    throw error;
  }

  if (parsedDate.getTime() <= Date.now()) {
    const error = new Error("Scheduled time must be in the future");
    error.statusCode = 400;
    throw error;
  }

  const schedule = await LiveSchedule.create({
    hostUserId: hostUser._id,
    title: String(title).trim(),
    scheduledAt: parsedDate,
    timezone: String(timezone || "Asia/Dhaka").trim() || "Asia/Dhaka",
    status: "scheduled",
  });

  return {
    user: hostUser,
    schedule: serializeSchedule(schedule),
  };
};

const cancelScheduleForHost = async ({ scheduleId, userId }) => {
  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const schedule = await LiveSchedule.findOne({
    _id: scheduleId,
    hostUserId: hostUser._id,
  });

  if (!schedule) {
    const error = new Error("Live schedule not found");
    error.statusCode = 404;
    throw error;
  }

  if (schedule.status === "cancelled") {
    const error = new Error("Live schedule is already cancelled");
    error.statusCode = 409;
    throw error;
  }

  schedule.status = "cancelled";
  schedule.lastError = "";
  await schedule.save();

  return {
    user: hostUser,
    schedule: serializeSchedule(schedule),
  };
};

const formatScheduleBody = (schedule) => {
  try {
    return `Scheduled for ${new Date(schedule.scheduledAt).toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: schedule.timezone || "Asia/Dhaka",
    })}`;
  } catch {
    return "A scheduled live session is about to start.";
  }
};

const processDueLiveSchedules = async () => {
  const now = new Date();
  const dueSchedules = await LiveSchedule.find({
    status: "scheduled",
    notifiedAt: null,
    scheduledAt: { $lte: now },
  })
    .select("_id")
    .lean();

  let processed = 0;

  for (const due of dueSchedules) {
    const locked = await LiveSchedule.findOneAndUpdate(
      {
        _id: due._id,
        status: "scheduled",
        notifiedAt: null,
      },
      {
        $set: {
          status: "notifying",
          lastError: "",
        },
      },
      { new: true }
    );

    if (!locked) continue;

    try {
      const hostUser = await getHostUser(locked.hostUserId);
      const pushResult = await sendFavoriteLiveNotification({
        hostUserId: locked.hostUserId,
        title: `${hostUser?.name || "Host"} scheduled a live session`,
        body: `${locked.title} • ${formatScheduleBody(locked)}`,
        data: {
          type: "SCHEDULED_LIVE",
          hostUserId: String(locked.hostUserId),
          scheduleId: String(locked._id),
          scheduledAt: locked.scheduledAt.toISOString(),
          title: locked.title,
        },
      });

      await LiveSchedule.updateOne(
        { _id: locked._id },
        {
          $set: {
            status: "notified",
            notifiedAt: new Date(),
            followerCount: pushResult.followerCount,
            sentTokenCount: pushResult.sentTokenCount,
            failureCount: pushResult.failureCount,
            lastError: "",
          },
        }
      );
      processed += 1;
    } catch (error) {
      await LiveSchedule.updateOne(
        { _id: locked._id },
        {
          $set: {
            status: "scheduled",
            lastError: error.message || "Failed to send scheduled live notification",
          },
        }
      );
      console.error("processDueLiveSchedules error:", error);
    }
  }

  return processed;
};

module.exports = {
  cancelScheduleForHost,
  createScheduleForHost,
  listSchedulesForHost,
  processDueLiveSchedules,
};
