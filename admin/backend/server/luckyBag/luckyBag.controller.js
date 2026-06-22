const LuckyBagSetting = require("../luckyBagSetting/luckyBagSetting.model");
const LuckyBag = require("./luckyBag.model");
const LuckyBagClaim = require("./luckyBagClaim.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const LiveUser = require("../liveUser/liveUser.model");
const fs = require("fs");
const { compressImage } = require("../../util/compressImage");
const { deleteFile } = require("../../util/deleteFile");
const { publicAssetWithCacheBuster } = require("../../util/assetUrl");

// Helper to get or create the single settings document
const getSettingsDoc = async () => {
  let setting = await LuckyBagSetting.findOne();
  if (!setting) {
    setting = new LuckyBagSetting();
    await setting.save();
  }
  return setting;
};

// Users who open the popup right when the countdown hits 0 can still
// claim during this grace window before coins are distributed.
// Short buffer at distribution time; main claim window is {@link getClaimWindowSeconds}.
const CLAIM_GRACE_SECONDS = 6;

const getClaimWindowSeconds = (bag) => {
  const duration = Number(bag?.duration) || 30;
  // After countdown ends, users (in-room + GO joiners) can claim for this long.
  return Math.max(duration, 30);
};

const getRemainingSeconds = (bag) => {
  if (!bag || bag.status !== "Active") return 0;
  const duration = Number(bag.duration) || 30;
  const createdAt = bag.createdAt ? new Date(bag.createdAt).getTime() : Date.now();
  const elapsed = Math.floor((Date.now() - createdAt) / 1000);
  return Math.max(0, duration - elapsed);
};

const getGraceRemainingSeconds = (bag) => {
  if (!bag || bag.status !== "Active") return 0;
  const duration = Number(bag.duration) || 30;
  const claimWindow = getClaimWindowSeconds(bag);
  const createdAt = bag.createdAt ? new Date(bag.createdAt).getTime() : Date.now();
  const elapsed = Math.floor((Date.now() - createdAt) / 1000);
  if (elapsed < duration) return 0;
  return Math.max(0, duration + claimWindow - elapsed);
};

exports.getClaimWindowSeconds = getClaimWindowSeconds;
exports.getGraceRemainingSeconds = getGraceRemainingSeconds;

/** Returns the active in-progress bag for a room, or null if none. */
const findInProgressLuckyBag = async (liveStreamingId) => {
  if (!liveStreamingId) return null;
  const bag = await LuckyBag.findOne({ liveStreamingId, status: "Active" }).sort({ createdAt: -1 });
  if (!bag) return null;
  const remainingSeconds = getRemainingSeconds(bag);
  const graceRemainingSeconds = getGraceRemainingSeconds(bag);
  if (remainingSeconds <= 0 && graceRemainingSeconds <= 0) return null;
  return bag;
};

exports.findInProgressLuckyBag = findInProgressLuckyBag;

const LUCKY_BAG_ALREADY_IN_PROGRESS_MSG =
  "A Lucky Bag is already in progress in this room. Please wait until it finishes.";

exports.LUCKY_BAG_ALREADY_IN_PROGRESS_MSG = LUCKY_BAG_ALREADY_IN_PROGRESS_MSG;

const buildLuckyBagCreatedPayload = (bag, creator) => {
  const remainingSeconds = getRemainingSeconds(bag);
  const creatorId = bag.creatorId?._id?.toString?.() || bag.creatorId?.toString?.() || String(bag.creatorId || "");
  return {
    _id: bag._id.toString(),
    creatorId,
    creatorName: bag.creatorName || creator?.name || "",
    creatorAvatar: creator?.image || "",
    luckyBagId: bag._id.toString(),
    creatorImage: creator?.image || "",
    totalValue: bag.totalValue,
    recipientsCount: bag.recipientsCount,
    claimedCount: bag.claimedCount || 0,
    message: bag.message || "",
    duration: bag.duration,
    remainingSeconds,
    graceRemainingSeconds: getGraceRemainingSeconds(bag),
    // Full claim window (seconds) that opens once the countdown reaches 0.
    // Clients use this so the popup's grace timer matches the server instead
    // of relying on a hardcoded fallback.
    claimWindowSeconds: getClaimWindowSeconds(bag),
  };
};

exports.getRemainingSeconds = getRemainingSeconds;
exports.buildLuckyBagCreatedPayload = buildLuckyBagCreatedPayload;

const formatLuckyBagSettingForClient = (setting) => {
  if (!setting) return setting;
  const version = setting.updatedAt || setting.createdAt || Date.now();
  const plain = typeof setting.toObject === "function" ? setting.toObject() : { ...setting };
  return {
    ...plain,
    bannerUrl: publicAssetWithCacheBuster(plain.bannerUrl, version),
    audioUrl: publicAssetWithCacheBuster(plain.audioUrl, version),
  };
};

exports.formatLuckyBagSettingForClient = formatLuckyBagSettingForClient;

exports.syncActiveLuckyBagToSocket = async (socket, liveStreamingId, userId) => {
  if (!socket || !liveStreamingId) return;
  const bag = await LuckyBag.findOne({ liveStreamingId, status: "Active" }).sort({ createdAt: -1 });
  if (!bag) return;

  const remainingSeconds = getRemainingSeconds(bag);
  const graceRemainingSeconds = getGraceRemainingSeconds(bag);
  if (remainingSeconds <= 0 && graceRemainingSeconds <= 0) return;

  if (userId) {
    const existing = await LuckyBagClaim.findOne({ luckyBagId: bag._id, userId });
    if (existing) return;
  }

  const creator = await User.findById(bag.creatorId);
  const payload = buildLuckyBagCreatedPayload(bag, creator);
  payload.alreadyClaimed = false;
  socket.emit("luckyBagCreated", payload);
};

// ── GET ACTIVE LUCKY BAG FOR ROOM (late join sync) ───────────────
exports.activeGet = async (req, res) => {
  try {
    const { liveStreamingId, userId } = req.query;
    if (!liveStreamingId) {
      return res.status(200).json({ status: false, message: "liveStreamingId is required." });
    }

    const bag = await LuckyBag.findOne({ liveStreamingId, status: "Active" }).sort({ createdAt: -1 });
    if (!bag) {
      return res.status(200).json({ status: true, message: "No active Lucky Bag.", data: null });
    }

    const remainingSeconds = getRemainingSeconds(bag);
    const graceRemainingSeconds = getGraceRemainingSeconds(bag);
    if (remainingSeconds <= 0 && graceRemainingSeconds <= 0) {
      return res.status(200).json({ status: true, message: "Lucky Bag expired.", data: null });
    }

    let alreadyClaimed = false;
    if (userId) {
      const existing = await LuckyBagClaim.findOne({ luckyBagId: bag._id, userId });
      alreadyClaimed = !!existing;
    }

    const creator = await User.findById(bag.creatorId);
    const payload = buildLuckyBagCreatedPayload(bag, creator);
    payload.alreadyClaimed = alreadyClaimed;
    payload.graceRemainingSeconds = graceRemainingSeconds;

    return res.status(200).json({ status: true, message: "Success!!", data: payload });
  } catch (error) {
    console.error("activeGet error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET SETTINGS ────────────────────────────────────────────────
exports.settingsGet = async (req, res) => {
  try {
    const setting = await getSettingsDoc();
    return res.status(200).json({ status: true, message: "Success!!", data: setting });
  } catch (error) {
    console.error("settingsGet error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── UPDATE SETTINGS ─────────────────────────────────────────────
exports.settingsUpdate = async (req, res) => {
  try {
    const { isEnabled, minCoins, maxCoins, minRecipients, maxRecipients, durations, adminTax, coinSlabs, recipientSlabs, durationSlabs } = req.body;
    const setting = await getSettingsDoc();

    setting.isEnabled = isEnabled !== undefined ? isEnabled : setting.isEnabled;
    setting.minCoins = minCoins !== undefined ? Number(minCoins) : setting.minCoins;
    setting.maxCoins = maxCoins !== undefined ? Number(maxCoins) : setting.maxCoins;
    setting.minRecipients = minRecipients !== undefined ? Number(minRecipients) : setting.minRecipients;
    setting.maxRecipients = maxRecipients !== undefined ? Number(maxRecipients) : setting.maxRecipients;
    setting.durations = Array.isArray(durations) ? durations.map(Number) : setting.durations;
    setting.coinSlabs = Array.isArray(coinSlabs) ? coinSlabs.map(Number).sort((a, b) => a - b) : setting.coinSlabs;
    
    if (Array.isArray(recipientSlabs) && Array.isArray(durationSlabs) && recipientSlabs.length === durationSlabs.length) {
      const zipped = recipientSlabs.map((r, i) => ({ recipient: Number(r), duration: Number(durationSlabs[i]) }));
      zipped.sort((a, b) => a.recipient - b.recipient);
      setting.recipientSlabs = zipped.map(z => z.recipient);
      setting.durationSlabs = zipped.map(z => z.duration);
    } else {
      if (Array.isArray(recipientSlabs)) {
        setting.recipientSlabs = recipientSlabs.map(Number).sort((a, b) => a - b);
      }
      if (Array.isArray(durationSlabs)) {
        setting.durationSlabs = durationSlabs.map(Number);
      }
    }
    
    setting.adminTax = adminTax !== undefined ? Number(adminTax) : setting.adminTax;

    await setting.save();
    return res.status(200).json({ status: true, message: "Settings updated successfully!", data: setting });
  } catch (error) {
    console.error("settingsUpdate error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── UPDATE BANNER & BROADCAST CONFIG ────────────────────────────
exports.bannerUpdate = async (req, res) => {
  try {
    const { bannerDuration, minCoinsForBroadcast, textTemplate } = req.body;
    const setting = await getSettingsDoc();

    setting.bannerDuration = bannerDuration !== undefined ? Number(bannerDuration) : setting.bannerDuration;
    setting.minCoinsForBroadcast = minCoinsForBroadcast !== undefined ? Number(minCoinsForBroadcast) : setting.minCoinsForBroadcast;
    setting.textTemplate = textTemplate !== undefined ? textTemplate : setting.textTemplate;

    if (req.files) {
      if (req.files.banner && req.files.banner[0]) {
        // delete old banner if it exists
        if (setting.bannerUrl && fs.existsSync(setting.bannerUrl)) {
          try { fs.unlinkSync(setting.bannerUrl); } catch (e) {}
        }
        // only compress if it is not an SVGA file
        const file = req.files.banner[0];
        if (file.mimetype.startsWith("image/") && !file.originalname.endsWith(".svga")) {
          compressImage(file);
        }
        setting.bannerUrl = file.path;
      }

      if (req.files.audio && req.files.audio[0]) {
        // delete old audio if it exists
        if (setting.audioUrl && fs.existsSync(setting.audioUrl)) {
          try { fs.unlinkSync(setting.audioUrl); } catch (e) {}
        }
        setting.audioUrl = req.files.audio[0].path;
      }
    }

    await setting.save();
    return res.status(200).json({
      status: true,
      message: "Banner configuration updated successfully!",
      data: formatLuckyBagSettingForClient(setting),
    });
  } catch (error) {
    console.error("bannerUpdate error:", error);
    // Cleanup uploaded files on error
    if (req.files) {
      if (req.files.banner && req.files.banner[0]) deleteFile(req.files.banner[0]);
      if (req.files.audio && req.files.audio[0]) deleteFile(req.files.audio[0]);
    }
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET BANNER CONFIG ───────────────────────────────────────────
exports.bannerGet = async (req, res) => {
  try {
    const setting = await getSettingsDoc();
    return res.status(200).json({
      status: true,
      message: "Success!!",
      data: formatLuckyBagSettingForClient(setting),
    });
  } catch (error) {
    console.error("bannerGet error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET LUCKY BAG HISTORY (ACTIVITY LOGS) ───────────────────────
exports.history = async (req, res) => {
  try {
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const skip = (page - 1) * limit;

    const total = await LuckyBag.countDocuments({});
    const bags = await LuckyBag.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.status(200).json({ status: true, message: "Success!!", total, data: bags });
  } catch (error) {
    console.error("history error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET LUCKY BAG WINNERS & CLAIM DETAILS ───────────────────────
exports.details = async (req, res) => {
  try {
    const { luckyBagId } = req.query;
    if (!luckyBagId) {
      return res.status(200).json({ status: false, message: "Lucky Bag ID is required." });
    }

    const bag = await LuckyBag.findById(luckyBagId).lean();
    if (!bag) {
      return res.status(200).json({ status: false, message: "Lucky Bag not found." });
    }

    const claims = await LuckyBagClaim.find({ luckyBagId }).sort({ createdAt: 1 }).lean();

    const winners = claims
      .filter((c) => c.success && c.coins > 0)
      .map((c) => ({
        userId: c.userId.toString(),
        uid: c.uid,
        name: c.name,
        coins: c.coins,
        claimedAt: c.createdAt,
      }));

    const participants = claims.map((c) => ({
      uid: c.uid,
      name: c.name,
      clickedAt: c.createdAt,
      success: c.success,
    }));

    return res.status(200).json({
      status: true,
      message: "Success!!",
      data: {
        _id: bag._id,
        creatorId: bag.creatorId,
        creatorName: bag.creatorName,
        creatorUid: bag.creatorUid,
        roomName: bag.roomName,
        roomId: bag.roomId,
        totalValue: bag.totalValue,
        recipientsCount: bag.recipientsCount,
        claimedCount: bag.claimedCount,
        distributionType: bag.distributionType,
        status: bag.status,
        message: bag.message,
        createdAt: bag.createdAt,
        refundAmount: bag.refundAmount,
        refundTxId: bag.refundTxId,
        winners,
        participants,
      },
    });
  } catch (error) {
    console.error("details error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── FORCE EXPIRE / CANCEL LUCKY BAG (ADMIN ACTION) ──────────────
exports.expire = async (req, res) => {
  try {
    const { luckyBagId } = req.query;
    if (!luckyBagId) {
      return res.status(200).json({ status: false, message: "Lucky Bag ID is required." });
    }

    const bag = await LuckyBag.findById(luckyBagId);
    if (!bag) {
      return res.status(200).json({ status: false, message: "Lucky Bag not found." });
    }

    if (bag.status !== "Active") {
      return res.status(200).json({ status: false, message: `Lucky Bag is already ${bag.status}.` });
    }

    // Force expire logic (triggered from admin panel)
    // 1. Mark status as expired / refunded
    // 2. Distribute coins to users who claimed so far
    // 3. Refund the remainder to the creator
    const claims = await LuckyBagClaim.find({ luckyBagId, success: true });
    
    // Process claimants wallets & balances if they clicked during Active status
    for (const claim of claims) {
      const user = await User.findById(claim.userId);
      if (user) {
        user.diamond += claim.coins;
        await user.save();

        // Transaction Type 24: Lucky Bag Claim (isIncome: true)
        const wallet = new Wallet({
          userId: user._id,
          diamond: claim.coins,
          type: 24,
          isIncome: true,
          otherUserId: bag.creatorId,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        });
        await wallet.save();
      }
    }

    // Refund the remaining splits to the creator
    const totalDistributed = claims.reduce((acc, c) => acc + c.coins, 0);
    const adminTaxFee = bag.adminTaxAmount;
    
    // Remaining distributed value + adminTaxAmount portion of unclaimed splits
    const unclaimedCount = bag.recipientsCount - bag.claimedCount;
    let refundAmount = 0;
    if (unclaimedCount > 0) {
      // Calculate pro-rata refund including the adminTax portion of the unclaimed splits
      // The creator spent totalValue diamonds.
      // Net value distributed to claimants was netValue (totalValue - adminTaxAmount).
      // If some splits were not claimed:
      // Refund = (netValue portion of unclaimed splits) + (adminTax fee portion of unclaimed splits)
      // Which is simply totalValue * (unclaimedCount / recipientsCount)
      refundAmount = Math.floor(bag.totalValue * (unclaimedCount / bag.recipientsCount));
    }

    if (refundAmount > 0) {
      const creator = await User.findById(bag.creatorId);
      if (creator) {
        creator.diamond += refundAmount;
        await creator.save();

        // Transaction Type 25: Lucky Bag Refund (isIncome: true)
        const wallet = new Wallet({
          userId: creator._id,
          diamond: refundAmount,
          type: 25,
          isIncome: true,
          otherUserId: null,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        });
        await wallet.save();
        bag.refundAmount = refundAmount;
        bag.refundTxId = wallet._id.toString();
      }
    }

    bag.status = unclaimedCount === bag.recipientsCount ? "Refunded" : "Distributed";
    await bag.save();

    // Trigger Socket.io result broadcast (if socket manager is configured)
    if (global.io) {
      const resultPayload = {
        luckyBagId: bag._id.toString(),
        status: bag.status,
        refundAmount: bag.refundAmount,
        creatorName: bag.creatorName || "",
        winners: claims.map(c => ({ userId: c.userId.toString(), uid: c.uid, name: c.name, coins: c.coins }))
      };
      global.io.in(bag.liveStreamingId).emit("luckyBagResult", resultPayload);
      const notifiedRooms = new Set();
      for (const claim of claims) {
        const winnerRoom = `globalRoom:${claim.userId}`;
        if (!notifiedRooms.has(winnerRoom)) {
          global.io.in(winnerRoom).emit("luckyBagResult", resultPayload);
          notifiedRooms.add(winnerRoom);
        }
      }
    }

    return res.status(200).json({ status: true, message: "Lucky Bag forced expired and refunded successfully!", data: bag });
  } catch (error) {
    console.error("expire error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// Local helper for pro-rata distribution after timeout
const processLuckyBagDistribution = async (luckyBagId) => {
  try {
    const bag = await LuckyBag.findById(luckyBagId);
    if (!bag || bag.status !== "Active") return;

    const claims = await LuckyBagClaim.find({ luckyBagId, success: true });

    // Process claimants' wallets & balances
    for (const claim of claims) {
      const user = await User.findById(claim.userId);
      if (user) {
        user.diamond += claim.coins;
        await user.save();

        // Transaction Type 24: Lucky Bag Claim (isIncome: true)
        const wallet = new Wallet({
          userId: user._id,
          diamond: claim.coins,
          type: 24,
          isIncome: true,
          otherUserId: bag.creatorId,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        });
        await wallet.save();
      }
    }

    // Refund the remaining splits to the creator
    const unclaimedCount = bag.recipientsCount - bag.claimedCount;
    let refundAmount = 0;
    if (unclaimedCount > 0) {
      refundAmount = Math.floor(bag.totalValue * (unclaimedCount / bag.recipientsCount));
    }

    if (refundAmount > 0) {
      const creator = await User.findById(bag.creatorId);
      if (creator) {
        creator.diamond += refundAmount;
        await creator.save();

        // Transaction Type 25: Lucky Bag Refund (isIncome: true)
        const wallet = new Wallet({
          userId: creator._id,
          diamond: refundAmount,
          type: 25,
          isIncome: true,
          otherUserId: null,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        });
        await wallet.save();
        bag.refundAmount = refundAmount;
        bag.refundTxId = wallet._id.toString();
      }
    }

    bag.status = unclaimedCount === bag.recipientsCount ? "Refunded" : "Distributed";
    await bag.save();

    // Trigger Socket.io result broadcast
    if (global.io) {
      const resultPayload = {
        luckyBagId: bag._id.toString(),
        status: bag.status,
        refundAmount: bag.refundAmount,
        creatorName: bag.creatorName || "",
        winners: claims.map(c => ({ userId: c.userId.toString(), uid: c.uid, name: c.name, coins: c.coins }))
      };
      global.io.in(bag.liveStreamingId).emit("luckyBagResult", resultPayload);
      const notifiedRooms = new Set();
      for (const claim of claims) {
        const winnerRoom = `globalRoom:${claim.userId}`;
        if (!notifiedRooms.has(winnerRoom)) {
          global.io.in(winnerRoom).emit("luckyBagResult", resultPayload);
          notifiedRooms.add(winnerRoom);
        }
      }
    }
    console.log(`Lucky Bag ${luckyBagId} distributed successfully.`);
  } catch (error) {
    console.error("Error in processLuckyBagDistribution:", error);
  }
};

// ── CREATE LUCKY BAG (HTTP API) ──────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { liveStreamingId, userId, totalValue, recipientsCount, message, distributionType, duration } = req.body;

    if (!liveStreamingId || !userId || !totalValue || !recipientsCount) {
      return res.status(200).json({ status: false, message: "Invalid lucky bag creation details." });
    }

    const setting = await LuckyBagSetting.findOne() || new LuckyBagSetting();
    if (!setting.isEnabled) {
      return res.status(200).json({ status: false, message: "Lucky Bag feature is currently disabled by Admin." });
    }

    // Check bounds
    if (totalValue < setting.minCoins || totalValue > setting.maxCoins) {
      return res.status(200).json({ status: false, message: `Coins must be between ${setting.minCoins} and ${setting.maxCoins}.` });
    }
    if (recipientsCount < setting.minRecipients || recipientsCount > setting.maxRecipients) {
      return res.status(200).json({ status: false, message: `Recipients must be between ${setting.minRecipients} and ${setting.maxRecipients}.` });
    }

    const creator = await User.findById(userId);
    if (!creator) {
      return res.status(200).json({ status: false, message: "User not found." });
    }
    if (creator.diamond < totalValue) {
      return res.status(200).json({ status: false, message: "Insufficient diamond balance." });
    }

    const liveUser = await LiveUser.findOne({ liveStreamingId });
    if (!liveUser) {
      return res.status(200).json({ status: false, message: "Room/Channel not found." });
    }

    const activeBag = await findInProgressLuckyBag(liveStreamingId);
    if (activeBag) {
      return res.status(200).json({
        status: false,
        alreadyInProgress: true,
        message: LUCKY_BAG_ALREADY_IN_PROGRESS_MSG,
        activeLuckyBagId: activeBag._id.toString(),
      });
    }

    // Calculate splits
    const taxRate = setting.adminTax || 0;
    const adminTaxAmount = Math.floor(totalValue * (taxRate / 100));
    const netValue = totalValue - adminTaxAmount;
    const splits = [];

    if (distributionType === "Random") {
      let remainingValue = netValue;
      let remainingRecipients = recipientsCount;
      for (let i = 0; i < recipientsCount - 1; i++) {
        const max = remainingValue - remainingRecipients + 1;
        const avg = Math.floor(remainingValue / remainingRecipients) * 2;
        const coins = Math.floor(Math.random() * (avg || 1)) + 1;
        const finalCoins = Math.min(coins, max);
        splits.push(finalCoins);
        remainingValue -= finalCoins;
        remainingRecipients--;
      }
      splits.push(remainingValue);
    } else {
      const base = Math.floor(netValue / recipientsCount);
      for (let i = 0; i < recipientsCount; i++) splits.push(base);
      const sum = splits.reduce((a, b) => a + b, 0);
      if (sum < netValue) splits[0] += (netValue - sum);
    }

    // Deduct balance
    creator.diamond -= totalValue;
    creator.spentCoin += totalValue;
    await creator.save();

    // Create LuckyBag document
    const bag = new LuckyBag({
      creatorId: creator._id,
      creatorName: creator.name || "",
      creatorUid: creator.uniqueId || creator.uid || "",
      roomId: liveUser._id,
      liveStreamingId,
      roomName: liveUser.roomName || "",
      roomWelcome: liveUser.roomWelcome || "",
      totalValue,
      recipientsCount,
      message: message || "",
      distributionType: distributionType || "Equal",
      duration: duration || 30,
      adminTaxAmount,
      netValue,
      splits,
      status: "Active"
    });
    await bag.save();

    // Save Wallet transaction
    const wallet = new Wallet({
      userId: creator._id,
      diamond: totalValue,
      type: 23, // Lucky Bag Create
      isIncome: false,
      otherUserId: null,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });
    await wallet.save();

    // Emit room notification to socket.io (both legacy and android client properties)
    if (global.io) {
      global.io.in(liveStreamingId).emit("luckyBagCreated", buildLuckyBagCreatedPayload(bag, creator));

      // Global broadcast banner if value meets admin threshold
      if (setting.minCoinsForBroadcast > 0 && totalValue >= setting.minCoinsForBroadcast) {
        const globalRooms = Array.from(global.io.sockets.adapter.rooms.keys()).filter((room) => room?.startsWith("globalRoom:"));
        let msg = setting.textTemplate || "{senderName} sent a {totalCoins} Coins Lucky Bag! Go >";
        msg = msg.replace(/{senderName}/g, creator.name || "")
                 .replace(/{totalCoins}/g, String(totalValue))
                 .replace(/{roomName}/g, liveUser.roomName || "")
                 .replace(/{roomId}/g, liveUser.username || liveUser.liveStreamingId || "");

        const bannerVersion = setting.updatedAt || setting.createdAt || Date.now();
        const bannerPayload = {
          luckyBagId: bag._id.toString(),
          liveStreamingId,
          liveUserId: liveUser.liveUserId?.toString() || "",
          creatorName: creator.name,
          creatorAvatar: creator.image || "",
          roomName: liveUser.roomName || "",
          roomId: liveUser.username || liveUser.liveStreamingId || "",
          totalValue,
          message: msg,
          blessingMessage: bag.message || message || "",
          bannerUrl: publicAssetWithCacheBuster(setting.bannerUrl, bannerVersion),
          audioUrl: publicAssetWithCacheBuster(setting.audioUrl, bannerVersion),
          bannerDuration: setting.bannerDuration,
          duration: bag.duration
        };
        // Exclude users already inside the originating room (and the sender,
        // whose multiplexed socket is also joined to liveStreamingId).
        global.io.to(globalRooms).except(liveStreamingId).emit("globalBroadcastBanner", bannerPayload);
      }
    }

    // Start distribution countdown (grace period lets users who open the
    // popup right at countdown end still claim before distribution)
    setTimeout(async () => {
      try {
        await processLuckyBagDistribution(bag._id);
      } catch (e) {
        console.error("Error distributing lucky bag:", e);
      }
    }, (bag.duration + getClaimWindowSeconds(bag)) * 1000);

    return res.status(200).json({ status: true, message: "Lucky Bag created successfully!", data: bag });

  } catch (error) {
    console.error("createLuckyBag error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── CLAIM LUCKY BAG (HTTP API) ───────────────────────────────────
exports.claim = async (req, res) => {
  try {
    const { luckyBagId, userId } = req.body;

    if (!luckyBagId || !userId) {
      return res.status(200).json({ status: false, message: "Invalid claim details." });
    }

    const bag = await LuckyBag.findById(luckyBagId);
    if (!bag) {
      return res.status(200).json({ status: false, message: "Lucky Bag not found." });
    }

    if (bag.status !== "Active") {
      return res.status(200).json({ status: false, message: "Lucky Bag is no longer active." });
    }

    const claimant = await User.findById(userId);
    if (!claimant) {
      return res.status(200).json({ status: false, message: "User not found." });
    }

    // Check duplicate claim
    const existing = await LuckyBagClaim.findOne({ luckyBagId, userId });
    if (existing) {
      return res.status(200).json({ status: false, duplicate: true, message: "You have already claimed this Lucky Bag!" });
    }

    if (bag.claimedCount >= bag.recipientsCount) {
      return res.status(200).json({ status: false, message: "All rewards have been claimed!" });
    }

    const remainingSeconds = getRemainingSeconds(bag);
    if (remainingSeconds > 0) {
      return res.status(200).json({
        status: false,
        countdown: true,
        remainingSeconds,
        message: "Countdown is still running. Please open later.",
      });
    }

    const graceRemainingSeconds = getGraceRemainingSeconds(bag);
    if (graceRemainingSeconds <= 0) {
      return res.status(200).json({ status: false, message: "Lucky Bag claim window has expired." });
    }

    // Atomically reserve a claim slot. Reading claimedCount, picking a split and
    // saving separately was racy: concurrent claims could grab the same split
    // index or push claimedCount beyond recipientsCount. The conditional $inc
    // guarantees each claimant gets a unique slot.
    const reservedBag = await LuckyBag.findOneAndUpdate(
      {
        _id: bag._id,
        status: "Active",
        $expr: { $lt: ["$claimedCount", "$recipientsCount"] },
      },
      { $inc: { claimedCount: 1 } },
      { new: false }
    );

    if (!reservedBag) {
      return res.status(200).json({ status: false, message: "All rewards have been claimed!" });
    }

    const slotIndex = reservedBag.claimedCount; // value before the increment
    const coinsWon = reservedBag.splits[slotIndex];
    const newClaimedCount = slotIndex + 1;

    const claim = new LuckyBagClaim({
      luckyBagId: bag._id,
      userId: claimant._id,
      name: claimant.name || "",
      uid: claimant.uniqueId || claimant.uid || "",
      coins: coinsWon,
      success: true,
    });
    await claim.save();

    if (global.io) {
      global.io.in(bag.liveStreamingId).emit("luckyBagClaimed", {
        luckyBagId: bag._id.toString(),
        userId: claimant._id.toString(),
        claimedCount: newClaimedCount,
        recipientsCount: bag.recipientsCount,
        bagMessage: bag.message || "",
      });
    }

    return res.status(200).json({
      status: true,
      coins: coinsWon,
      message: "Lucky Bag claimed successfully!",
      bagMessage: bag.message || "",
    });

  } catch (error) {
    console.error("claimLuckyBag error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET USER LUCKY BAG HISTORY (SENT / RECEIVED) ───────────────
exports.userHistory = async (req, res) => {
  try {
    const { userId, type = "sent", page = 1, limit = 20 } = req.query;
    if (!userId) {
      return res.status(200).json({ status: false, message: "User ID is required." });
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    if (type === "received") {
      const total = await LuckyBagClaim.countDocuments({ userId, success: true });
      const claims = await LuckyBagClaim.find({ userId, success: true })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean();

      const bagIds = claims.map((c) => c.luckyBagId).filter(Boolean);
      const bags = bagIds.length
        ? await LuckyBag.find({ _id: { $in: bagIds } }).lean()
        : [];
      const bagMap = {};
      bags.forEach((b) => {
        bagMap[b._id.toString()] = b;
      });

      const data = claims.map((c) => {
        const bag = bagMap[c.luckyBagId?.toString()] || {};
        return {
          luckyBagId: c.luckyBagId?.toString() || "",
          type: "received",
          coins: c.coins || 0,
          creatorName: bag.creatorName || "",
          roomName: bag.roomName || "",
          totalValue: bag.totalValue || 0,
          status: bag.status || "",
          createdAt: c.createdAt,
        };
      });

      return res.status(200).json({ status: true, message: "Success!!", total, data });
    }

    const total = await LuckyBag.countDocuments({ creatorId: userId });
    const bags = await LuckyBag.find({ creatorId: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const data = bags.map((b) => ({
      luckyBagId: b._id.toString(),
      type: "sent",
      coins: b.totalValue,
      creatorName: b.creatorName || "",
      roomName: b.roomName || "",
      totalValue: b.totalValue,
      recipientsCount: b.recipientsCount,
      claimedCount: b.claimedCount,
      status: b.status,
      message: b.message || "",
      createdAt: b.createdAt,
    }));

    return res.status(200).json({ status: true, message: "Success!!", total, data });
  } catch (error) {
    console.error("userHistory error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
