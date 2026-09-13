const mongoose = require("mongoose");
const Invite = require("./invite.model");
const User = require("../user/user.model");
const LiveUser = require("../liveUser/liveUser.model");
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

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeDisplay(str, maxLen = 80) {
  if (!str) return "";
  return String(str)
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function safeImageUrl(url) {
  const value = String(url || "").trim();
  if (/^https?:\/\//i.test(value)) return value;
  return "https://admin.luplive.com/storage/male.png";
}

async function findLiveUserByCandidate(candidateId) {
  if (!candidateId) return null;
  const or = [];
  const asString = String(candidateId);
  or.push({ liveStreamingId: asString });
  or.push({ liveUserId: asString });
  if (mongoose.isValidObjectId(asString)) {
    const oid = new mongoose.Types.ObjectId(asString);
    or.push({ liveStreamingId: oid });
    or.push({ liveUserId: oid });
    or.push({ _id: oid });
  }
  return LiveUser.findOne({ $or: or }).lean();
}

async function findLiveUserByReferralCode(rawCode) {
  if (!rawCode) return null;
  const isNum = !Number.isNaN(Number(rawCode)) && String(rawCode).trim() !== "";
  const referrer = await User.findOne({
    $or: [
      { referralCode: rawCode },
      ...(isNum ? [{ uniqueId: Number(rawCode) }] : []),
    ],
  })
    .select("_id name username image")
    .lean();
  if (!referrer) return null;
  const liveUser = await LiveUser.findOne({
    $or: [{ liveUserId: referrer._id }, { liveUserId: referrer._id.toString() }],
  }).lean();
  return { referrer, liveUser };
}

exports.renderInvitePage = async (req, res) => {
  try {
    const rawCode = req.params.code || req.params.roomId || "";
    const roomId =
      req.query.roomId ||
      req.query.room ||
      req.query.contentId ||
      (req.params.roomId ? req.params.roomId : "");
    const roomType = req.query.type || (req.query.audio === "true" ? "voice_room" : "live_room");
    const passedTitle = sanitizeDisplay(req.query.title || "");
    const passedHost = sanitizeDisplay(req.query.host || "");
    const passedImage = req.query.image || "";

    let resolvedTitle = passedTitle || "LupLive Room";
    let resolvedHost = passedHost || "LupLive Host";
    let resolvedImage = safeImageUrl(passedImage);
    let resolvedType = roomType;
    let resolvedRoomId = roomId;
    let refCode = req.query.ref || req.query.code || "";
    if (!refCode && rawCode && rawCode !== "room" && !mongoose.isValidObjectId(rawCode)) {
      refCode = rawCode;
    }

    const candidateId = roomId || (mongoose.isValidObjectId(rawCode) ? rawCode : null);
    let liveUser = await findLiveUserByCandidate(candidateId);

    if (!liveUser && refCode) {
      const byRef = await findLiveUserByReferralCode(refCode);
      if (byRef?.liveUser) liveUser = byRef.liveUser;
      if (byRef?.referrer && (!resolvedHost || resolvedHost === "LupLive Host")) {
        resolvedHost = byRef.referrer.name || byRef.referrer.username || "Friend";
        if (byRef.referrer.image) resolvedImage = safeImageUrl(byRef.referrer.image);
      }
    }

    if (liveUser) {
      resolvedRoomId = String(liveUser.liveStreamingId || liveUser._id);
      resolvedTitle = sanitizeDisplay(liveUser.roomName || `${liveUser.name || "Host"}'s Live Room`) || resolvedTitle;
      resolvedHost = sanitizeDisplay(liveUser.name || liveUser.username || resolvedHost) || resolvedHost;
      resolvedImage = safeImageUrl(liveUser.roomImage || liveUser.image || resolvedImage);
      resolvedType = liveUser.audio || liveUser.liveType === 1 ? "voice_room" : "live_room";
    }

    const appSchemeUri = `luplive://room?roomId=${encodeURIComponent(resolvedRoomId || "")}&type=${encodeURIComponent(resolvedType || "voice_room")}&code=${encodeURIComponent(refCode || "")}`;
    const androidIntentUri = `intent://room?roomId=${encodeURIComponent(resolvedRoomId || "")}&type=${encodeURIComponent(resolvedType || "voice_room")}&code=${encodeURIComponent(refCode || "")}#Intent;scheme=luplive;package=com.live.luplive;end;`;

    // Track click
    if (refCode) {
      try {
        await Invite.updateOne(
          { inviteCode: refCode },
          { $inc: { clicksCount: 1 }, $set: { lastClickAt: new Date() } }
        ).catch(() => {});
      } catch (err) {}
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${escapeHtml(resolvedTitle)} - LupLive</title>
  
  <!-- Open Graph / Meta -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(resolvedTitle)}">
  <meta property="og:description" content="Join ${escapeHtml(resolvedHost)} on LupLive now! Tap to open the app.">
  <meta property="og:image" content="${escapeHtml(resolvedImage)}">
  <meta name="theme-color" content="#121217">

  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    body {
      background: linear-gradient(180deg, #101016 0%, #1a162b 100%);
      color: #ffffff;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      text-align: center;
    }
    .card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 24px;
      padding: 32px 24px;
      width: 100%;
      max-width: 380px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 75, 110, 0.15);
      border: 1px solid rgba(255, 75, 110, 0.3);
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      color: #ff4b6e;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 20px;
    }
    .avatar-wrapper {
      position: relative;
      width: 100px;
      height: 100px;
      margin: 0 auto 16px;
    }
    .avatar {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid #ff4b6e;
      box-shadow: 0 8px 24px rgba(255, 75, 110, 0.3);
    }
    .pulse-ring {
      position: absolute;
      top: -4px; left: -4px; right: -4px; bottom: -4px;
      border-radius: 50%;
      border: 2px solid #ff4b6e;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0% { transform: scale(1); opacity: 0.8; }
      100% { transform: scale(1.15); opacity: 0; }
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      margin-bottom: 6px;
      color: #ffffff;
      line-height: 1.3;
    }
    .host-name {
      font-size: 14px;
      color: #a0a0b2;
      margin-bottom: 24px;
    }
    .btn-join {
      display: block;
      width: 100%;
      background: linear-gradient(135deg, #ff4b6e 0%, #ff2d55 100%);
      color: #ffffff;
      text-decoration: none;
      font-weight: 700;
      font-size: 16px;
      padding: 16px;
      border-radius: 30px;
      box-shadow: 0 10px 25px rgba(255, 45, 85, 0.4);
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: pointer;
      border: none;
      margin-bottom: 12px;
    }
    .btn-join:active {
      transform: scale(0.97);
    }
    .btn-download {
      display: block;
      width: 100%;
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      padding: 13px;
      border-radius: 30px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      transition: background 0.2s;
    }
    .footer-text {
      margin-top: 24px;
      font-size: 11px;
      color: #6b6b80;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo-badge">● LIVE ROOM</div>
    <div class="avatar-wrapper">
      <div class="pulse-ring"></div>
      <img class="avatar" src="${escapeHtml(resolvedImage)}" alt="${escapeHtml(resolvedHost)}" onerror="this.src='https://admin.luplive.com/storage/male.png'">
    </div>
    <h1>${escapeHtml(resolvedTitle)}</h1>
    <div class="host-name">Host: <strong>${escapeHtml(resolvedHost)}</strong></div>

    <button class="btn-join" onclick="openApp()">🚀 Open in LupLive App</button>
    <a class="btn-download" href="https://admin.luplive.com/storage/luplive.apk" id="dlBtn">Download LupLive APK</a>
  </div>

  <div class="footer-text">LupLive - Live Streaming & Audio Voice Party</div>

  <script>
    const intentUrl = "${androidIntentUri}";
    const schemeUrl = "${appSchemeUri}";
    function isInAppBrowser() {
      return /FBAN|FBAV|Instagram|WhatsApp|Line|Twitter|Messenger|MicroMessenger/i.test(navigator.userAgent || "");
    }
    function openApp() {
      window.location.href = intentUrl;
      setTimeout(function () {
        window.location.href = schemeUrl;
      }, 700);
    }
    window.addEventListener("DOMContentLoaded", function () {
      if (!isInAppBrowser() && ${resolvedRoomId ? "true" : "false"}) {
        openApp();
      }
    });
  </script>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).send(html);
  } catch (error) {
    console.error("invite.renderInvitePage", error);
    return res.status(500).send("Error loading room invite");
  }
};

exports.resolveRoomInvite = async (req, res) => {
  try {
    const rawCode = req.params.code || req.query.code || req.query.ref || "";
    const roomId = req.query.roomId || req.query.room || req.query.contentId || "";
    const hostId = req.query.hostId || req.query.userId || "";

    let liveUser = await findLiveUserByCandidate(roomId || (mongoose.isValidObjectId(rawCode) ? rawCode : null));

    if (!liveUser && hostId) {
      liveUser = await findLiveUserByCandidate(hostId);
    }

    if (!liveUser && rawCode) {
      const byRef = await findLiveUserByReferralCode(rawCode);
      if (byRef && byRef.liveUser) liveUser = byRef.liveUser;
    }

    if (liveUser) {
      const isAudio = Boolean(liveUser.audio || liveUser.liveType === 1);
      return res.status(200).json({
        status: true,
        isLive: true,
        roomId: String(liveUser.liveStreamingId || liveUser._id),
        roomType: isAudio ? "voice_room" : "live_room",
        isAudio: isAudio,
        hostId: String(liveUser.liveUserId || liveUser._id),
        hostName: liveUser.name || liveUser.username || "Host",
        channel: liveUser.channel || "",
        agoraToken: liveUser.token || "",
        liveUser: liveUser,
      });
    }

    return res.status(200).json({
      status: true,
      isLive: false,
      message: "The live room has ended or is currently offline.",
    });
  } catch (error) {
    console.error("invite.resolveRoomInvite", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

