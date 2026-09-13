const dayjs = require("dayjs");
const mongoose = require("mongoose");

const HostMission = require("./hostMission.model");
const HostMissionClaim = require("./hostMissionClaim.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const WorkSession = require("../salary/workSession.model");

const MISSION_TIMEZONE_OFFSET_MINUTES = Number(
  process.env.SALARY_TIMEZONE_OFFSET_MINUTES || 360
);
const TIMEZONE_OFFSET_MS = MISSION_TIMEZONE_OFFSET_MINUTES * 60 * 1000;
const MISSION_WALLET_TYPE = 26;

const DEFAULT_MISSIONS = [
  {
    code: "daily_go_live_60m",
    title: "Go Live for 60 Minutes",
    description: "Stay live for at least 60 minutes today.",
    periodType: "DAILY",
    metricType: "LIVE_MINUTES",
    targetValue: 60,
    rewardRCoin: 50,
    sortOrder: 1,
  },
  {
    code: "weekly_live_15h",
    title: "Live 15 Hours This Week",
    description: "Complete 15 total live hours in the current week.",
    periodType: "WEEKLY",
    metricType: "LIVE_HOURS",
    targetValue: 15,
    rewardRCoin: 200,
    sortOrder: 2,
  },
  {
    code: "weekly_earn_50000",
    title: "Earn 50,000 rCoins This Week",
    description: "Collect 50,000 rCoins from gifts in the current week.",
    periodType: "WEEKLY",
    metricType: "GIFT_RCOIN",
    targetValue: 50000,
    rewardRCoin: 500,
    sortOrder: 3,
  },
];

const shiftLocal = (date) => new Date(date.getTime() + TIMEZONE_OFFSET_MS);

const toLocalDateKey = (date) => shiftLocal(date).toISOString().slice(0, 10);

const toUtcFromLocalParts = (year, month, day) =>
  new Date(Date.UTC(year, month, day) - TIMEZONE_OFFSET_MS);

const getDailyWindow = (now = new Date()) => {
  const local = shiftLocal(now);
  const start = toUtcFromLocalParts(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate()
  );
  const end = toUtcFromLocalParts(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate() + 1
  );

  return {
    start,
    end,
    periodKey: toLocalDateKey(now),
  };
};

const getWeeklyWindow = (now = new Date()) => {
  const local = shiftLocal(now);
  const weekday = local.getUTCDay();
  const diffToMonday = (weekday + 6) % 7;
  const mondayDate = local.getUTCDate() - diffToMonday;

  const start = toUtcFromLocalParts(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    mondayDate
  );
  const end = toUtcFromLocalParts(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    mondayDate + 7
  );

  return {
    start,
    end,
    periodKey: `${toLocalDateKey(start)}__${toLocalDateKey(
      new Date(end.getTime() - 1)
    )}`,
  };
};

const getWindowForPeriod = (periodType, now = new Date()) =>
  periodType === "DAILY" ? getDailyWindow(now) : getWeeklyWindow(now);

const sumSessionSeconds = async (userId, start, end) => {
  const sessions = await WorkSession.find({
    user: userId,
    startedAt: { $lt: end },
    $or: [{ endedAt: { $gt: start } }, { status: "ACTIVE" }],
  })
    .select("startedAt endedAt status")
    .lean();

  return sessions.reduce((total, session) => {
    const sessionStart = new Date(session.startedAt);
    const sessionEnd =
      session.status === "ACTIVE" || !session.endedAt
        ? new Date()
        : new Date(session.endedAt);
    const overlapStart = Math.max(sessionStart.getTime(), start.getTime());
    const overlapEnd = Math.min(sessionEnd.getTime(), end.getTime());

    return overlapEnd > overlapStart
      ? total + Math.floor((overlapEnd - overlapStart) / 1000)
      : total;
  }, 0);
};

const sumGiftIncome = async (userId, start, end) => {
  const result = await Wallet.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: 0,
        isIncome: true,
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: { $ifNull: ["$rCoin", 0] } },
      },
    },
  ]);

  return Number(result[0]?.total || 0);
};

const toMetricValue = async (userId, mission, window) => {
  if (mission.metricType === "GIFT_RCOIN") {
    return sumGiftIncome(userId, window.start, window.end);
  }

  const totalSeconds = await sumSessionSeconds(userId, window.start, window.end);
  if (mission.metricType === "LIVE_MINUTES") {
    return Number((totalSeconds / 60).toFixed(2));
  }

  return Number((totalSeconds / 3600).toFixed(2));
};

const ensureDefaultMissions = async () => {
  await HostMission.bulkWrite(
    DEFAULT_MISSIONS.map((mission) => ({
      updateOne: {
        filter: { code: mission.code },
        update: {
          $set: mission,
          $setOnInsert: { enabled: true },
        },
        upsert: true,
      },
    }))
  );
};

const getHostUser = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) return null;
  return User.findOne({ _id: userId, isHost: true, isBlock: false })
    .select("_id name username uniqueId image rCoin")
    .lean();
};

const buildMissionStatus = async (userId, mission, claimMap) => {
  const window = getWindowForPeriod(mission.periodType);
  const currentValue = await toMetricValue(userId, mission, window);
  const targetValue = Number(mission.targetValue || 0);
  const claimed = claimMap.has(`${mission.code}__${window.periodKey}`);
  const progressPercent =
    targetValue > 0
      ? Math.min(100, Number(((currentValue / targetValue) * 100).toFixed(2)))
      : 0;

  return {
    id: mission._id,
    code: mission.code,
    title: mission.title,
    description: mission.description,
    periodType: mission.periodType,
    metricType: mission.metricType,
    targetValue,
    currentValue,
    progressPercent,
    rewardRCoin: Number(mission.rewardRCoin || 0),
    claimable: !claimed && currentValue >= targetValue,
    claimed,
    enabled: mission.enabled !== false,
    periodKey: window.periodKey,
    periodStart: window.start,
    periodEnd: window.end,
  };
};

const getMissionStatus = async (userId) => {
  await ensureDefaultMissions();

  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const missions = await HostMission.find({ enabled: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const claims = await HostMissionClaim.find({
    user: hostUser._id,
    missionCode: { $in: missions.map((mission) => mission.code) },
  })
    .select("missionCode periodKey")
    .lean();

  const claimMap = new Set(
    claims.map((claim) => `${claim.missionCode}__${claim.periodKey}`)
  );

  const rows = await Promise.all(
    missions.map((mission) => buildMissionStatus(hostUser._id, mission, claimMap))
  );

  return {
    user: hostUser,
    missions: rows,
    summary: {
      total: rows.length,
      claimable: rows.filter((row) => row.claimable).length,
      claimed: rows.filter((row) => row.claimed).length,
    },
  };
};

const claimMissionReward = async (userId, missionCode) => {
  await ensureDefaultMissions();

  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const mission = await HostMission.findOne({ code: missionCode, enabled: true });
  if (!mission) {
    const error = new Error("Mission not found");
    error.statusCode = 404;
    throw error;
  }

  const window = getWindowForPeriod(mission.periodType);
  const currentValue = await toMetricValue(hostUser._id, mission, window);
  if (currentValue < mission.targetValue) {
    const error = new Error("Mission target is not completed yet");
    error.statusCode = 400;
    throw error;
  }

  let createdClaim = null;
  try {
    createdClaim = await HostMissionClaim.create({
      user: hostUser._id,
      mission: mission._id,
      missionCode: mission.code,
      periodType: mission.periodType,
      periodKey: window.periodKey,
      progressValue: currentValue,
      rewardRCoin: mission.rewardRCoin,
      claimedAt: new Date(),
    });
  } catch (error) {
    if (error?.code === 11000) {
      const duplicate = new Error("Mission reward already claimed for this period");
      duplicate.statusCode = 409;
      throw duplicate;
    }
    throw error;
  }

  let updatedUser;
  try {
    updatedUser = await User.findByIdAndUpdate(
      hostUser._id,
      { $inc: { rCoin: Number(mission.rewardRCoin || 0) } },
      { new: true }
    )
      .select("_id name username uniqueId image rCoin diamond isHost")
      .lean();

    await Wallet.create({
      userId: hostUser._id,
      rCoin: Number(mission.rewardRCoin || 0),
      type: MISSION_WALLET_TYPE,
      isIncome: true,
      date: dayjs().format("YYYY-MM-DD, HH:mm:ss"),
    });
  } catch (error) {
    if (updatedUser?._id) {
      await User.updateOne(
        { _id: hostUser._id },
        { $inc: { rCoin: -Number(mission.rewardRCoin || 0) } }
      );
    }
    if (createdClaim?._id) {
      await HostMissionClaim.deleteOne({ _id: createdClaim._id });
    }
    throw error;
  }

  return {
    user: updatedUser,
    mission: {
      code: mission.code,
      title: mission.title,
      rewardRCoin: Number(mission.rewardRCoin || 0),
      progressValue: currentValue,
      periodKey: window.periodKey,
    },
  };
};

module.exports = {
  MISSION_WALLET_TYPE,
  claimMissionReward,
  ensureDefaultMissions,
  getMissionStatus,
};
