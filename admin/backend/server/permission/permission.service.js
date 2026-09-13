const User = require("../user/user.model");
const Setting = require("../setting/setting.model");

const flag = (value, fallback = true) =>
  value === undefined || value === null ? fallback : Boolean(value);

const loadSetting = async () => {
  if (typeof settingJSON !== "undefined" && settingJSON) return settingJSON;
  return Setting.findOne().lean();
};

const resolvePermissions = (user, setting) => {
  const blocked = Boolean(user?.isBlock);
  const giftEnabled = setting?.giftEnabled !== false;
  const liveEnabled = setting?.isLiveEnabled !== false;
  const userCanSendGift = flag(user?.canSendGift, true);
  const userCanGoLive = flag(user?.canGoLive, true);
  const enableToLive = flag(user?.enableToLive, true);
  const levelLive = user?.level?.accessibleFunction?.liveStreaming !== false;
  const host = Boolean(user?.isHost);

  const canSendGift = !blocked && giftEnabled && userCanSendGift;
  const canGoLive =
    !blocked &&
    liveEnabled &&
    userCanGoLive &&
    levelLive &&
    (host || enableToLive);

  return {
    canSendGift,
    canGoLive,
    isHost: host,
    isBlock: blocked,
    giftEnabled,
    liveEnabled,
    userCanSendGift,
    userCanGoLive,
    enableToLive,
    levelLiveStreaming: levelLive,
  };
};

const getUserPermissions = async (userId) => {
  const [user, setting] = await Promise.all([
    User.findById(userId)
      .select("isHost isBlock canSendGift canGoLive enableToLive level name uniqueId")
      .populate("level", "name accessibleFunction")
      .lean(),
    loadSetting(),
  ]);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return {
    userId: String(user._id),
    ...resolvePermissions(user, setting),
  };
};

const assertCanSendGift = async (userId) => {
  const permissions = await getUserPermissions(userId);
  if (!permissions.canSendGift) {
    const error = new Error("Gift sending is disabled for this account");
    error.statusCode = 403;
    throw error;
  }
  return permissions;
};

const assertCanGoLive = async (userId) => {
  const permissions = await getUserPermissions(userId);
  if (!permissions.canGoLive) {
    const error = new Error("Live streaming is disabled for this account");
    error.statusCode = 403;
    throw error;
  }
  return permissions;
};

module.exports = {
  assertCanGoLive,
  assertCanSendGift,
  getUserPermissions,
  resolvePermissions,
};
