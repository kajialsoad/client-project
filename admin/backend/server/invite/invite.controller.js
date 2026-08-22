const mongoose = require("mongoose");
const Invite = require("./invite.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const ShareRecord = require("../share/share.model");
const {
  getSettings,
  normalizePhone,
  normalizeIp,
  assertSendAllowed,
} = require("./inviteLimits");

exports.getSummary = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const user = await User.findById(userId).select("name username uniqueId referralCode diamond rCoin image").lean();
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const inviteCode = user.referralCode || `RAF${user.uniqueId || String(user._id).slice(-6).toUpperCase()}`;
    const inviteLink = `https://lovlife.app/invite/${inviteCode}`;

    // Aggregates for this user
    const [totalInvites, registeredCount, activeCount, rewardedCount, recentInvites, settings] = await Promise.all([
      Invite.countDocuments({ sender: user._id }),
      Invite.countDocuments({ sender: user._id, status: { $in: ["registered", "active", "rewarded"] } }),
      Invite.countDocuments({ sender: user._id, status: { $in: ["active", "rewarded"] } }),
      Invite.countDocuments({ sender: user._id, status: "rewarded" }),
      Invite.find({ sender: user._id })
        .populate("receiver", "name username uniqueId image isOnline")
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
      getSettings(),
    ]);

    // Calculate total coins earned from referrals
    const coinsEarned = recentInvites.reduce((sum, inv) => sum + (inv.rewardCoinsEarned || 0), 0);

    const formattedRecent = recentInvites.map((inv) => ({
      _id: inv._id,
      name: inv.receiver?.name || inv.receiverName || inv.receiverPhone || "Invited Friend",
      uniqueId: inv.receiver?.uniqueId || "",
      image: inv.receiver?.image || "",
      status: inv.status === "rewarded" || inv.status === "active" || inv.status === "registered" ? "Registered" : "Pending",
      rawStatus: inv.status,
      source: inv.source,
      timeAgo: formatTimeAgo(inv.createdAt),
      createdAt: inv.createdAt,
    }));

    return res.status(200).json({
      status: true,
      message: "Success",
      data: {
        inviteCode,
        inviteLink,
        totalInvites: Math.max(totalInvites, user.referralCount || 0),
        registeredCount,
        activeCount,
        rewardedCount,
        coinsEarned,
        milestoneRewards: settings.milestoneRewards || [],
        recentInvites: formattedRecent,
      },
    });
  } catch (error) {
    console.error("invite.getSummary", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.trackClick = async (req, res) => {
  try {
    const { inviteCode, source, ip, deviceFingerprint } = req.body;
    if (!inviteCode) {
      return res.status(200).json({ status: false, message: "inviteCode is required" });
    }

    const sender = await User.findOne({
      $or: [{ referralCode: inviteCode }, { uniqueId: Number(inviteCode) || 0 }],
    }).select("_id");

    if (!sender) {
      return res.status(200).json({ status: false, message: "Invalid inviteCode" });
    }

    const invite = await Invite.create({
      sender: sender._id,
      inviteCode,
      inviteLink: `https://lovlife.app/invite/${inviteCode}`,
      status: "opened",
      source: source || "copy_link",
      ipAddress: ip || req.ip || "",
      deviceFingerprint: deviceFingerprint || "",
      openedAt: new Date(),
    });

    return res.status(200).json({ status: true, message: "Click recorded", data: invite });
  } catch (error) {
    console.error("invite.trackClick", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.redeem = async (req, res) => {
  try {
    const { userId, inviteCode, deviceFingerprint, ip } = req.body;
    if (!userId || !inviteCode) {
      return res.status(200).json({ status: false, message: "userId and inviteCode are required" });
    }

    const settings = await getSettings();
    if (!settings.isEnabled) {
      return res.status(200).json({ status: false, message: "Referral program is currently disabled" });
    }

    const newRegisteredUser = await User.findById(userId);
    if (!newRegisteredUser) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    if (newRegisteredUser.isReferral) {
      return res.status(200).json({ status: false, message: "Referral code already applied for this account" });
    }

    const referrer = await User.findOne({
      $or: [{ referralCode: inviteCode.trim() }, { uniqueId: Number(inviteCode) || 0 }],
    });

    if (!referrer) {
      return res.status(200).json({ status: false, message: "Invalid referral code" });
    }

    if (String(referrer._id) === String(newRegisteredUser._id)) {
      return res.status(200).json({ status: false, message: "You cannot refer yourself!" });
    }

    const incomingIp = normalizeIp(ip || req.ip || "");

    if (settings.preventSameDevice && deviceFingerprint && referrer.identity === deviceFingerprint) {
      return res.status(200).json({ status: false, message: "Self-referral on same device detected" });
    }

    if (settings.preventSameIp && incomingIp) {
      const referrerIp = normalizeIp(referrer.ip);
      if (referrerIp && referrerIp === incomingIp) {
        return res.status(200).json({ status: false, message: "Self-referral on same IP detected" });
      }
    }

    // Update new user
    newRegisteredUser.isReferral = true;
    await newRegisteredUser.save();

    // Increment referrer counter
    referrer.referralCount = (referrer.referralCount || 0) + 1;
    const currentCount = referrer.referralCount;

    // Check milestone reward
    let earnedCoins = 100; // default base reward
    const matchedMilestone = (settings.milestoneRewards || []).find((m) => m.count === currentCount);
    if (matchedMilestone) {
      earnedCoins = matchedMilestone.coinReward || earnedCoins;
      if (matchedMilestone.diamondReward > 0) {
        referrer.diamond = (referrer.diamond || 0) + matchedMilestone.diamondReward;
      }
    }

    referrer.rCoin = (referrer.rCoin || 0) + earnedCoins;
    await referrer.save();

    // Record or update Invite document
    let invite = await Invite.findOne({
      sender: referrer._id,
      deviceFingerprint: deviceFingerprint || "unknown",
      status: "opened",
    });

    if (invite) {
      invite.receiver = newRegisteredUser._id;
      invite.status = "registered";
      invite.registeredAt = new Date();
      invite.rewardCoinsEarned = earnedCoins;
      await invite.save();
    } else {
      invite = await Invite.create({
        sender: referrer._id,
        receiver: newRegisteredUser._id,
        inviteCode,
        inviteLink: `https://lovlife.app/invite/${inviteCode}`,
        status: "registered",
        deviceFingerprint: deviceFingerprint || "",
        ipAddress: incomingIp,
        rewardCoinsEarned: earnedCoins,
        registeredAt: new Date(),
      });
    }

    // Wallet transaction logs
    const walletEntry = new Wallet({
      userId: referrer._id,
      rCoin: earnedCoins,
      type: 7, // Referral bonus
      otherUserId: newRegisteredUser._id,
      date: new Date().toISOString(),
    });
    await walletEntry.save();

    return res.status(200).json({
      status: true,
      message: `Referral applied! Referrer awarded ${earnedCoins} Coins.`,
      data: {
        referrerName: referrer.name,
        earnedCoins,
      },
    });
  } catch (error) {
    console.error("invite.redeem", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.sendContact = async (req, res) => {
  try {
    const { userId, receiverPhone, receiverName, source } = req.body;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const phone = normalizePhone(receiverPhone);
    if (!phone) {
      return res.status(200).json({ status: false, message: "A valid phone number is required" });
    }

    const sender = await User.findById(userId).select("name uniqueId referralCode").lean();
    if (!sender) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const allowed = await assertSendAllowed({ senderId: sender._id, receiverPhone: phone });
    if (!allowed.ok) {
      return res.status(200).json({ status: false, message: allowed.message });
    }

    const inviteCode = sender.referralCode || `RAF${sender.uniqueId || String(sender._id).slice(-6).toUpperCase()}`;
    const inviteLink = `https://lovlife.app/invite/${inviteCode}`;
    const displayName = (receiverName || "").trim() || "Invited Friend";

    const invite = await Invite.create({
      sender: sender._id,
      inviteCode,
      inviteLink,
      status: "sent",
      source: source || "contacts",
      receiverPhone: phone,
      receiverName: displayName,
    });

    await ShareRecord.create({
      sender: sender._id,
      contentType: "referral_link",
      contentId: String(invite._id),
      shareChannel: "contacts",
      shareLink: inviteLink,
      message: `Invite sent to ${displayName}`,
      metadata: { profileName: displayName },
    });

    return res.status(200).json({
      status: true,
      message: `Invitation sent to ${displayName}`,
      data: {
        inviteId: invite._id,
        inviteLink,
        receiverPhone: phone,
        receiverName: displayName,
      },
    });
  } catch (error) {
    console.error("invite.sendContact", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getSentPhones = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const rows = await Invite.find({
      sender: userId,
      receiverPhone: { $ne: "" },
    })
      .select("receiverPhone")
      .lean();

    const phones = [...new Set(rows.map((row) => normalizePhone(row.receiverPhone)).filter(Boolean))];

    return res.status(200).json({
      status: true,
      message: "Success",
      data: phones,
    });
  } catch (error) {
    console.error("invite.getSentPhones", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Admin Endpoints
exports.adminDashboard = async (req, res) => {
  try {
    const [totalInvites, totalRegistered, activeUsers, totalRewardedRecords] = await Promise.all([
      Invite.countDocuments(),
      Invite.countDocuments({ status: { $in: ["registered", "active", "rewarded"] } }),
      Invite.countDocuments({ status: { $in: ["active", "rewarded"] } }),
      Invite.aggregate([
        { $match: { rewardCoinsEarned: { $gt: 0 } } },
        { $group: { _id: null, totalEarned: { $sum: "$rewardCoinsEarned" } } },
      ]),
    ]);

    const totalCoinsPaid = totalRewardedRecords.length > 0 ? totalRewardedRecords[0].totalEarned : 0;

    return res.status(200).json({
      status: true,
      message: "Success",
      data: {
        totalInvites,
        totalRegistered,
        activeUsers,
        totalCoinsPaid,
      },
    });
  } catch (error) {
    console.error("invite.adminDashboard", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.adminList = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "20", 10), 1), 100);
    const search = (req.query.search || "").trim();
    const status = req.query.status;

    const filter = {};
    if (status && status !== "ALL") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { inviteCode: { $regex: search, $options: "i" } },
        { source: { $regex: search, $options: "i" } },
      ];
    }

    const [total, rows] = await Promise.all([
      Invite.countDocuments(filter),
      Invite.find(filter)
        .populate("sender", "name username uniqueId image email")
        .populate("receiver", "name username uniqueId image email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return res.status(200).json({
      status: true,
      message: "Success",
      total,
      page,
      limit,
      data: rows,
    });
  } catch (error) {
    console.error("invite.adminList", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

function formatTimeAgo(date) {
  if (!date) return "";
  const diffMs = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins || 1}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
