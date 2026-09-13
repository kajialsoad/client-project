const User = require("../user/user.model");

const STEALTH_DISPLAY_NAME = "Mysterious VIP";

const hasActiveVip = (user) => Boolean(user?.isVIP && user?.plan?.planId);

const clearStealthFlags = async (user) => {
  if (!user) return user;
  if (user.isStealth || user.hideWallet) {
    user.isStealth = false;
    user.hideWallet = false;
    await user.save();
  }
  return user;
};

const getStealthStatus = async (userId) => {
  const user = await User.findById(userId).select("isVIP isStealth hideWallet plan name image");
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const vip = hasActiveVip(user);
  if (!vip) {
    await clearStealthFlags(user);
  }

  return {
    userId: String(user._id),
    isVIP: vip,
    requiresVip: !vip,
    isStealth: vip && Boolean(user.isStealth),
    hideWallet: vip && Boolean(user.hideWallet),
    displayName: STEALTH_DISPLAY_NAME,
    message: vip
      ? "Stealth Mode is available with your VIP package"
      : "Buy a VIP premium package to use Stealth Mode",
  };
};

const updateStealthSettings = async (userId, payload = {}) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (!hasActiveVip(user)) {
    await clearStealthFlags(user);
    const error = new Error("Buy a VIP premium package to use Stealth Mode");
    error.statusCode = 403;
    throw error;
  }

  if (payload.isStealth !== undefined) {
    user.isStealth = Boolean(payload.isStealth);
  }
  if (payload.hideWallet !== undefined) {
    user.hideWallet = Boolean(payload.hideWallet);
  }
  await user.save();

  return getStealthStatus(userId);
};

const applyStealthToJoin = (user, payload = {}, isRoomHost = false) => {
  const next = { ...payload };
  if (isRoomHost || !hasActiveVip(user) || !user?.isStealth) {
    next.isStealth = false;
    return next;
  }

  next.name = STEALTH_DISPLAY_NAME;
  next.userName = STEALTH_DISPLAY_NAME;
  next.image = "";
  next.avatarFrame = "";
  next.entrySvga = "";
  next.isStealth = true;
  return next;
};

module.exports = {
  STEALTH_DISPLAY_NAME,
  applyStealthToJoin,
  clearStealthFlags,
  getStealthStatus,
  hasActiveVip,
  updateStealthSettings,
};
