const Invite = require("./invite.model");
const ShareRecord = require("../share/share.model");
const ReferralSetting = require("../referralSetting/referralSetting.model");
const Block = require("../block/block.model");

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const getSettings = async () => {
  let settings = await ReferralSetting.findOne();
  if (!settings) {
    settings = await ReferralSetting.create({
      isEnabled: true,
      milestoneRewards: [
        { count: 1, coinReward: 100, diamondReward: 0, title: "Invite 1 Friend" },
        { count: 5, coinReward: 500, diamondReward: 0, title: "Invite 5 Friends" },
        { count: 10, coinReward: 1500, diamondReward: 50, badgeReward: "VIP Supporter", title: "Invite 10 Friends + Badge" },
      ],
      dailyInviteLimit: 50,
      hourlyInviteLimit: 15,
      preventSameDevice: true,
      preventSameIp: true,
      requireMinActiveMinutes: 5,
    });
  }
  return settings;
};

const normalizePhone = (phone) => {
  if (!phone) return "";
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
};

const normalizeIp = (ip) => {
  if (!ip) return "";
  return String(ip)
    .replace("::ffff:", "")
    .split(",")[0]
    .trim();
};

const countRecentSends = async (senderId, since, kind) => {
  const filter = { sender: senderId, createdAt: { $gte: since } };
  if (kind === "share") {
    filter.shareChannel = { $in: ["in_app_chat", "room_member", "my_story", "contacts"] };
    return ShareRecord.countDocuments(filter);
  }
  return Invite.countDocuments(filter);
};

const assertRateLimit = async (senderId, kind = "invite") => {
  const settings = await getSettings();
  if (!settings.isEnabled) {
    return { ok: false, message: "Referral program is currently disabled", settings };
  }

  const now = Date.now();
  const hourlyLimit = Number(settings.hourlyInviteLimit) || 0;
  const dailyLimit = Number(settings.dailyInviteLimit) || 0;

  if (hourlyLimit > 0) {
    const hourlyCount = await countRecentSends(senderId, new Date(now - HOUR_MS), kind);
    if (hourlyCount >= hourlyLimit) {
      return { ok: false, message: "Hourly invite limit exceeded", settings };
    }
  }

  if (dailyLimit > 0) {
    const dailyCount = await countRecentSends(senderId, new Date(now - DAY_MS), kind);
    if (dailyCount >= dailyLimit) {
      return { ok: false, message: "Daily invite limit exceeded", settings };
    }
  }

  return { ok: true, settings };
};

const findExistingInvite = async ({ senderId, receiverId, receiverPhone }) => {
  const query = { sender: senderId, $or: [] };

  if (receiverId) {
    query.$or.push({ receiver: receiverId });
  }

  const normalized = normalizePhone(receiverPhone);
  if (normalized) {
    query.$or.push({ receiverPhone: normalized });
  }

  if (query.$or.length === 0) {
    return null;
  }

  return Invite.findOne(query).select("_id status receiverPhone").lean();
};

const assertNotBlocked = async (senderId, receiverId) => {
  if (!senderId || !receiverId) {
    return { ok: true };
  }

  const blocked = await Block.findOne({
    $or: [
      { userId: senderId, toUserId: receiverId },
      { userId: receiverId, toUserId: senderId },
    ],
  })
    .select("_id")
    .lean();

  if (blocked) {
    return { ok: false, message: "You cannot invite a blocked user" };
  }

  return { ok: true };
};

const assertSendAllowed = async ({ senderId, receiverId, receiverPhone, kind = "invite" }) => {
  const rate = await assertRateLimit(senderId, kind);
  if (!rate.ok) {
    return rate;
  }

  const existing = await findExistingInvite({ senderId, receiverId, receiverPhone });
  if (existing) {
    return { ok: false, message: "Already Invited", settings: rate.settings };
  }

  const blockCheck = await assertNotBlocked(senderId, receiverId);
  if (!blockCheck.ok) {
    return { ...blockCheck, settings: rate.settings };
  }

  return { ok: true, settings: rate.settings };
};

module.exports = {
  getSettings,
  normalizePhone,
  normalizeIp,
  assertRateLimit,
  findExistingInvite,
  assertNotBlocked,
  assertSendAllowed,
};
