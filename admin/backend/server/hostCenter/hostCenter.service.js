const mongoose = require("mongoose");

const User = require("../user/user.model");
const LiveStreamingHistory = require("../liveStreamingHistory/liveStreamingHistory.model");
const Report = require("../report/report.model");
const WorkSession = require("../salary/workSession.model");

const getHostUser = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) return null;
  return User.findOne({ _id: userId, isHost: true, isBlock: false })
    .select("_id name username uniqueId image rCoin diamond followers following level hostAgency isBlock")
    .populate("level", "name coin image accessibleFunction")
    .populate("hostAgency", "name agencyCode mobile user")
    .lean();
};

const parseDurationHours = (duration) => {
  if (!duration || typeof duration !== "string") return 0;
  const parts = duration.split(":").map((part) => Number(part) || 0);
  if (parts.length < 3) return 0;
  return Number((parts[0] + parts[1] / 60 + parts[2] / 3600).toFixed(2));
};

const privilegeRoster = (levelNumber) => {
  const rows = [
    { min: 1, title: "Go Live", detail: "Start video and voice rooms" },
    { min: 5, title: "PK Battles", detail: "Challenge other hosts" },
    { min: 10, title: "Live Schedule", detail: "Notify followers in advance" },
    { min: 15, title: "Mission Chests", detail: "Weekly rCoin mission rewards" },
    { min: 25, title: "Priority Support", detail: "Faster agency / admin help" },
  ];
  return rows.map((row) => ({
    ...row,
    unlocked: levelNumber >= row.min,
  }));
};

const parseLevelNumber = (level) => {
  const name = String(level?.name || "");
  const match = name.match(/(\d+)/);
  if (match) return Number(match[1]);
  const coin = Number(level?.coin || 0);
  if (coin >= 500000) return 30;
  if (coin >= 100000) return 20;
  if (coin >= 20000) return 10;
  return coin > 0 ? 5 : 1;
};

const getViewerAnalytics = async (userId) => {
  const sessions = await LiveStreamingHistory.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const peakViewers = sessions.reduce((max, item) => Math.max(max, Number(item.user || 0)), 0);
  const followersGained = sessions.reduce((sum, item) => sum + Number(item.fans || 0), 0);
  const comments = sessions.reduce((sum, item) => sum + Number(item.comments || 0), 0);
  const gifts = sessions.reduce((sum, item) => sum + Number(item.gifts || 0), 0);
  const totalHours = sessions.reduce((sum, item) => sum + parseDurationHours(item.duration), 0);
  const avgWatchHours = sessions.length ? Number((totalHours / sessions.length).toFixed(2)) : 0;

  return {
    sessionCount: sessions.length,
    peakViewers,
    followersGained,
    comments,
    gifts,
    avgWatchHours,
    recentSessions: sessions.slice(0, 5).map((item) => ({
      id: item._id,
      startTime: item.startTime || item.createdAt,
      viewers: Number(item.user || 0),
      fans: Number(item.fans || 0),
      gifts: Number(item.gifts || 0),
      rCoin: Number(item.rCoin || 0),
      duration: item.duration || "00:00:00",
      audio: Boolean(item.audio),
    })),
  };
};

const getAccountHealth = async (user) => {
  const reportCount = await Report.countDocuments({ toUserId: user._id });
  const standing = user.isBlock
    ? "BLOCKED"
    : reportCount >= 5
      ? "UNDER_REVIEW"
      : reportCount > 0
        ? "WATCH"
        : "GOOD";

  return {
    standing,
    isBlock: Boolean(user.isBlock),
    reportCount,
    trustScore: Math.max(0, 100 - reportCount * 10),
    guidelines: [
      "No adult or violent content during live",
      "Do not ask users for off-platform payments",
      "PK scores must come from real gifts only",
      "Repeated reports can pause live access",
    ],
  };
};

const getHostLevel = async (user) => {
  const sessions = await WorkSession.find({ user: user._id }).select("durationSeconds status startedAt endedAt").lean();
  const totalSeconds = sessions.reduce((sum, session) => {
    if (session.status === "ACTIVE" || !session.endedAt) {
      return sum + Math.max(0, Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000));
    }
    return sum + Number(session.durationSeconds || 0);
  }, 0);

  const levelNumber = parseLevelNumber(user.level);
  return {
    levelName: user.level?.name || `Level ${levelNumber}`,
    levelNumber,
    coin: Number(user.level?.coin || 0),
    image: user.level?.image || "",
    totalLiveHours: Number((totalSeconds / 3600).toFixed(2)),
    privileges: privilegeRoster(levelNumber),
  };
};

const getAgencyContact = (user) => {
  const agency = user.hostAgency;
  if (!agency) {
    return {
      linked: false,
      name: "",
      agencyCode: "",
      mobile: "",
    };
  }
  return {
    linked: true,
    name: agency.name || "",
    agencyCode: agency.agencyCode || "",
    mobile: agency.mobile || "",
    agencyId: agency._id,
  };
};

const getHostHub = async (userId) => {
  const hostUser = await getHostUser(userId);
  if (!hostUser) {
    const error = new Error("Host user not found");
    error.statusCode = 404;
    throw error;
  }

  const [viewers, health, level] = await Promise.all([
    getViewerAnalytics(hostUser._id),
    getAccountHealth(hostUser),
    getHostLevel(hostUser),
  ]);

  return {
    user: {
      _id: hostUser._id,
      name: hostUser.name,
      uniqueId: hostUser.uniqueId,
      image: hostUser.image,
      rCoin: hostUser.rCoin,
      diamond: hostUser.diamond,
      followers: hostUser.followers,
    },
    level,
    viewers,
    health,
    agency: getAgencyContact(hostUser),
  };
};

module.exports = {
  getHostHub,
};
