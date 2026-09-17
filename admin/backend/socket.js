const Wallet = require("./server/wallet/wallet.model");
const User = require("./server/user/user.model");
const Follower = require("./server/follower/follower.model");
const LiveUser = require("./server/liveUser/liveUser.model");
const LuckyBagSetting = require("./server/luckyBagSetting/luckyBagSetting.model");
const LuckyBag = require("./server/luckyBag/luckyBag.model");
const LuckyBagClaim = require("./server/luckyBag/luckyBagClaim.model");
const luckyBagController = require("./server/luckyBag/luckyBag.controller");
const Chat = require("./server/chat/chat.model");
const ChatTopic = require("./server/chatTopic/chatTopic.model");
const LiveStreamingHistory = require("./server/liveStreamingHistory/liveStreamingHistory.model");
const PkGiftHistory = require("./server/pkGiftHistory/pkGiftHistory.model");
const Agency = require("./server/agency/agency.model");
const { distributeGiftCommission } = require("./server/commission/commission.service");
const { recordRoomGift } = require("./server/giftHistory/giftHistory.service");
const FansRanking = require("./server/fansRanking/fansRanking.model");
const Setting = require("./server/setting/setting.model");
const Gift = require("./server/gift/gift.model");
const GiftCategory = require("./server/giftCategory/giftCategory.model");
const BroadcastBanner = require("./server/brodcastbanner/brodcastbanner.model");
const RelationshipBinding = require("./server/relationship/relationshipBinding.model");
const { applyFriendGiftProgress, getFriendLevels } = require("./server/relationship/relationshipProgress.helper");
const {
  getCoupleLevels,
  grantCpRewardsForProgressChange,
  grantFriendRewardsForProgressChange,
} = require("./server/relationship/relationshipReward.helper");

const { toPublicAssetUrl, withCacheBuster, publicAssetWithCacheBuster } = require("./util/assetUrl");
const mongoose = require("mongoose");
const { RtcTokenBuilder, RtcRole } = require("agora-access-token");
const moment = require("moment");

const { offlineUser, recalculateUserLevel } = require("./server/user/user.controller");
const { startWorkSession, endWorkSession } = require("./server/salary/salary.service");
const { recordPkBattle } = require("./server/pkBattle/pkBattle.service");
const { applyStealthToJoin } = require("./server/stealth/stealth.service");

//defaultSeats
const { default: defaultSeats } = require("./util/defaultUpdatedSeat");

//private key
const admin = require("./util/privateKey");
const config = require("./config");

const trackHostWorkStart = async (userId, roomId, isAudio) => {
  try {
    if (!userId || !roomId) return;
    await startWorkSession({
      userId,
      roomType: isAudio ? 1 : 0,
      roomId: String(roomId),
    });
  } catch (error) {
    console.error("socket trackHostWorkStart error:", error);
  }
};

const trackHostWorkEnd = async (userId, roomId, isAudio, reason = "HOST_END") => {
  try {
    await endWorkSession({
      userId,
      roomType: isAudio === undefined || isAudio === null ? undefined : isAudio ? 1 : 0,
      roomId: roomId ? String(roomId) : undefined,
      reason,
    });
  } catch (error) {
    console.error("socket trackHostWorkEnd error:", error);
  }
};

const parseSocketArrayValue = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }

  if (typeof value !== "string") {
    return [];
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item || "").trim()).filter(Boolean);
    }
  } catch (error) { }

  return trimmed
    .replace(/^\[/, "")
    .replace(/\]$/, "")
    .split(",")
    .map((item) => item.replace(/^"+|"+$/g, "").trim())
    .filter(Boolean);
};

const getRoomLevelThreshold = (roomLevel, settingJSON) => {
  const thresholds = (settingJSON?.roomLevelThresholds || []).sort((a, b) => a.level - b.level);
  const effectiveLevel = roomLevel > 0 ? roomLevel : 1;
  return thresholds.find((t) => t.level === effectiveLevel) || thresholds.find((t) => t.level === 1) || null;
};

// Resolve the per-level icon image for a room. Falls back to the highest
// configured level at or below the room's level that has an icon, so a higher
// level keeps showing the most recent icon when its own tier has none set.
const resolveRoomLevelIcon = (roomLevel, settingJSON) => {
  const thresholds = (settingJSON?.roomLevelThresholds || []);
  if (!thresholds.length) return "";
  // A level-0 room is still progressing toward level 1, so treat it as level 1
  // for icon purposes (mirrors getRoomLevelThreshold's effectiveLevel logic).
  const effectiveLevel = roomLevel > 0 ? roomLevel : 1;
  const exact = thresholds.find((t) => t.level === effectiveLevel);
  if (exact && exact.levelIcon) return exact.levelIcon;
  // Fall back to the highest configured tier at or below the effective level
  // that has an icon, so higher levels keep showing the most recent icon.
  const lower = thresholds
    .filter((t) => t.level <= effectiveLevel && t.levelIcon)
    .sort((a, b) => b.level - a.level);
  if (lower.length) return lower[0].levelIcon;
  // As a last resort (e.g. only higher tiers have icons), show the lowest
  // configured icon so a fresh room still displays a custom badge.
  const anyWithIcon = thresholds
    .filter((t) => t.levelIcon)
    .sort((a, b) => a.level - b.level);
  return anyWithIcon.length ? anyWithIcon[0].levelIcon : "";
};

const recalculateRoomLevel = (liveUser, settingJSON) => {
  if (!liveUser) return false;

  const previousLevel = liveUser.roomLevel || 0;
  const thresholds = (settingJSON?.roomLevelThresholds || []).sort((a, b) => a.coins - b.coins);
  let newLevel = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if ((liveUser.roomTotalCoins || 0) >= thresholds[i].coins) {
      newLevel = thresholds[i].level;
      break;
    }
  }
  liveUser.roomLevel = newLevel;
  return previousLevel !== newLevel;
};

const toObjectId = (id) => {
  if (!id) return null;
  const value = id.toString().trim();
  if (!mongoose.Types.ObjectId.isValid(value)) return null;
  return new mongoose.Types.ObjectId(value);
};

const toUserIdString = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value._id) return value._id.toString();
  if (value.userId) return value.userId.toString();
  const asString = value.toString();
  return asString === "[object Object]" ? "" : asString;
};

const collectInRoomUserIds = (liveUser) => {
  const ids = new Set();
  if (!liveUser) return ids;
  (liveUser.members || []).forEach((member) => {
    const id = toUserIdString(member);
    if (id) ids.add(id);
  });
  (liveUser.view || []).forEach((viewer) => {
    const id = toUserIdString(viewer);
    if (id) ids.add(id);
  });
  (liveUser.seat || []).forEach((seat) => {
    if (seat && seat.userId) ids.add(seat.userId.toString());
  });
  if (liveUser.liveUserId) ids.add(liveUser.liveUserId.toString());
  return ids;
};

const getRoomViewCount = (liveUser) => {
  if (!liveUser) return 0;
  if (typeof liveUser.view === "number") return liveUser.view;
  return Array.isArray(liveUser.view) ? liveUser.view.length : 0;
};

const emitRoomSeatState = (io, liveStreamingId, liveUser) => {
  if (!liveUser) return;
  const plain =
    typeof liveUser.toObject === "function" ? liveUser.toObject({ depopulate: true }) : { ...liveUser };
  io.in(liveStreamingId).emit(
    "seat",
    {
      ...plain,
      view: getRoomViewCount(liveUser),
      adminPermissions: liveUser.adminPermissions || plain.adminPermissions || [],
      members: (liveUser.members || plain.members || []).map((m) => m.toString()),
    },
    null
  );
};

const removeUserFromRoomMembers = async (liveUserMongoId, userId) => {
  if (!liveUserMongoId || !userId) return null;
  return LiveUser.findOneAndUpdate(
    { _id: new mongoose.Types.ObjectId(liveUserMongoId) },
    {
      $pull: {
        members: new mongoose.Types.ObjectId(userId),
        adminPermissions: { userId: new mongoose.Types.ObjectId(userId) },
      },
    },
    { new: true }
  );
};

const buildGiftNotificationText = (senderName, giftName, giftCount, receiverName) => {
  const safeSender = senderName || "Someone";
  const safeGiftName = giftName || "Gift";
  const safeReceiver = receiverName || "someone";
  const count = Number(giftCount || 0);

  if (count > 1) {
    return `${safeSender} sent x${count} ${safeGiftName} to ${safeReceiver}`;
  }

  return `${safeSender} sent ${safeGiftName} Gift to ${safeReceiver}`;
};

const getValidFcmToken = (user) => {
  const token = typeof user?.fcmToken === "string" ? user.fcmToken.trim() : "";
  return token || null;
};

const getRandomMultiplier = () => {
  const weightedChoices = [
    { multiplier: 0, weight: 10 },
    { multiplier: 1, weight: 7 },
    { multiplier: 2, weight: 7 },
    { multiplier: 3, weight: 7 },
    { multiplier: 4, weight: 14 },
    { multiplier: 5, weight: 12 },
    { multiplier: 6, weight: 12 },
    { multiplier: 7, weight: 11 },
    { multiplier: 8, weight: 2 },
    { multiplier: 9, weight: 2 },
    { multiplier: 10, weight: 2 },
    { multiplier: 11, weight: 2 },
    { multiplier: 12, weight: 2 },
    { multiplier: 13, weight: 2 },
    { multiplier: 14, weight: 2 },
    { multiplier: 15, weight: 1 },
  ];

  const totalWeight = weightedChoices.reduce((sum, entry) => sum + entry.weight, 0);
  const random = Math.random() * totalWeight;

  let cumulative = 0;
  for (const choice of weightedChoices) {
    cumulative += choice.weight;
    if (random <= cumulative) {
      return choice.multiplier;
    }
  }

  return 0;
};

const updateCpGiftProgress = async (senderUserId, receiverUserId, diamondValue) => {
  const progressDiamond = Number(diamondValue || 0);
  if (!senderUserId || !receiverUserId || progressDiamond <= 0) {
    return null;
  }

  const binding = await RelationshipBinding.findOne({
    relationType: "cp",
    status: "active",
    $or: [
      { inviterUserId: senderUserId, targetUserId: receiverUserId },
      { inviterUserId: receiverUserId, targetUserId: senderUserId },
    ],
  });

  if (!binding) {
    return null;
  }

  const previousTotalDiamond = Number(binding.cpDiamondTotal || 0);
  binding.cpDiamondTotal = previousTotalDiamond + progressDiamond;
  await binding.save();

  const coupleLevels = await getCoupleLevels();
  await grantCpRewardsForProgressChange(binding, previousTotalDiamond, Number(binding.cpDiamondTotal || 0), coupleLevels, new Date());

  return {
    bindingId: String(binding._id),
    totalDiamond: Number(binding.cpDiamondTotal || 0),
  };
};

const updateFriendGiftProgress = async (senderUserId, receiverUserId, diamondValue) => {
  const progressDiamond = Number(diamondValue || 0);
  if (!senderUserId || !receiverUserId || progressDiamond <= 0) {
    return null;
  }

  const binding = await RelationshipBinding.findOne({
    relationType: "friend",
    status: "active",
    $or: [
      { inviterUserId: senderUserId, targetUserId: receiverUserId },
      { inviterUserId: receiverUserId, targetUserId: senderUserId },
    ],
  });

  if (!binding) {
    return null;
  }

  const friendLevels = await getFriendLevels();
  const previousCompletedLevelIndex = Number(binding.friendCompletedLevelIndex || -1);
  const progress = await applyFriendGiftProgress(binding, progressDiamond, friendLevels, { persist: true });
  await grantFriendRewardsForProgressChange(binding, previousCompletedLevelIndex, Number(progress?.completedLevelIndex || -1), friendLevels, new Date());
  return progress;
};

const pkGiftTopUserFunc = async (data) => {
  const pkGiftTopUser = await PkGiftHistory.aggregate([
    {
      $match: {
        liveStreamingId: new mongoose.Types.ObjectId(data?.liveStreamingId),
      },
    },
    {
      $group: {
        _id: "$userId",
        data: { $push: "$$ROOT" },
        totalCoins: { $sum: "$coin" },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "data.userId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: false } },
    {
      $project: {
        image: "$user.image",
        name: "$user.name",
        country: "$user.country",
        _id: "$user._id",
        coin: "$totalCoins",
      },
    },
    { $sort: { coin: -1 } },
    { $limit: 3 },
  ]);

  if (data?.liveStreamingId) {
    io.in(data.liveStreamingId).emit("pkGiftTopUser", data, pkGiftTopUser);
  }

  console.log("pkGiftTopUser: ", pkGiftTopUser);
};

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
    const resultPayload = {
      luckyBagId: bag._id.toString(),
      status: bag.status,
      refundAmount: bag.refundAmount,
      creatorName: bag.creatorName || "",
      winners: claims.map(c => ({ userId: c.userId.toString(), uid: c.uid, name: c.name, coins: c.coins }))
    };
    io.in(bag.liveStreamingId).emit("luckyBagResult", resultPayload);
    const notifiedRooms = new Set();
    for (const claim of claims) {
      const winnerRoom = `globalRoom:${claim.userId}`;
      if (!notifiedRooms.has(winnerRoom)) {
        io.in(winnerRoom).emit("luckyBagResult", resultPayload);
        notifiedRooms.add(winnerRoom);
      }
    }
    console.log(`Lucky Bag ${luckyBagId} distributed successfully.`);
  } catch (error) {
    console.error("Error in processLuckyBagDistribution:", error);
  }
};

//socket io
io.on("connect", async (socket) => {
  console.log("Connection done");
  console.log("socket.id : ", socket.id);

  const { globalRoom } = socket.handshake.query;
  console.log("globalRoom connected: ", globalRoom);

  const id = globalRoom && globalRoom.split(":")[1];
  console.log("id: ", id);

  socket.join(globalRoom);

  //live streaming
  socket.on("liveRoomConnect", async (data) => {
    console.log("liveRoomConnect connected: ============", data);

    socket.join(data.liveStreamingId);
    io.in(data.liveStreamingId).emit("liveRoomConnect", data);

    // ✅ SYNC ADMIN PERMISSIONS TO THE NEWLY CONNECTED/RECONNECTED SOCKET
    try {
      if (data && data.liveStreamingId) {
        const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });
        if (liveUser && liveUser.adminPermissions && liveUser.adminPermissions.length > 0) {
          console.log(`🔄 Syncing ${liveUser.adminPermissions.length} admins to newly connected socket ${socket.id}`);
          for (const admin of liveUser.adminPermissions) {
            if (admin.userId) {
              socket.emit("adminPermissionUpdate", {
                liveStreamingId: data.liveStreamingId,
                userId: admin.userId.toString(),
                isAdmin: true,
                permissions: admin.permissions || []
              });
            }
          }
        }
      }
    } catch (err) {
      console.error("❌ Error syncing admin permissions on liveRoomConnect:", err);
    }

    try {
      if (data?.liveStreamingId) {
        await luckyBagController.syncActiveLuckyBagToSocket(socket, data.liveStreamingId, data.userId);
      }
    } catch (err) {
      console.error("❌ Error syncing active lucky bag on liveRoomConnect:", err);
    }
  });

  socket.on("hostJoinAudioRoom", async (data) => {
    console.log("🎙️ Host Entered the Audio Room: ============", data);

    socket.join(data.liveStreamingId);
    io.in(data.liveStreamingId).emit("hostJoinAudioRoom", data);

    try {
      if (data?.liveStreamingId) {
        await luckyBagController.syncActiveLuckyBagToSocket(socket, data.liveStreamingId, data.liveUserId || data.userId);
      }
    } catch (err) {
      console.error("❌ Error syncing active lucky bag on hostJoinAudioRoom:", err);
    }

    // ✅ FIX: Host ALWAYS can rejoin, even if room is inactive
    const liveUserObj = await LiveUser.findOneAndUpdate(
      {
        liveStreamingId: data.liveStreamingId,
        liveUserId: data.liveUserId,
      },
      {
        isHostExists: true,
        isActive: true  // ✅ Host ঢুকলে room automatically active হবে
      },
      { new: true }
    );

    if (liveUserObj) {
      const activeViewsCount = liveUserObj.view ? liveUserObj.view.filter(v => v.isAdd === true).length : 0;
      io.emit("room_state_update", { liveUser: liveUserObj, action: "active" });
      io.emit("update_participant_count", { liveStreamingId: liveUserObj.liveStreamingId, count: activeViewsCount + 1 });
      await trackHostWorkStart(data.liveUserId, data.liveStreamingId, true);

      setTimeout(() => {
        socket.emit("view", liveUserObj?.view, data);
        io.in(data.liveStreamingId).emit(
          "seat",
          {
            ...liveUserObj?._doc,
            view: liveUserObj.view?.length,
          },
          null
        );
      }, 1500);
    }

    const filteredViewers = liveUserObj?.view?.filter((user) => user.isAdd === true);
    console.log("filteredViewers ====================", filteredViewers);

    if (filteredViewers?.length > 0) {
      for (const viewer of filteredViewers) {
        const viewerFcmToken = typeof viewer.fcmToken === "string" ? viewer.fcmToken.trim() : "";

        if (viewer.notification === true && viewerFcmToken) {
          try {
            const adminPromise = await admin;

            const payload = {
              token: viewerFcmToken,
              notification: {
                title: "Live Room Update 🎙️🔥",
                body: `🎤🔥 The host has just entered the audio room! Get ready for an amazing session! 🚀🎶`,
              },
              data: {
                data: JSON.stringify({
                  time: "Just Now",
                }),
                type: "HOST_ENTERED",
              },
            };

            const response = await adminPromise.messaging().send(payload);
            console.log(`✅ Successfully sent to ${viewerFcmToken}:`, response);
          } catch (error) {
            console.log(`❌ Error sending message to ${viewerFcmToken}:`, error);
          }
        }
      }
    }
  });

  socket.on("liveRejoin", async (data) => {
    console.log("liveRejoin connected:   ", data);
    socket.join(data.liveStreamingId);

    // ✅ SYNC ADMIN PERMISSIONS TO THE RECONNECTED SOCKET
    try {
      if (data && data.liveStreamingId) {
        const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });
        if (liveUser && liveUser.adminPermissions && liveUser.adminPermissions.length > 0) {
          console.log(`🔄 Syncing ${liveUser.adminPermissions.length} admins on liveRejoin for socket ${socket.id}`);
          for (const admin of liveUser.adminPermissions) {
            if (admin.userId) {
              socket.emit("adminPermissionUpdate", {
                liveStreamingId: data.liveStreamingId,
                userId: admin.userId.toString(),
                isAdmin: true,
                permissions: admin.permissions || []
              });
            }
          }
        }
      }
    } catch (err) {
      console.error("❌ Error syncing admin permissions on liveRejoin:", err);
    }
  });

  socket.on("liveStreaming", (data) => {
    console.log("liveStreaming data: ", data);

    io.in(data.liveRoom).emit("liveStreaming", data);
  });

  socket.on("simpleFilter", (data) => {
    console.log("simpleFilter data: ", data);

    socket.join(data.liveStreamingId);
    io.in(data.liveStreamingId).emit("simpleFilter", data);
  });

  socket.on("animatedFilter", (data) => {
    console.log("animatedFilter data: ", data);

    socket.join(data.liveStreamingId);
    io.in(data.liveStreamingId).emit("animatedFilter", data);
  });

  socket.on("gif", (data) => {
    console.log("gif data: ", data);

    io.in(data.liveRoom).emit("gif", data);
  });

  socket.on("comment", async (data) => {
    console.log("comment data:  ", data);
    socket.join(data.liveStreamingId);

    const liveStreamingHistory = await LiveStreamingHistory.findById(data.liveStreamingId);
    if (liveStreamingHistory) {
      liveStreamingHistory.comments += 1;
      await liveStreamingHistory.save();
    }

    io.in(data.liveStreamingId).emit("comment", data);

    if (data.isPkRunning) {
      const liveUser = await LiveUser.findById(data.liveUserId);
      if (liveUser) {
        console.log("INNER =============="); //if in pk Mode

        io.in(liveUser.pkConfig.host2LiveId).emit("comment", data);
      }
    }
  });

  socket.on("commentAudio", async (data_) => {
    console.log("commentAudio data:  ", data_);

    const data = JSON.parse(data_);

    const sockets = await io.in("globalRoom:" + data?.user?._id).fetchSockets();
    sockets?.length ? sockets[0].join(data.liveStreamingId) : console.log("sockets not able to emit in comment");

    const liveStreamingHistory = await LiveStreamingHistory.findById(data.liveStreamingId);
    if (liveStreamingHistory) {
      liveStreamingHistory.comments += 1;
      await liveStreamingHistory.save();
    }

    io.in(data.liveStreamingId).emit("comment", data);
  });

  // ============================================
  // 🔐 ADMIN PERMISSION UPDATE HANDLER
  // ============================================
  socket.on("adminPermissionUpdate", async (data) => {
    console.log("🔐 adminPermissionUpdate received:", data);

    try {
      const { liveStreamingId, userId, isAdmin, permissions } = data;
      // Validate required fields
      if (!liveStreamingId || !userId) {
        console.error("❌ Invalid adminPermissionUpdate data - missing required fields");
        socket.emit("adminPermissionError", {
          message: "Invalid data: liveStreamingId and userId are required"
        });
        return;
      }

      // Check if target user is a member of the room
      let liveUser = await LiveUser.findOne({ liveStreamingId: liveStreamingId });
      if (!liveUser) {
        console.error("❌ LiveUser room not found during adminPermissionUpdate");
        socket.emit("adminPermissionError", {
          message: "Room not found"
        });
        return;
      }

      const callerId = id;
      if (!callerId) {
        console.error("❌ adminPermissionUpdate rejected - socket has no authenticated user id");
        socket.emit("adminPermissionError", {
          message: "Unauthorized"
        });
        return;
      }

      if (!liveUser.liveUserId || liveUser.liveUserId.toString() !== callerId.toString()) {
        console.error(`❌ User ${callerId} is not the room owner. Admin permission change denied.`);
        socket.emit("adminPermissionError", {
          message: "Only the room owner can manage admins"
        });
        return;
      }

      const inRoomIds = collectInRoomUserIds(liveUser);
      if (isAdmin && !inRoomIds.has(userId.toString())) {
        console.error(`❌ User ${userId} is not in room ${liveStreamingId}. Admin promotion denied.`);
        socket.emit("adminPermissionError", {
          message: "User must be in this room before they can be set as Admin."
        });
        return;
      }

      if (isAdmin) {
        const isExistingAdmin = (liveUser.adminPermissions || []).some(
          (ap) => ap.userId && ap.userId.toString() === userId.toString()
        );
        const levelThreshold = getRoomLevelThreshold(liveUser.roomLevel || 0, settingJSON);
        const maxAdmin = levelThreshold?.maxAdmin || 5;
        const nextAdminCount = isExistingAdmin
          ? (liveUser.adminPermissions || []).length
          : (liveUser.adminPermissions || []).length + 1;

        if (!isExistingAdmin && nextAdminCount > maxAdmin) {
          console.error(`❌ Admin limit reached (${maxAdmin}) for room ${liveStreamingId}`);
          socket.emit("adminPermissionError", {
            message: `Admin limit reached (${maxAdmin}). Room needs a higher level!`
          });
          return;
        }
      }

      // Determine action type for logging
      const action = isAdmin ? "updated" : "removed";

      // Prepare broadcast data - match Android client expectations
      const broadcastData = {
        liveStreamingId,
        userId,
        isAdmin: isAdmin || false,
        permissions: permissions || []
      };

      // Make sure the target user's global socket is in the live room before broadcasting.
      try {
        const targetSockets = await io.in("globalRoom:" + userId).fetchSockets();
        if (targetSockets?.length) {
          targetSockets.forEach((targetSocket) => targetSocket.join(liveStreamingId));
          console.log(`✅ Joined ${targetSockets.length} target socket(s) to room ${liveStreamingId}`);
        } else {
          console.log(`⚠ No target sockets found in globalRoom:${userId} during adminPermissionUpdate`);
        }
      } catch (joinError) {
        console.error("❌ Error joining target socket to live room:", joinError);
      }

      // ✅ CRITICAL: Broadcast to ALL users in the room (cross-network)
      io.in(liveStreamingId).emit("adminPermissionUpdate", broadcastData);

      // ✅ SAVE TO DB SO NEW JOINERS AND RECONNECTING USERS GET IT
      try {
        liveUser = await LiveUser.findOne({ liveStreamingId: liveStreamingId });
        if (liveUser) {
          // Initialize if undefined
          if (!liveUser.adminPermissions) {
            liveUser.adminPermissions = [];
          }

          // Remove existing entry for this user if any
          liveUser.adminPermissions = liveUser.adminPermissions.filter(
            ap => ap.userId && ap.userId.toString() !== userId.toString()
          );

          // Add new permissions if they are still an admin
          if (isAdmin && permissions && permissions.length > 0) {
            const savedUserId = toObjectId(userId);
            if (savedUserId) {
              liveUser.adminPermissions.push({
                userId: savedUserId,
                permissions: permissions
              });
              const alreadyMember = (liveUser.members || []).some(
                (member) => toUserIdString(member) === userId.toString()
              );
              if (!alreadyMember) {
                liveUser.members = liveUser.members || [];
                liveUser.members.push(savedUserId);
              }
            }
          }

          await liveUser.save();
          liveUser = await LiveUser.findOne({ liveStreamingId: liveStreamingId });
          console.log(`✅ Saved admin permissions to DB for user ${userId}`);
        }
      } catch (dbError) {
        console.error("❌ Error saving admin permissions to DB:", dbError);
      }

      // Push a full room-state refresh because `seat` updates are already stable on WatchAudio.
      if (liveUser) {
        emitRoomSeatState(io, liveStreamingId, liveUser);
        console.log(`✅ Emitted seat refresh with adminPermissions for room ${liveStreamingId}`);
      }

      // Log success
      console.log(`✅ Admin permission ${action} for user ${userId}`);
      console.log(`   Room: ${liveStreamingId}`);
      console.log(`   Permissions: ${permissions ? permissions.join(", ") : "None"}`);
      console.log(`   Broadcast to room: ${liveStreamingId}`);

    } catch (error) {
      console.error("❌ Error in adminPermissionUpdate:", error);
      socket.emit("adminPermissionError", {
        message: "Failed to update admin permissions",
        error: error.message
      });
    }
  });

  socket.on("createLuckyBag", async (data) => {
    console.log("createLuckyBag data received:", data);
    try {
      const payload = typeof data === "string" ? JSON.parse(data) : data;
      const { liveStreamingId, userId, totalValue, recipientsCount, message, distributionType, duration } = payload;

      if (!liveStreamingId || !userId || !totalValue || !recipientsCount) {
        return socket.emit("luckyBagError", { message: "Invalid lucky bag creation details." });
      }

      const setting = await LuckyBagSetting.findOne() || new LuckyBagSetting();
      if (!setting.isEnabled) {
        return socket.emit("luckyBagError", { message: "Lucky Bag feature is currently disabled by Admin." });
      }

      // Check bounds
      if (totalValue < setting.minCoins || totalValue > setting.maxCoins) {
        return socket.emit("luckyBagError", { message: `Coins must be between ${setting.minCoins} and ${setting.maxCoins}.` });
      }
      if (recipientsCount < setting.minRecipients || recipientsCount > setting.maxRecipients) {
        return socket.emit("luckyBagError", { message: `Recipients must be between ${setting.minRecipients} and ${setting.maxRecipients}.` });
      }

      const creator = await User.findById(userId);
      if (!creator) {
        return socket.emit("luckyBagError", { message: "User not found." });
      }
      if (creator.diamond < totalValue) {
        return socket.emit("luckyBagError", { message: "Insufficient diamond balance." });
      }

      const liveUser = await LiveUser.findOne({ liveStreamingId });
      if (!liveUser) {
        return socket.emit("luckyBagError", { message: "Room/Channel not found." });
      }

      const activeBag = await luckyBagController.findInProgressLuckyBag(liveStreamingId);
      if (activeBag) {
        return socket.emit("luckyBagError", {
          alreadyInProgress: true,
          message: luckyBagController.LUCKY_BAG_ALREADY_IN_PROGRESS_MSG,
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

      // Emit room notification
      io.in(liveStreamingId).emit("luckyBagCreated", luckyBagController.buildLuckyBagCreatedPayload(bag, creator));

      // Global broadcast banner if value meets admin threshold
      if (setting.minCoinsForBroadcast > 0 && totalValue >= setting.minCoinsForBroadcast) {
        const globalRooms = Array.from(io.sockets.adapter.rooms.keys()).filter((room) => room?.startsWith("globalRoom:"));
        let msg = setting.textTemplate || "{senderName} sent a {totalCoins} Coins Lucky Bag! Go >";
        msg = msg.replace("{senderName}", creator.name || "").replace("{totalCoins}", String(totalValue));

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
        io.to(globalRooms).except(liveStreamingId).emit("globalBroadcastBanner", bannerPayload);
      }

      // Start distribution countdown
      setTimeout(async () => {
        try {
          await processLuckyBagDistribution(bag._id);
        } catch (e) {
          console.error("Error distributing lucky bag:", e);
        }
      }, (bag.duration + luckyBagController.getClaimWindowSeconds(bag)) * 1000);

    } catch (error) {
      console.error("createLuckyBag error:", error);
      socket.emit("luckyBagError", { message: "Internal server error occurred." });
    }
  });

  socket.on("claimLuckyBag", async (data) => {
    console.log("claimLuckyBag data received:", data);
    try {
      const payload = typeof data === "string" ? JSON.parse(data) : data;
      const { luckyBagId, userId } = payload;

      if (!luckyBagId || !userId) {
        return socket.emit("luckyBagClaimError", { message: "Invalid claim details." });
      }

      const bag = await LuckyBag.findById(luckyBagId);
      if (!bag) {
        return socket.emit("luckyBagClaimError", { message: "Lucky Bag not found." });
      }

      if (bag.status !== "Active") {
        return socket.emit("luckyBagClaimError", { message: "Lucky Bag is no longer active." });
      }

      const claimant = await User.findById(userId);
      if (!claimant) {
        return socket.emit("luckyBagClaimError", { message: "User not found." });
      }

      // Check duplicate claim
      const existing = await LuckyBagClaim.findOne({ luckyBagId, userId });
      if (existing) {
        return socket.emit("luckyBagClaimError", { message: "You have already claimed this Lucky Bag!" });
      }

      if (bag.claimedCount >= bag.recipientsCount) {
        return socket.emit("luckyBagClaimError", { message: "All rewards have been claimed!" });
      }

      const remainingSeconds = luckyBagController.getRemainingSeconds(bag);
      if (remainingSeconds > 0) {
        return socket.emit("luckyBagClaimError", {
          message: "Countdown is still running. Please open later.",
          countdown: true,
          remainingSeconds,
        });
      }

      const graceRemainingSeconds = luckyBagController.getGraceRemainingSeconds(bag);
      if (graceRemainingSeconds <= 0) {
        return socket.emit("luckyBagClaimError", { message: "Lucky Bag claim window has expired." });
      }

      // Successful claim registration
      const coinsWon = bag.splits[bag.claimedCount];
      bag.claimedCount += 1;
      await bag.save();

      const claim = new LuckyBagClaim({
        luckyBagId: bag._id,
        userId: claimant._id,
        name: claimant.name || "",
        uid: claimant.uniqueId || claimant.uid || "",
        coins: coinsWon,
        success: true,
      });
      await claim.save();

      socket.emit("luckyBagClaimSuccess", {
        luckyBagId: bag._id.toString(),
        coins: coinsWon,
      });

      io.in(bag.liveStreamingId).emit("luckyBagClaimed", {
        luckyBagId: bag._id.toString(),
        userId: claimant._id.toString(),
        claimedCount: bag.claimedCount,
        recipientsCount: bag.recipientsCount,
        bagMessage: bag.message || "",
      });

    } catch (error) {
      console.error("claimLuckyBag error:", error);
      socket.emit("claimLuckyBagError", { message: "Internal server error occurred." });
    }
  });

  //live user send gift during live streaming [put entry on outgoing]
  socket.on("liveUserGift", async (data) => {
    console.log("liveUserGift data:  ", data);

    const gift = JSON.parse(data.gift);
    console.log("gift liveUserGift ==================", gift);

    const sockets = await io.in("globalRoom:" + data.userId).fetchSockets();
    sockets?.length ? sockets[0].join(data.liveStreamingId) : console.log("sockets not able to emit in liveUserGift");

    const user = await User.findById(data.userId).populate("level liveJoinSvga avatarFrame");
    const giftExist = await Gift.findById({ _id: gift?._id });

    let giftCoin = Number(giftExist?.coin);
    let giftCount = Number(data?.giftCount);
    let coin = giftCoin * giftCount;

    if (user && coin <= user.diamond) {
      user.diamond -= coin;
      user.spentCoin += coin;
      user.rCoin += coin;
      await user.save();

      io.in(data.liveStreamingId).emit("gift", data, null, user, data?.senderUserName);

      const liveUser = await LiveUser.findOne({ liveUserId: user._id });
      const roomType = liveUser?.audio ? 1 : 0;

      await FansRanking.create({
        userId: user._id,
        otherUserId: user._id,
        diamond: coin,
        type: 0,
        isIncome: false,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        isAudio: liveUser?.audio || false,
        isPkMode: liveUser?.isPkMode || false,
        roomType,
        roomId: liveUser?.liveUserId, //always be receiver user who is live and earn the coin
      });

      const outgoing = new Wallet();
      outgoing.userId = user._id;
      outgoing.diamond = coin;
      outgoing.type = 0;
      outgoing.isIncome = false;
      outgoing.otherUserId = null;
      outgoing.giftId = giftExist?._id || null;
      outgoing.giftCount = giftCount || null;
      outgoing.roomType = roomType;
      outgoing.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

      const income = new Wallet();
      income.userId = user._id;
      income.rCoin = coin;
      income.type = 0;
      income.isIncome = true;
      //income.otherUserId = senderUser._id;
      income.giftId = giftExist?._id || null;
      income.giftCount = giftCount || null;
      income.roomType = roomType;
      income.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

      await Promise.all([outgoing.save(), income.save()]);
      if (liveUser) {
        liveUser.rCoin += coin;

        if (settingJSON?.roomLevelEnabled !== false) {
          liveUser.roomTotalCoins = (liveUser.roomTotalCoins || 0) + coin;
          const roomLevelChanged = recalculateRoomLevel(liveUser, settingJSON);
          await liveUser.save();
          if (roomLevelChanged && data.liveStreamingId) {
            emitRoomSeatState(io, data.liveStreamingId, liveUser);
          }
        } else {
          await liveUser.save();
        }
      }
    }
  });

  //normal user send gift during live streaming [put entry on income and outgoing]
  socket.on("normalUserGift", async (data) => {
    console.log("data in  =======================  normalUserGift: ================================  ", data);

    const gift = typeof data?.gift === "string" ? JSON.parse(data.gift) : data?.gift;
    console.log("gift ==================", gift);

    let liveType = String(data?.liveType || "").toLowerCase();
    const roomType = liveType === "audio" ? 1 : 0; // 0=Live (video), 1=Voice (audio)

    let liveUser;
    if (liveType === "audio") {
      liveUser = await LiveUser.findOne({ liveUserId: data?.hostId, audio: true });
    } else if (liveType === "video") {
      liveUser = await LiveUser.findOne({ liveUserId: data?.hostId, audio: false });
    }

    const [senderUser, giftExist] = await Promise.all([
      User.findById(data.senderUserId).populate("level liveJoinSvga avatarFrame"), //
      Gift.findById({ _id: gift?._id }),
    ]);

    if (!senderUser) {
      console.log("SenderUser not found");
      io.in("globalRoom:" + data?.senderUserId).emit("gift", null, "SenderUser not found");
      return;
    }

    if (senderUser.isBlock || senderUser.canSendGift === false || settingJSON?.giftEnabled === false) {
      io.in("globalRoom:" + data?.senderUserId).emit("gift", null, "Gift sending is disabled for this account");
      return;
    }

    if (!giftExist) {
      console.log("Gift does not found");
      io.in("globalRoom:" + data?.senderUserId).emit("gift", null, "Gift not found");
      return;
    }

    let giftCoin = Number(giftExist.coin);
    let giftCount = Number(data.giftCount);
    let perReceiverCoin = giftCoin * giftCount;

    const receiverUsers = parseSocketArrayValue(data?.receiverUserId);
    const receiverNames = parseSocketArrayValue(data?.receiverUserName);
    const totalCoin = perReceiverCoin * receiverUsers.length;

    if (!receiverUsers.length) {
      io.in("globalRoom:" + data?.senderUserId).emit("gift", null, "ReceiverUser not found");
      return;
    }

    if (totalCoin > senderUser.diamond) {
      io.in("globalRoom:" + data?.senderUserId).emit("gift", null, "Insufficient coin");
      return;
    }

    console.log("Receiver Users normalUserGift:   ", receiverUsers);

    const minGiftAnnouncementCoins = Number(settingJSON?.coinForAllRoomAnnouncement ?? 0);
    if (minGiftAnnouncementCoins > 0 && Number(perReceiverCoin) >= minGiftAnnouncementCoins) {
      const [receiverUserFind, activeBroadcastBanner] = await Promise.all([
        User.find({ _id: { $in: receiverUsers } }),
        BroadcastBanner.findOne({ bannerType: 1, isActive: true }).select("imageUrl").sort({ createdAt: -1 }).lean(),
      ]);
      const receiverUserNames = receiverUserFind.map((user) => user.name).join(", ");
      const globalRooms = Array.from(io.sockets.adapter.rooms.keys()).filter((room) => room?.startsWith("globalRoom:"));
      const rawBannerImage = activeBroadcastBanner?.imageUrl || "";
      const bannerImage = withCacheBuster(
        toPublicAssetUrl(rawBannerImage),
        activeBroadcastBanner?.updatedAt || activeBroadcastBanner?.createdAt
      );

      const sendData = {
        ...data,
        senderUserImage: senderUser?.image,
        bannerImage,
      };

      const message = `${senderUser?.name} sent ${Number(perReceiverCoin)} Coin(s) to ${receiverUserNames}`;
      const data_ = {
        message,
        sendData,
      };

      io.to(globalRooms).emit("highValueGiftReceive", data_);
    }

    for (let index = 0; index < receiverUsers.length; index++) {
      let receiverUserId = receiverUsers[index];
      const receiverDisplayName = receiverNames[index] || receiverNames[0] || "";
      receiverUserId = receiverUserId?.trim()?.replace("[", "")?.replace("]", "");
      console.log("receiverUserId:   ", receiverUserId);

      const isSelfGift = receiverUserId === data.senderUserId;
      const [giftCategory, receiverUser] = await Promise.all([
        GiftCategory.findById(gift?.category).select("_id name").lean(),
        isSelfGift ? senderUser : User.findById(receiverUserId).populate("level liveJoinSvga avatarFrame"),
      ]);
      if (isSelfGift) {
        console.log("Self-gift detected: sender and receiver are the same user");
      }
      if (!receiverUser) {
        console.log("does not found receiverUser");
        continue;
      }

      if (senderUser && receiverUser && perReceiverCoin <= senderUser.diamond) {
        console.log("gift receiverUser:  ==========================", receiverUser?.name);

        const isLuckyGift = giftCategory && giftCategory.name && giftCategory.name.toLowerCase() === "lucky";
        let receiverUserDiamond = perReceiverCoin;
        let senderLuckyBonus = 0;
        let senderWonLuckyGift = false;

        if (isLuckyGift) {
          const adminShare = perReceiverCoin * ((settingJSON?.adminTaxPercentForLuckyGift || 10) / 100);
          const receiverShare = perReceiverCoin * ((settingJSON?.receiverPercentForLuckyGift || 10) / 100);
          const remainingCoin = perReceiverCoin - (adminShare + receiverShare);
          const senderEarnings = Math.round(remainingCoin);
          receiverUserDiamond = Math.round(receiverShare);

          console.log("adminTax Percent For LuckyGift", settingJSON?.adminTaxPercentForLuckyGift);
          console.log("receiver Percent For LuckyGift", settingJSON?.receiverPercentForLuckyGift);
          console.log("senderEarnings:   ", senderEarnings);
          console.log("receiverEarnings: ", receiverUserDiamond);

          await Setting.updateOne(
            { _id: settingJSON?._id },
            { $inc: { targetLuckyGiftCoin: senderEarnings } }
          );

          const multiplier = getRandomMultiplier();
          const bonus = perReceiverCoin * multiplier;
          const mainSetting = await Setting.findOne().select("targetLuckyGiftCoin").lean();

          console.log("bonus -->", bonus);
          console.log("current Potli -->", mainSetting?.targetLuckyGiftCoin);

          if (bonus > 0 && bonus <= Number(mainSetting?.targetLuckyGiftCoin || 0)) {
            await Setting.updateOne({ _id: settingJSON?._id }, { $set: { targetLuckyGiftCoin: 0 } });

            senderLuckyBonus = bonus;
            senderWonLuckyGift = true;
            senderUser.diamond -= perReceiverCoin;
            senderUser.diamond += senderLuckyBonus;

            console.log(`User Win ${multiplier}X lucky gift`);
            console.log(`User Lucky gift bonus ${bonus}X coin`);

            const message = `${senderUser?.name} has won a Lucky Gift worth ${bonus} coins! `;
            const globalBannerThreshold = Number(settingJSON?.luckyGiftGlobalBannerCoin ?? 100000);
            const isBigWin = bonus >= globalBannerThreshold;
            const luckyWinPayload = {
              message,
              bonus,
              isBigWin,
              data: {
                image: senderUser.image,
              },
            };

            if (isBigWin) {
              // Big win: broadcast globally so every audio room sees the banner.
              const globalRooms = Array.from(io.sockets.adapter.rooms.keys()).filter((room) => room?.startsWith("globalRoom:"));
              io.to(globalRooms).emit("winLuckyGift", luckyWinPayload);
            } else if (data?.liveStreamingId) {
              // Small win: keep the banner inside the originating room only.
              io.in(data.liveStreamingId).emit("winLuckyGift", luckyWinPayload);
            }

            const senderLuckyFcmToken = getValidFcmToken(senderUser);
            if (senderLuckyFcmToken) {
              const adminPromise = await admin;
              adminPromise
                .messaging()
                .send({
                  token: senderLuckyFcmToken,
                  notification: {
                    title: "Lucky Gift Winner!",
                    body: `You won ${bonus} coins from a Lucky Gift.`,
                  },
                  data: {
                    type: "LUCKY_GIFT_WIN",
                    data: JSON.stringify({
                      coin: String(bonus),
                      image: String(senderUser.image || ""),
                      liveStreamingId: String(data?.liveStreamingId || ""),
                    }),
                  },
                })
                .then((response) => {
                  console.log("Successfully sent lucky gift push:", response);
                })
                .catch((error) => {
                  console.log("Error sending lucky gift push:", error);
                });
            }
          } else {
            console.log("Luckey gift criteria does't match");
            senderUser.diamond -= perReceiverCoin;
          }
        } else {
          senderUser.diamond -= perReceiverCoin;
          senderUser.spentCoin += perReceiverCoin;
        }

        if (!isLuckyGift) {
          recalculateUserLevel(senderUser._id).catch((levelError) => {
            console.error("recalculateUserLevel error", levelError);
          });
        }

        let agencySavePromise = Promise.resolve();
        if (receiverUser.isHost) {
          receiverUser.rCoin += receiverUserDiamond;
          receiverUser.currentCoin += receiverUserDiamond;

          const agencyId = receiverUser?.hostAgency;
          agencySavePromise = Agency.findOne({ _id: agencyId })
            .then((agency) => {
              if (!agency) {
                return null;
              }

              agency.currentHostCoin += parseInt(perReceiverCoin);
              if (roomType === 0) {
                agency.currentLiveHostCoin = (agency.currentLiveHostCoin || 0) + parseInt(perReceiverCoin);
              } else {
                agency.currentVoiceHostCoin = (agency.currentVoiceHostCoin || 0) + parseInt(perReceiverCoin);
              }

              const agencyCommissionAmount = (parseInt(perReceiverCoin) * settingJSON?.agencyCommission) / 100;
              agency.currentCoin += agencyCommissionAmount;
              agency.rCoin += agencyCommissionAmount;

              const history = new Wallet({
                agencyId: agencyId,
                rCoin: agencyCommissionAmount,
                type: 17,
                isIncome: true,
                roomType: roomType,
                date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
                otherUserId: receiverUser._id,
              });

              return Promise.allSettled([agency.save(), history.save()]);
            })
            .catch((agencyError) => {
              console.error("agency reward save error", agencyError);
            });

          // BD / Sub Admin / Country Manager slices of the same gift. Runs
          // alongside the agency credit and never blocks the gift itself.
          distributeGiftCommission({
            hostUserId: receiverUser._id,
            roomType,
            coinAmount: parseInt(perReceiverCoin),
            reference: `${data?.liveStreamingId || "room"}:${receiverUser._id}:${Date.now()}:${Math.random()
              .toString(36)
              .slice(2, 8)}`,
            settingJSON,
          }).catch((commissionError) => {
            console.error("gift commission distribution error", commissionError);
          });
        } else {
          receiverUser.rCoin += receiverUserDiamond;
        }

        // Ensure room rCoin increases only if receiverUser matches liveUser host
        if (liveUser && liveUser !== null && receiverUser._id.toString() === liveUser.liveUserId.toString()) {
          liveUser.rCoin += receiverUserDiamond;
        }

        let roomLevelChanged = false;
        if (liveType === "audio" && liveUser && settingJSON?.roomLevelEnabled !== false) {
          liveUser.roomTotalCoins = (liveUser.roomTotalCoins || 0) + perReceiverCoin;
          roomLevelChanged = recalculateRoomLevel(liveUser, settingJSON);
        }

        try {
          // Deduplicate save targets to avoid ParallelSaveError on self-gift
          const saveTargets = [senderUser, liveUser];
          if (!isSelfGift && receiverUser) saveTargets.push(receiverUser);
          await Promise.all(saveTargets.filter(Boolean).map(doc => doc.save()));
        } catch (error) {
          console.error(error);
        }

        const totalReceivedCoins = liveUser?.rCoin || 0;
        console.log("totalReceivedCoins ==================", totalReceivedCoins);

        const giftPayload = {
          ...data,
          receiverUserId,
          receiverUserName: receiverDisplayName || receiverUser?.name || "",
          coin: perReceiverCoin,
          notificationText: buildGiftNotificationText(data?.userName || data?.senderUserName, giftExist?.name, giftCount, receiverDisplayName || receiverUser?.name),
        };

        io.in(data.liveStreamingId).emit("gift", giftPayload, senderUser, receiverUser, data?.senderUserName);
        io.in(data.liveStreamingId).emit("totalRoomCoins", totalReceivedCoins);

        // Broadcast Data: record this gift transaction for role-scoped
        // gift/earning history. Fire-and-forget so it never blocks the gift.
        recordRoomGift({
          roomId: data.liveStreamingId,
          roomType,
          senderUser,
          receiverUser,
          gift: giftExist,
          giftCount,
          giftAmount: perReceiverCoin,
          receiverEarning: receiverUserDiamond,
          rCoinForCashOut: settingJSON?.rCoinForCashOut,
        }).catch((giftHistoryError) => {
          console.error("recordRoomGift async error", giftHistoryError);
        });

        if (roomLevelChanged && liveUser && data.liveStreamingId) {
          emitRoomSeatState(io, data.liveStreamingId, liveUser);
        }

        if (senderWonLuckyGift) {
          io.in("globalRoom:" + data?.senderUserId).emit("luckyGift", senderLuckyBonus);

          await Wallet.create({
            userId: senderUser._id,
            diamond: senderLuckyBonus,
            type: 22,
            isIncome: true,
            otherUserId: receiverUser._id,
            giftId: giftExist?._id || null,
            giftCount: giftCount || null,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          });
        }

        // The sender/receiver/live documents were already persisted in the
        // synchronous save above. Re-saving the same mongoose documents here
        // caused ParallelSaveError and could overwrite the freshly-saved
        // balances with a stale in-memory copy — which is one reason coins
        // appeared to revert after sending a gift. Only the agency reward (a
        // separate document set) still needs to be awaited.
        Promise.allSettled([agencySavePromise]).catch((saveError) => {
          console.error("gift async persistence error", saveError);
        });

        if (liveType === "audio") {
          Promise.allSettled([
            updateCpGiftProgress(senderUser._id, receiverUser._id, perReceiverCoin),
            updateFriendGiftProgress(senderUser._id, receiverUser._id, perReceiverCoin),
          ]).catch((progressError) => {
            console.error("gift relationship progress async update error", progressError);
          });
        }

        const pkLiveUser = await LiveUser.findOne({ liveUserId: receiverUser?._id, audio: false });
        console.log("pkLiveUser.isPkMode =======================", pkLiveUser?.isPkMode);

        if (pkLiveUser && pkLiveUser.isPkMode) {
          const [pkGiftHistory, liveUser1, liveUser2] = await Promise.all([
            PkGiftHistory({
              giftId: gift?._id,
              userId: data.senderUserId,
              liveStreamingId: data.liveStreamingId,
            }).save(),
            LiveUser.findOne({
              audio: false,
              _id: pkLiveUser._id,
            }),
            LiveUser.findOne({
              audio: false,
              liveUserId: pkLiveUser?.pkConfig?.host2Id,
            }),
          ]);

          // pkGiftTopUserFunc(data); // for top 3 user  new func

          if (liveUser1) {
            liveUser1.pkConfig.localRank += perReceiverCoin;
            liveUser1.pkConfig.host1Details.rCoin += perReceiverCoin;
            liveUser1.rCoin += perReceiverCoin;
          }

          if (liveUser2) {
            liveUser2.pkConfig.remoteRank += perReceiverCoin;
            liveUser2.pkConfig.host2Details.rCoin += perReceiverCoin;
          }

          await Promise.all([liveUser1?.save(), liveUser2?.save()]);

          var duration = Math.round((new Date(liveUser1?.pkEndTime).getTime() - new Date().getTime()) / 1000);
          if (duration < 0) duration = 0;

          const [responseForUser1, responseForUser2, sockets1, sockets2] = await Promise.all([
            LiveUser.aggregate([
              {
                $match: { _id: { $eq: liveUser2?._id } },
              },
              { $addFields: { duration: duration } },
              {
                $project: {
                  _id: 1,
                  liveUserId: 1,
                  name: 1,
                  country: 1,
                  image: 1,
                  token: 1,
                  channel: 1,
                  rCoin: 1,
                  avatarFrameImage: 1,
                  countryFlagImage: 1,
                  diamond: 1,
                  username: 1,
                  duration: 1,
                  isVIP: 1,
                  age: 1,
                  pkEndTime: 1,
                  pkIdentity: 1,
                  pkConfig: 1,
                  isPkMode: 1,
                  liveStreamingId: 1,
                  agoraUID: 1,
                  view: { $size: "$view" },
                },
              },
            ]),
            LiveUser.aggregate([
              {
                $match: { _id: { $eq: liveUser1?._id } },
              },
              { $addFields: { duration: duration } },
              {
                $project: {
                  _id: 1,
                  liveUserId: 1,
                  name: 1,
                  country: 1,
                  image: 1,
                  token: 1,
                  channel: 1,
                  rCoin: 1,
                  avatarFrameImage: 1,
                  countryFlagImage: 1,
                  diamond: 1,
                  username: 1,
                  duration: 1,
                  isVIP: 1,
                  age: 1,
                  pkEndTime: 1,
                  pkIdentity: 1,
                  pkConfig: 1,
                  isPkMode: 1,
                  liveStreamingId: 1,
                  agoraUID: 1,
                  view: { $size: "$view" },
                },
              },
            ]),
            io.in("globalRoom:" + pkLiveUser?._id?.toString()).fetchSockets(),
            io
              .in("globalRoom:" + pkLiveUser?.pkConfig?.host2Id) // other pk liveUser
              .fetchSockets(),
          ]);

          sockets1?.length
            ? sockets1[0].join(liveUser1?.pkConfig?.host1LiveId) // if receiverUserId disconnected then again join
            : console.log("sockets1 not able to emit in normalUserGift");

          if (liveUser1?.pkConfig?.host1LiveId) {
            io.in(liveUser1?.pkConfig?.host1LiveId).emit("pkAnswer", {
              type: 2,
              data: responseForUser2[0],
            });
          }

          sockets2?.length
            ? sockets2[0].join(liveUser2?.pkConfig?.host1LiveId) // join in liveStreamingId
            : console.log("sockets2 not able to emit in normalUserGift");

          if (liveUser2?.pkConfig?.host1LiveId) {
            io.in(liveUser2?.pkConfig?.host1LiveId).emit("pkAnswer", {
              type: 2,
              data: responseForUser1[0], // join liveUser emit  in liveStreaming for rCoin update
            });
          }

          if (liveUser2?.pkConfig?.host1LiveId) {
            io.in(liveUser2.pkConfig.host1LiveId).emit("gift", giftPayload, senderUser, receiverUser, data?.senderUserName);
          }

          console.log("liveUser1.pkConfig.host1LiveId ==============", liveUser1?.pkConfig?.host1LiveId);
          console.log("liveUser2.pkConfig.host1LiveId ==============", liveUser2?.pkConfig?.host1LiveId);

          const abc = io.sockets.adapter.rooms.get(liveUser1?.pkConfig?.host1LiveId);
          console.log("liveUser1.pkConfig.host1LiveId SSS =====================", abc);

          const xyz = io.sockets.adapter.rooms.get(liveUser2?.pkConfig?.host1LiveId);
          console.log("liveUser2?.pkConfig?.host1LiveId SSS =====================", xyz);
        }

        await FansRanking.create({
          userId: senderUser._id,
          otherUserId: receiverUser._id,
          diamond: perReceiverCoin,
          type: 0,
          isIncome: false,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          isAudio: liveUser?.audio || false,
          isPkMode: liveUser?.isPkMode || false,
          roomType: roomType,
          roomId: liveUser?.liveUserId, //always be receiver user who is live and earn the coin
        });

        // if (senderUser._id.toString() !== receiverUser._id.toString()) {
        const liveUserExist = await LiveUser.findOne({ liveStreamingId: new mongoose.Types.ObjectId(data?.liveStreamingId) });

        const historyData = [];

        if (isSelfGift) {
          historyData.push({
            userId: senderUser._id,
            diamond: perReceiverCoin,
            type: 0,
            isIncome: false,
            otherUserId: receiverUser._id,
            giftId: giftExist?._id || null,
            giftCount: giftCount || null,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
            isAudio: liveUserExist?.audio || false,
            isPkMode: liveUserExist?.isPkMode || false,
            roomType: roomType,
          });
        }

        historyData.push({
          userId: receiverUser._id,
          rCoin: perReceiverCoin,
          type: 0,
          isIncome: true,
          otherUserId: senderUser._id,
          giftId: giftExist?._id || null,
          giftCount: giftCount || null,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          isAudio: liveUserExist?.audio || false,
          isPkMode: liveUserExist?.isPkMode || false,
          roomType: roomType,
        });

        await Wallet.insertMany(historyData);
        // }

        try {
          const updatedLiveStreaming = await LiveStreamingHistory.findOneAndUpdate(
            { _id: data.liveStreamingId },
            {
              $inc: { rCoin: perReceiverCoin, gifts: giftCount },
              $set: { endTime: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }) },
            },
            { new: true }
          );

          if (!updatedLiveStreaming) {
            console.error("LiveStreamingHistory not found for ID:", data?.liveStreamingId);
          } else {
            console.log("Updated LiveStreamingHistory:", updatedLiveStreaming);
          }
        } catch (error) {
          console.error("Error updating LiveStreamingHistory:", error);
        }
      }
    }
  });

  socket.on("addView", async (data) => {
    console.log("data in addView: ", data);
    const [liveStreamingHistory, liveUser, user] = await Promise.all([
      LiveStreamingHistory.findById(data.liveStreamingId),
      LiveUser.findById(data.liveUserMongoId),
      User.findById(data.userId).populate("level").populate("tags.tag").populate("badges.badge").lean()
    ]);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in addView");

    if (liveUser) {
      const isRoomHost = String(liveUser.liveUserId || "") === String(data.userId || "");
      const joinPayload = applyStealthToJoin(user, data, isRoomHost);
      const isVIPVal = user ? !!user.isVIP : (data.isVIP === true || data.isVIP === "true" || data.isVIP === 1 || data.isVIP === "1");
      const isCoinSellerVal = user ? !!user.isCoinSeller : (data.isCoinSeller === true || data.isCoinSeller === "true" || data.isCoinSeller === 1 || data.isCoinSeller === "1");
      const isAgencyVal = user ? !!user.isAgency : (data.isAgency === true || data.isAgency === "true" || data.isAgency === 1 || data.isAgency === "1");
      const isHostVal = user ? !!user.isHost : (data.isHost === true || data.isHost === "true" || data.isHost === 1 || data.isHost === "1");
      const levelVal = user ? user.level : data.level;
      const tagsVal = user ? user.tags : data.tags;
      const badgesVal = user ? user.badges : data.badges;
      const viewName = joinPayload.name || data.name;
      const viewImage = joinPayload.image || "";
      const viewFrame = joinPayload.avatarFrame || "";

      Object.assign(data, joinPayload);

      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "view.userId": data.userId,
      });

      if (joinedUserExist) {
        await LiveUser.updateOne(
          { _id: liveUser._id, "view.userId": data.userId },
          {
            $set: {
              "view.$.userId": data.userId,
              "view.$.image": viewImage,
              "view.$.name": viewName,
              "view.$.gender": data.gender,
              "view.$.avatarFrameImage": viewFrame,
              "view.$.country": data.country,
              "view.$.isVIP": isVIPVal,
              "view.$.isCoinSeller": isCoinSellerVal,
              "view.$.isAgency": isAgencyVal,
              "view.$.isHost": isHostVal,
              "view.$.level": levelVal,
              "view.$.tags": tagsVal,
              "view.$.badges": badgesVal,
              "view.$.fcmToken": data.fcmToken,
              "view.$.notification": data.notification,
              "view.$.isAdd": true,
            },
          }
        );
      } else {
        liveUser.view.push({
          userId: data.userId,
          image: viewImage,
          country: data.country,
          gender: data.gender,
          avatarFrameImage: viewFrame,
          name: viewName,
          isVIP: isVIPVal,
          isCoinSeller: isCoinSellerVal,
          isAgency: isAgencyVal,
          isHost: isHostVal,
          level: levelVal,
          tags: tagsVal,
          badges: badgesVal,
          fcmToken: data.fcmToken,
          notification: data.notification,
          isAdd: true,
        });

        await liveUser.save();
      }
    }

    const _liveUser = await LiveUser.findById(data.liveUserMongoId);

    if (liveStreamingHistory && _liveUser) {
      liveStreamingHistory.user = _liveUser.view.length;
      liveStreamingHistory.endTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      liveStreamingHistory.momentEndTime = moment(new Date()).format("HH:mm:ss");
      await liveStreamingHistory.save();

      let duration = 0;

      if (_liveUser.pkEndTime !== null) {
        duration = Math.round((new Date(_liveUser?.pkEndTime).getTime() - new Date().getTime()) / 1000);
      } else {
        duration = 0;
      }

      const liveUser = await LiveUser.aggregate([
        { $match: { _id: _liveUser._id } },
        {
          $addFields: {
            duration: duration,
            view: { $size: "$view" },
          },
        },
      ]);

      const socket1 = await io.in(data.liveStreamingId).fetchSockets();
      console.log("SOCKET.length .... addView  ", socket1?.length);

      io.in(data.liveStreamingId).emit("view", _liveUser.view, data);
      io.in(data.liveStreamingId).emit("hostDetailsForAudience", liveUser[0]);
      io.in(data.liveStreamingId).emit("seat", liveUser[0], null);

      const activeViewsCount = _liveUser.view ? _liveUser.view.filter(v => v.isAdd === true).length : 0;
      io.emit("update_participant_count", { liveStreamingId: data.liveStreamingId, count: activeViewsCount });

      //for calljoin
      const liveUserOfcalljoin = await LiveUser.aggregate([
        { $match: { _id: _liveUser._id } },
        {
          $project: {
            requested: 1,
            participants: {
              $filter: {
                input: "$requested",
                cond: { $eq: ["$$this.isAccepted", true] },
              },
            },
          },
        },
      ]);

      io.in(data.liveStreamingId).emit("participants", liveUserOfcalljoin[0]?.participants);
      io.in(data.liveStreamingId).emit("requested", liveUserOfcalljoin[0]?.requested);
      io.in(data.liveStreamingId).emit("addUser", data);

      let time = (new Date() - _liveUser.createdAt) / 1000; //time difference in seconds between the current date and the creation date of the _liveUser account
      socket.emit("time", parseInt(time)); //to all connected clients
    }
  });

  socket.on("lessView", async (data) => {
    console.log("lessView data: ", data);

    const liveStreamingHistory = await LiveStreamingHistory.findById(data?.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].leave(data.liveStreamingId) : console.log("socket1 not able to join in lessView");

    await LiveUser.updateOne(
      { _id: data.liveUserMongoId, "view.userId": data.userId },
      {
        $set: {
          "view.$.isAdd": false,
        },
      }
    );

    const updatedLiveUser = await LiveUser.findById(data.liveUserMongoId);
    if (updatedLiveUser) {
      const activeViewsCount = updatedLiveUser.view ? updatedLiveUser.view.filter(v => v.isAdd === true).length : 0;
      if (activeViewsCount === 0 && updatedLiveUser.isHostExists === false) {
        updatedLiveUser.isActive = false;
        await updatedLiveUser.save();
        console.log("Room auto-deactivated because everyone left (lessView).");
        io.emit("room_state_update", { liveUser: updatedLiveUser, action: "inactive" });
      } else {
        io.emit("update_participant_count", { liveStreamingId: data.liveStreamingId, count: activeViewsCount });
      }
    }

    const [liveUser, _liveUser] = await Promise.all([
      LiveUser.findOne({
        _id: data.liveUserMongoId,
        "view.isAdd": true,
      }),
      LiveUser.aggregate([
        {
          $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
        },
        {
          $addFields: {
            view: { $size: "$view" },
          },
        },
      ]),
    ]);

    if (liveStreamingHistory) {
      liveStreamingHistory.endTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      liveStreamingHistory.momentEndTime = moment(new Date()).format("HH:mm:ss");
      await liveStreamingHistory.save();
    }

    await io.in(data.liveStreamingId).emit("view", liveUser ? liveUser.view : [], null);
    io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);

    //for calljoin
    const liveUserOfcalljoin = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data?.liveUserMongoId) },
      },
      {
        $project: {
          requested: 1,
          participants: {
            $filter: {
              input: "$requested",
              cond: { $eq: ["$$this.isAccepted", true] },
            },
          },
        },
      },
    ]);

    console.log("liveUserOfcalljoin in lessView ==================", liveUserOfcalljoin);

    io.in(data.liveStreamingId).emit("participants", liveUserOfcalljoin[0]?.participants);
    io.in(data.liveStreamingId).emit("requested", liveUserOfcalljoin[0]?.requested);
  });

  socket.on("liveHostEnd", async (data) => {
    console.log("liveHostEnd data:      ===============================================", data);

    const liveStreamingHistory = await LiveStreamingHistory.findById(data?.liveStreamingId);
    if (liveStreamingHistory) {
      liveStreamingHistory.endTime = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Kolkata",
      });

      liveStreamingHistory.momentEndTime = moment(new Date()).format("HH:mm:ss");

      function formatSecondsToTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        const formattedHours = String(hours).padStart(2, "0");
        const formattedMinutes = String(minutes).padStart(2, "0");
        const formattedSeconds = String(remainingSeconds).padStart(2, "0");

        return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
      }

      liveStreamingHistory.duration = formatSecondsToTime(data?.time);
      await liveStreamingHistory.save();
      console.log("liveStreamingHistory Updated in liveHostEnd:   ");
    }
    await trackHostWorkEnd(
      data?.liveUserId,
      data?.liveStreamingId,
      liveStreamingHistory?.audio,
      "HOST_END"
    );
    const liveUser = await LiveUser.findOne({
      liveUserId: data?.liveUserId,
      liveStreamingId: data?.liveStreamingId,
    });

    if (liveUser?.isPkMode && liveUser?.pkIdentity?.count === 0) {
      console.log("liveUser.isPkMode == true && count = 0  ");

      var duration = Math.round((new Date(liveUser.pkEndTime).getTime() - new Date().getTime()) / 1000);
      if (duration < 0) {
        duration = 0;
      }

      await LiveUser.updateMany({ "pkIdentity.pkId": liveUser.pkIdentity.pkId }, { "pkIdentity.count": 1 }, { new: true });

      if (liveUser?.pkConfig?.localRank > liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 2 }, { new: true });
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 1 }, { new: true });
      } else if (liveUser?.pkConfig?.localRank < liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 1 }, { new: true });
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 2 }, { new: true });
      } else if (liveUser?.pkConfig?.localRank == liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 1 }, { new: true });
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 2 }, { new: true });
      }

      await recordPkBattle(liveUser, "HOST_END");

      const responseForUser1 = await LiveUser.aggregate([
        {
          $match: {
            liveUserId: { $eq: liveUser.pkConfig.host2Id },
          },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            diamond: 1,
            username: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            pkConfig: 1,
            isPkMode: 1,
            pkIdentity: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            view: { $size: "$view" },
          },
        },
      ]);

      const responseForUser2 = await LiveUser.aggregate([
        {
          $match: { _id: { $eq: liveUser._id } },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            diamond: 1,
            username: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            pkConfig: 1,
            pkIdentity: 1,
            isPkMode: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            view: { $size: "$view" },
          },
        },
      ]);

      const socket1 = await io.in("globalRoom:" + data.HOST_1_ID).fetchSockets();
      socket1?.length ? socket1[0].join(liveUser.pkConfig.host1LiveId) : console.log("data.HOST_1_ID not able to join in singleLiveUser");

      const socket2 = await io.in("globalRoom:" + data.HOST_2_ID).fetchSockets();
      socket2?.length ? socket2[0].join(liveUser.pkConfig.host2LiveId) : console.log("data.HOST_2_ID not able to join in singleLiveUser");

      const abc = io.sockets.adapter.rooms.get(liveUser.pkConfig.host1LiveId);
      console.log("ROOM =====liveUser.pkConfig.host1LiveId ======", liveUser.pkConfig.host1LiveId, abc);

      const xyz = io.sockets.adapter.rooms.get(liveUser.pkConfig.host2LiveId);
      console.log("ROOM ======  liveUser.pkConfig.host2LiveId =====: ", liveUser.pkConfig.host2LiveId, xyz);
      console.log("pkEnd EMIT ++++++++++++++++++++");

      socket.in(liveUser.pkConfig.host1LiveId).emit("pkEnd", {
        data: responseForUser2[0],
        winner: responseForUser2[0].pkConfig.isWinner == 2 ? responseForUser2[0].pkConfig.host1Details : responseForUser2[0].pkConfig.host2Details,
      });
      socket.in(liveUser.pkConfig.host2LiveId).emit("pkEnd", {
        data: responseForUser1[0],
        winner: responseForUser1[0].pkConfig.isWinner == 2 ? responseForUser1[0].pkConfig.host1Details : responseForUser1[0].pkConfig.host2Details,
      });

      await LiveUser.updateMany(
        { "pkIdentity.pkId": { $eq: liveUser?.pkIdentity.pkId } },
        {
          $set: {
            isPkMode: false,
            pkEndTime: null,
            //"pkIdentity.count": 0,
            "pkIdentity.pkId": null,
            "pkConfig.host1Id": null,
            "pkConfig.host2Id": null,
            "pkConfig.host1Token": null,
            "pkConfig.host2Token": null,
            "pkConfig.host1Name": null,
            "pkConfig.host2Name": null,
            "pkConfig.host1UniqueId": null,
            "pkConfig.host2UniqueId": null,
            "pkConfig.host1Image": null,
            "pkConfig.host2Image": null,
            "pkConfig.host1Channel": null,
            "pkConfig.host2Channel": null,
            "pkConfig.host1LiveId": null,
            "pkConfig.host2LiveId": null,
            "pkConfig.host1AgoraUID": 0,
            "pkConfig.host2AgoraUID": 0,
            "pkConfig.localRank": 0,
            "pkConfig.remoteRank": 0,
            "pkConfig.isWinner": 0,
            "pkConfig.host1Details.name": null,
            "pkConfig.host1Details.uniqueId": null,
            "pkConfig.host1Details.rCoin": 0,
            "pkConfig.host1Details.avatarFrameImage": null,
            "pkConfig.host1Details.countryFlagImage": null,
            "pkConfig.host1Details.image": null,
            "pkConfig.host1Details.country": null,
            "pkConfig.host1Details.isVIP": null,
            "pkConfig.host2Details.name": null,
            "pkConfig.host2Details.uniqueId": null,
            "pkConfig.host2Details.rCoin": 0,
            "pkConfig.host1Details.avatarFrameImage": null,
            "pkConfig.host2Details.countryFlagImage": null,
            "pkConfig.host2Details.image": null,
            "pkConfig.host2Details.country": null,
            "pkConfig.host2Details.isVIP": null,
          },
        },
        { new: true }
      );
    } else {
      console.log("pkEnd EMIT ++++++++++++++++++++ Pk is Not start for this ");
      console.log("else ============ liveHostEnd =============");
      socket.in("globalRoom:" + data.HOST_1_ID).emit("pkEnd", "Pk is Not start for this Host");
      socket.in("globalRoom:" + data.HOST_2_ID).emit("pkEnd", "Pk is Not start for this Host");
    }

    //if (liveUser) await liveUser.deleteOne();

    io.in(data.liveStreamingId).emit("liveHostEnd", "end");
    io?.socketsLeave(data.liveStreamingId);

    if (liveUser && !liveUser.audio) {
      await liveUser.deleteOne();
      io?.socketsLeave(data.liveStreamingId);
    }
  });

  //pk
  socket.on("singleLiveUser", async (data) => {
    console.log("singleLiveUser Data ============================================================", data);

    let liveUser = data.userId
      ? await LiveUser.findOne({ liveUserId: data.userId })
      : null;
    if (data.liveStreamingId) {
      const sid = data.liveStreamingId;
      const or = [{ liveStreamingId: sid }];
      if (mongoose.isValidObjectId(sid)) {
        const oid = new mongoose.Types.ObjectId(sid);
        or.push({ liveStreamingId: oid });
        or.push({ _id: oid });
      }
      liveUser = await LiveUser.findOne({ $or: or });
    }
    if (!liveUser) {
      socket.emit("isLiveUser", data);
      if (data.joinUserId) {
        io.in("globalRoom:" + data.joinUserId).emit("isLiveUser", data);
      }
      return;
    }

    if (!data.type) {
      data.type = liveUser.audio ? "audio" : "other";
    }

    const hostGlobalRoom = "globalRoom:" + (liveUser.liveUserId?.toString() || data.userId || "");
    const socket1 = await io.in(hostGlobalRoom).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in singleLiveUser");

    socket.join(data.liveStreamingId);

    var duration = Math.round((new Date(liveUser.pkEndTime).getTime() - new Date().getTime()) / 1000);

    if (duration < 0 || isNaN(duration)) {
      duration = 0;
    }

    if (data?.type?.trim()?.toLowerCase() === "audio") {
      const liveUser_ = await LiveUser.aggregate([
        {
          $match: { _id: { $eq: liveUser._id }, audio: true },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            diamond: 1,
            username: 1,
            uniqueId: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            pkEndTime: 1,
            pkConfig: 1,
            pkIdentity: 1,
            isPkMode: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            filter: 1,
            audio: 1,
            background: 1,
            roomName: 1,
            roomImage: 1,
            seat: 1,
            view: { $size: "$view" },
          },
        },
      ]);
      console.log("liveUser audio =============================================: ", liveUser_[0]?.liveStreamingId);

      socket.emit("dummy", liveUser_[0]);
    }

    if (data?.type?.trim()?.toLowerCase() === "other") {
      const liveUser_ = await LiveUser.aggregate([
        {
          $match: { liveStreamingId: { $eq: new mongoose.Types.ObjectId(data.liveStreamingId) } },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            diamond: 1,
            username: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            pkEndTime: 1,
            pkConfig: 1,
            pkIdentity: 1,
            isPkMode: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            filter: 1,
            view: { $size: "$view" },
          },
        },
      ]);
      console.log("liveUser other =============================================: ", liveUser_[0]?.liveStreamingId);

      socket.emit("dummy", liveUser_[0]);
    }
  });

  socket.on("pkRequest", async (data) => {
    console.log("PKREQUEST ....................................................................................", data);

    if (data.directCutRequestByHost) {
      console.log("directCutRequestByHost in if");

      io.in("globalRoom:" + data?.HOST_2_ID).emit("pkRequest", null, data);
    } else {
      console.log("directCutRequestByHost in else");

      if (data?.HOST_2_ID) {
        io.in("globalRoom:" + data?.HOST_2_ID).emit("pkRequest", data);
      } else {
        console.log("come in ne host_1_Id in pkRequest");

        const liveUser = await LiveUser.findOne({
          liveUserId: { $ne: data?.HOST_1_ID },
        });
        io.in("globalRoom:" + liveUser.liveUserId).emit("pkRequest", data);
      }
    }
  });

  socket.on("pkAnswer", async (data) => {
    console.log("PK ANSWER ..........................................................", data);

    const [user1, user2] = await Promise.all([User.findById(data.HOST_1_ID), User.findById(data.HOST_2_ID)]);

    if (!user1) io.in("globalRoom:" + data.HOST_1_ID).emit("pkAnswer", "Host 1 is Not Found");
    if (!user2) io.in("globalRoom:" + data.HOST_2_ID).emit("pkAnswer", "Host 2 is Not Found");

    if (data?.isAccept) {
      console.log("isAccept true");

      const uid = 0;
      const uid1 = data.HOST_2_AGORA_ID;
      const uid2 = data.HOST_2_AGORA_ID;

      const role = RtcRole.PUBLISHER;
      const expirationTimeInSeconds = 24 * 3600;
      const currentTimestamp = Math.floor(Date.now() / 1000);
      const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

      const [mainToken1, mainToken2, token1, token2] = await Promise.all([
        RtcTokenBuilder.buildTokenWithUid(settingJSON?.agoraKey, settingJSON?.agoraCertificate, data.HOST_2_CHANNEL, 0, role, privilegeExpiredTs),
        RtcTokenBuilder.buildTokenWithUid(settingJSON?.agoraKey, settingJSON?.agoraCertificate, data.HOST_1_CHANNEL, 0, role, privilegeExpiredTs),
        RtcTokenBuilder.buildTokenWithUid(settingJSON?.agoraKey, settingJSON?.agoraCertificate, data.HOST_2_CHANNEL, uid2, role, privilegeExpiredTs),
        RtcTokenBuilder.buildTokenWithUid(settingJSON?.agoraKey, settingJSON?.agoraCertificate, data.HOST_1_CHANNEL, uid2, role, privilegeExpiredTs),
      ]);

      Date.prototype.addMinutes = function (h) {
        this.setTime(this.getTime() + h * 1000);
        return this;
      };

      let pkTime = settingJSON.pkEndTime ? settingJSON.pkEndTime : 300;
      console.log("pkTime : ", pkTime);

      const endTime = new Date().addMinutes(pkTime);

      var duration = Math.round((endTime - new Date().getTime()) / 1000);
      if (duration < 0) duration = 0;

      const pkId = Math.floor(Math.random() * 10000000) + 99999999;

      const [liveUser1, liveUser2] = await Promise.all([
        LiveUser.findOneAndUpdate(
          {
            audio: false,
            liveUserId: data?.HOST_1_ID,
          },
          {
            $set: {
              isPkMode: true,
              pkEndTime: endTime,
              "pkIdentity.pkId": pkId,
              "pkIdentity.count": 0,
              "pkConfig.host1Id": data?.HOST_1_ID,
              "pkConfig.host2Id": data?.HOST_2_ID,
              "pkConfig.host1Image": data?.HOST_1_IMAGE,
              "pkConfig.host2Image": data?.HOST_2_IMAGE,
              "pkConfig.host1Token": mainToken2,
              "pkConfig.host2Token": token1,
              "pkConfig.host1Name": data?.HOST_1_NAME,
              "pkConfig.host2Name": data?.HOST_2_NAME,
              "pkConfig.host1UniqueId": data?.HOST_1_UNIQUEID,
              "pkConfig.host2UniqueId": data?.HOST_2_UNIQUEID,
              "pkConfig.host1Channel": data?.HOST_1_CHANNEL,
              "pkConfig.host2Channel": data?.HOST_2_CHANNEL,
              "pkConfig.host1LiveId": data?.HOST_1_LIVEID,
              "pkConfig.host2LiveId": data?.HOST_2_LIVEID,
              "pkConfig.host1AgoraUID": data?.HOST_1_AGORA_ID,
              "pkConfig.host2AgoraUID": data?.HOST_2_AGORA_ID,
              "pkConfig.host1Details.name": user1?.name,
              "pkConfig.host1Details.uniqueId": user1?.uniqueId,
              "pkConfig.host1Details.rCoin": user1?.rCoin,
              "pkConfig.host1Details.image": user1?.image,
              "pkConfig.host1Details.country": user1?.country,
              "pkConfig.host1Details.isVIP": user1?.isVIP,
              "pkConfig.host1Details.avatarFrameImage": user1?.avatarFrameImage,
              "pkConfig.host1Details.countryFlagImage": user1?.countryFlagImage,
              "pkConfig.host2Details.name": user2?.name,
              "pkConfig.host2Details.uniqueId": user2?.uniqueId,
              "pkConfig.host2Details.rCoin": user2?.rCoin,
              "pkConfig.host2Details.avatarFrameImage": user2?.avatarFrameImage,
              "pkConfig.host2Details.countryFlagImage": user2?.countryFlagImage,
              "pkConfig.host2Details.image": user2?.image,
              "pkConfig.host2Details.country": user2?.country,
              "pkConfig.host2Details.isVIP": user2?.isVIP,
            },
          },
          { new: true }
        ),
        LiveUser.findOneAndUpdate(
          {
            audio: false,
            liveUserId: data?.HOST_2_ID,
          },
          {
            $set: {
              isPkMode: true,
              pkEndTime: endTime,
              "pkIdentity.pkId": pkId,
              "pkIdentity.count": 0,
              "pkConfig.host1Id": data?.HOST_2_ID,
              "pkConfig.host2Id": data?.HOST_1_ID,
              "pkConfig.host1Image": data?.HOST_2_IMAGE,
              "pkConfig.host2Image": data?.HOST_1_IMAGE,
              "pkConfig.host1Token": mainToken1,
              "pkConfig.host2Token": token2,
              "pkConfig.host1Name": data?.HOST_2_NAME,
              "pkConfig.host2Name": data?.HOST_1_NAME,
              "pkConfig.host1UniqueId": data?.HOST_2_UNIQUEID,
              "pkConfig.host2UniqueId": data?.HOST_1_UNIQUEID,
              "pkConfig.host1Channel": data?.HOST_2_CHANNEL,
              "pkConfig.host2Channel": data?.HOST_1_CHANNEL,
              "pkConfig.host1LiveId": data?.HOST_2_LIVEID,
              "pkConfig.host2LiveId": data?.HOST_1_LIVEID,
              "pkConfig.host1AgoraUID": data?.HOST_1_AGORA_ID,
              "pkConfig.host2AgoraUID": data?.HOST_2_AGORA_ID,
              "pkConfig.host1Details.name": user2?.name,
              "pkConfig.host1Details.uniqueId": user2?.uniqueId,
              "pkConfig.host1Details.rCoin": user2?.rCoin,
              "pkConfig.host1Details.image": user2?.image,
              "pkConfig.host1Details.country": user2?.country,
              "pkConfig.host1Details.avatarFrameImage": user2?.avatarFrameImage,
              "pkConfig.host1Details.countryFlagImage": user2?.countryFlagImage,
              "pkConfig.host1Details.isVIP": user2?.isVIP,
              "pkConfig.host2Details.name": user1?.name,
              "pkConfig.host2Details.uniqueId": user1?.uniqueId,
              "pkConfig.host2Details.rCoin": user1?.rCoin,
              "pkConfig.host2Details.image": user1?.image,
              "pkConfig.host2Details.country": user1?.country,
              "pkConfig.host2Details.avatarFrameImage": user1?.avatarFrameImage,
              "pkConfig.host2Details.countryFlagImage": user1?.countryFlagImage,
              "pkConfig.host2Details.isVIP": user1?.isVIP,
            },
          },
          { new: true }
        ),
      ]);

      const [responseForUser1, responseForUser2, sockets1, sockets2] = await Promise.all([
        LiveUser.aggregate([
          {
            $match: {
              audio: false,
              _id: { $eq: liveUser2?._id },
            },
          },
          { $addFields: { duration: duration } },
          {
            $project: {
              _id: 1,
              liveUserId: 1,
              name: 1,
              country: 1,
              image: 1,
              token: 1,
              channel: 1,
              rCoin: 1,
              diamond: 1,
              username: 1,
              duration: 1,
              isVIP: 1,
              age: 1,
              pkConfig: 1,
              pkIdentity: 1,
              isPkMode: 1,
              avatarFrameImage: 1,
              countryFlagImage: 1,
              liveStreamingId: 1,
              agoraUID: 1,
              view: { $size: "$view" },
            },
          },
        ]),
        LiveUser.aggregate([
          {
            $match: {
              audio: false,
              _id: { $eq: liveUser1?._id },
            },
          },
          { $addFields: { duration: duration } },
          {
            $project: {
              _id: 1,
              liveUserId: 1,
              name: 1,
              country: 1,
              image: 1,
              token: 1,
              channel: 1,
              rCoin: 1,
              diamond: 1,
              username: 1,
              duration: 1,
              isVIP: 1,
              age: 1,
              pkConfig: 1,
              pkIdentity: 1,
              isPkMode: 1,
              liveStreamingId: 1,
              avatarFrameImage: 1,
              countryFlagImage: 1,
              agoraUID: 1,
              view: { $size: "$view" },
            },
          },
        ]),
        io.in("globalRoom:" + data?.HOST_1_ID).fetchSockets(),
        io.in("globalRoom:" + data?.HOST_2_ID).fetchSockets(),
      ]);

      const host1LiveIdSockets = io.sockets.adapter.rooms.get(data?.HOST_2_LIVEID);
      console.log("ROOM ==== pkAnswer host1LiveId sockets =========: ", liveUser1?.pkConfig?.host1LiveId, host1LiveIdSockets);

      const host2LiveIdSockets = io.sockets.adapter.rooms.get(data?.HOST_1_LIVEID);
      console.log("ROOM ====== pkAnswer host1LiveId sockets =========: ", liveUser2?.pkConfig?.host1LiveId, host2LiveIdSockets);

      sockets1?.length ? sockets1[0].join(data?.HOST_1_LIVEID) : console.log("sockets1 not able to join in pkAnswer");
      sockets2?.length ? sockets2[0].join(data?.HOST_2_LIVEID) : console.log("sockets2 not able to join in pkAnswer");

      //user
      io.to(data?.HOST_2_LIVEID)
        .except("globalRoom:" + data?.HOST_2_ID)
        .emit("pkAnswer", {
          type: 1,
          data: responseForUser1[0],
        });
      io.to(data?.HOST_1_LIVEID)
        .except("globalRoom:" + data?.HOST_1_ID)
        .emit("pkAnswer", {
          type: 1,
          data: responseForUser2[0],
        });

      //host
      io.in("globalRoom:" + data?.HOST_2_ID).emit("pkAnswer", {
        type: 0,
        data: responseForUser1[0],
      });
      io.in("globalRoom:" + data?.HOST_1_ID).emit("pkAnswer", {
        type: 0,
        data: responseForUser2[0],
      });
    } else {
      console.log("isAccept false");

      const HOST_1_LIVEID = await LiveStreamingHistory.findById(data.HOST_1_LIVEID);
      if (HOST_1_LIVEID) {
        console.log("HOST_1_LIVEID");

        const socket1 = await io.in("globalRoom:" + data.HOST_1_ID).fetchSockets();
        socket1?.length ? socket1[0].join(data.HOST_1_LIVEID) : console.log("socket1 not able to join in HOST_1_ID");

        const xyz = io.sockets.adapter.rooms.get(data.HOST_1_LIVEID);
        console.log("adapter sockets in pkAnswer isAccept false ==============================: ", xyz);

        io.in(data.HOST_1_LIVEID).emit("pkAnswer", data);
      }
    }
  });

  const eventQueue = [];
  let isProcessingPkEndQueue = false;

  async function processPkEndQueue() {
    console.log("processPkEndQueue called");

    if (isProcessingPkEndQueue) return;
    isProcessingPkEndQueue = true;

    while (eventQueue.length > 0) {
      console.log("eventQueue length > 0 ");

      const eventData = eventQueue.shift();
      await processPkEndEvent(eventData);
    }

    isProcessingPkEndQueue = false;
  }

  async function processPkEndEvent(data) {
    console.log("processPkEndEvent called");

    const liveUser = await LiveUser.findOne({
      audio: false,
      liveUserId: new mongoose.Types.ObjectId(data.HOST_1_ID.trim()),
    });

    if (liveUser && liveUser.isPkMode && liveUser?.pkIdentity?.count === 0) {
      console.log("PK_END EMIT ===== liveUser.isPkMode == true count = 0");

      var duration = Math.round((new Date(liveUser.pkEndTime).getTime() - new Date().getTime()) / 1000);
      if (duration < 0) {
        duration = 0;
      }

      await LiveUser.updateMany({ "pkIdentity.pkId": liveUser.pkIdentity.pkId }, { "pkIdentity.count": 1 }, { new: true });

      if (liveUser?.pkConfig?.localRank > liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 2 }, { new: true });
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 1 }, { new: true });
      } else if (liveUser?.pkConfig?.localRank < liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 2 }, { new: true });
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 1 }, { new: true });
      } else if (liveUser?.pkConfig?.localRank == liveUser?.pkConfig?.remoteRank) {
        await LiveUser.findOneAndUpdate({ liveUserId: liveUser?.pkConfig.host2Id }, { "pkConfig.isWinner": 0 }, { new: true });
        await LiveUser.findOneAndUpdate({ _id: liveUser._id }, { "pkConfig.isWinner": 0 }, { new: true });
      }

      await recordPkBattle(liveUser, data?.LIVE_CUT_IN_BETWEEN ? "LIVE_CUT" : "TIMER");

      const responseForUser1 = await LiveUser.aggregate([
        {
          $match: {
            liveUserId: { $eq: liveUser.pkConfig.host2Id },
          },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            diamond: 1,
            username: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            pkConfig: 1,
            isPkMode: 1,
            pkIdentity: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            view: { $size: "$view" },
          },
        },
      ]);

      const responseForUser2 = await LiveUser.aggregate([
        {
          $match: { _id: { $eq: liveUser._id } },
        },
        { $addFields: { duration: duration } },
        {
          $project: {
            _id: 1,
            liveUserId: 1,
            name: 1,
            country: 1,
            image: 1,
            token: 1,
            channel: 1,
            rCoin: 1,
            diamond: 1,
            username: 1,
            duration: 1,
            isVIP: 1,
            age: 1,
            pkConfig: 1,
            pkIdentity: 1,
            isPkMode: 1,
            avatarFrameImage: 1,
            countryFlagImage: 1,
            liveStreamingId: 1,
            agoraUID: 1,
            view: { $size: "$view" },
          },
        },
      ]);
      console.log("pkEnd EMIT ++++++++++++++++++++  ");

      io.in("globalRoom:" + data.HOST_1_ID).emit("pkEnd", {
        data: responseForUser2[0],
        winner: responseForUser2[0]?.pkConfig?.isWinner == 2 ? responseForUser2[0]?.pkConfig?.host1Details : responseForUser2[0]?.pkConfig?.host2Details,
      });

      socket.in(liveUser.pkConfig.host1LiveId).emit("pkEnd", {
        data: responseForUser2[0],
        winner: responseForUser2[0].pkConfig.isWinner == 2 ? responseForUser2[0].pkConfig.host1Details : responseForUser2[0].pkConfig.host2Details,
      });

      io.in("globalRoom:" + data.HOST_2_ID).emit("pkEnd", {
        data: responseForUser1[0],
        winner: responseForUser1[0].pkConfig.isWinner == 2 ? responseForUser1[0].pkConfig.host1Details : responseForUser1[0].pkConfig.host2Details,
      });

      socket.to(liveUser.pkConfig.host2LiveId).emit("pkEnd", {
        data: responseForUser1[0],
        winner: responseForUser1[0].pkConfig.isWinner == 2 ? responseForUser1[0].pkConfig.host1Details : responseForUser1[0].pkConfig.host2Details,
      });

      await LiveUser.updateMany(
        { "pkIdentity.pkId": { $eq: liveUser?.pkIdentity.pkId } },
        {
          $set: {
            isPkMode: false,
            pkEndTime: null,
            //"pkIdentity.count": 0,
            "pkIdentity.pkId": null,
            "pkConfig.host1Id": null,
            "pkConfig.host2Id": null,
            "pkConfig.host1Token": null,
            "pkConfig.host2Token": null,
            "pkConfig.host1Name": null,
            "pkConfig.host2Name": null,
            "pkConfig.host1UniqueId": null,
            "pkConfig.host2UniqueId": null,
            "pkConfig.host1Image": null,
            "pkConfig.host2Image": null,
            "pkConfig.host1Channel": null,
            "pkConfig.host2Channel": null,
            "pkConfig.host1LiveId": null,
            "pkConfig.host2LiveId": null,
            "pkConfig.host1AgoraUID": 0,
            "pkConfig.host2AgoraUID": 0,
            "pkConfig.localRank": 0,
            "pkConfig.remoteRank": 0,
            "pkConfig.isWinner": 0,
            "pkConfig.host1Details.name": null,
            "pkConfig.host1Details.uniqueId": null,
            "pkConfig.host1Details.rCoin": 0,
            "pkConfig.host1Details.image": null,
            "pkConfig.host1Details.country": null,
            "pkConfig.host1Details.avatarFrameImage": null,
            "pkConfig.host1Details.countryFlagImage": null,
            "pkConfig.host1Details.isVIP": null,
            "pkConfig.host2Details.name": null,
            "pkConfig.host2Details.uniqueId": null,
            "pkConfig.host1Details.avatarFrameImage": null,
            "pkConfig.host2Details.countryFlagImage": null,
            "pkConfig.host2Details.rCoin": 0,
            "pkConfig.host2Details.image": null,
            "pkConfig.host2Details.country": null,
            "pkConfig.host2Details.isVIP": null,
          },
        },
        { new: true }
      );
    } else {
      socket.in("globalRoom:" + data.HOST_1_ID).emit("pkEnd", "Pk is Not start for this Host");
      socket.in("globalRoom:" + data.HOST_2_ID).emit("pkEnd", "Pk is Not start for this Host");
    }
  }

  socket.on("pkEnd", async (data) => {
    console.log("PK END ===================  DATA .....................................", data);
    eventQueue.push(data);
    processPkEndQueue();
  });

  //audio-room
  socket.on("roomName", async (data) => {
    console.log("roomName data: ", data);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });
    if (liveUser) {
      liveUser.roomName = data?.roomName;
      await liveUser.save();
    }

    const socket = await io.in(data.liveStreamingId).fetchSockets();
    console.log("socket in roomName:  ", socket.length);

    socket?.length ? socket[0].join(data.liveStreamingId) : console.log("socket not able to join in roomName");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("fetched  ", xyz);

    io.in(data.liveStreamingId).emit("roomName", data);
  });

  socket.on("roomWelcome", async (data) => {
    console.log("roomWelcome data: ", data);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });
    if (liveUser) {
      liveUser.roomWelcome = data?.roomWelcome;
      await liveUser.save();
    }

    const socket = await io.in(data.liveStreamingId).fetchSockets();
    console.log("socket in roomWelcome:  ", socket.length);

    socket?.length ? socket[0].join(data.liveStreamingId) : console.log("socket not able to join in roomWelcome");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("fetched  ", xyz);

    io.in(data.liveStreamingId).emit("roomWelcome", data);
  });

  socket.on("roomImage", async (data) => {
    console.log("roomImage data: ", data);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });
    if (liveUser) {
      liveUser.roomImage = data?.roomImage;
      await liveUser.save();
    }

    const socket = await io.in(data.liveStreamingId).fetchSockets();
    console.log("socket in roomImage:  ", socket.length);

    socket?.length ? socket[0].join(data.liveStreamingId) : console.log("socket not able to join in roomImage");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("fetched  ", xyz);

    io.in(data.liveStreamingId).emit("roomImage", data);
  });

  socket.on("privateCode", async (data) => {
    console.log("privateCode data: ", data);

    const parsed = JSON.parse(data);
    console.log("parsed privateCode data: ", parsed);

    socket.join(data.liveStreamingId);

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in privateCode ==================: ", xyz);

    io.in(data.liveStreamingId).emit("privateCode", data);
  });

  socket.on("sendReaction", async (data) => {
    console.log("sendReaction data:  ", data);

    const socket = await io.in(data.liveStreamingId).fetchSockets();
    socket?.length ? socket[0].join(data.liveStreamingId) : console.log("socket not able to join in sendReaction");
    console.log("socket in sendReaction:  ", socket.length);

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("fetched in sendReaction:", xyz);

    io.in(data.liveStreamingId).emit("sendReaction", data);
  });

  socket.on("audioLiveHostRemove", async (data) => {
    console.log("audioLiveHostRemove  data ============== :   ", data);

    const updatedLiveUser = await LiveUser.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(data.liveUserId) },
      { isHostExists: false },
      { new: true } // Return the updated document
    );

    // ✅ FIX: Room থাকবে, শুধু isActive update হবে participant count অনুযায়ী
    if (updatedLiveUser) {
      await trackHostWorkEnd(
        updatedLiveUser.liveUserId,
        updatedLiveUser.liveStreamingId,
        true,
        "HOST_END"
      );

      const activeViewsCount = updatedLiveUser.view ? updatedLiveUser.view.filter(v => v.isAdd === true).length : 0;

      // ✅ CORRECT LOGIC: participant_count > 0 → active, else → inactive
      if (activeViewsCount === 0) {
        updatedLiveUser.isActive = false;
        await updatedLiveUser.save();
        console.log("✅ Room deactivated (host left, no viewers). Room still exists, just inactive.");
        io.emit("room_state_update", { liveUser: updatedLiveUser, action: "inactive" });
      } else {
        // Viewers আছে, room active থাকবে
        updatedLiveUser.isActive = true;
        await updatedLiveUser.save();
        console.log("✅ Room still active (host left but viewers present).");
        io.emit("update_participant_count", { liveStreamingId: updatedLiveUser.liveStreamingId, count: activeViewsCount });
      }
    }

    io.in(data.liveStreamingId).emit("audioLiveHostRemove", updatedLiveUser);

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("before fetched in audioLiveHostRemove ================ ", xyz);

    const socket2 = await io.in("globalRoom:" + data?.liveUserId.toString()).fetchSockets();
    if (socket2?.length) {
      // If socket is found, remove the user from the live room
      socket2[0].leave(data.liveStreamingId);
      console.log(`User with ID ${data?.liveUserId} removed from live room ${data.liveStreamingId}`);
    } else {
      console.log("socket2 not found or not able to remove from live room");
    }

    const abc = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("after fetched in audioLiveHostRemove =================", abc);
  });

  socket.on("seatUpdate", async (data) => {
    console.log("seatUpdate data:     ", data);

    const socket = await io.in(data.liveStreamingId).fetchSockets();
    socket?.length ? socket[0].join(data.liveStreamingId) : console.log("socket not able to join in seatUpdate");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("fetched in seatUpdate:  ", xyz);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data?.liveStreamingId });

    const seatCount = data.seatCount;
    console.log("seatCount  ", seatCount);
    console.log("exist liveUser's seat ----", liveUser.seat.length);

    const validSeatCounts = [8, 12, 15, 16, 19, 20];
    if (!validSeatCounts.includes(seatCount)) {
      console.log("Invalid seat count:", seatCount);

      io.in(data.liveStreamingId).emit("seat", "Invalid seat count. It must be 8, 12, 16, or 20.", null);
      return;
    }

    if (seatCount > 8 && liveUser.liveUserId) {
      const normalizedCount = seatCount >= 19 ? 20 : (seatCount >= 15 ? 16 : seatCount);
      const activePurchase = await Purchase.findOne({
        userId: liveUser.liveUserId,
        seatCount: normalizedCount,
        time: { $gt: new Date() },
      });
      const hostUser = await User.findById(liveUser.liveUserId).select("isVIP");
      if (!activePurchase && !hostUser?.isVIP) {
        console.log(`Host ${liveUser.liveUserId} has not purchased ${normalizedCount} seat mode`);
        io.in(data.liveStreamingId).emit("seat", `This ${normalizedCount} seat mode requires a monthly coin purchase.`, null);
        return;
      }
    }

    if (liveUser.seat.length > seatCount) {
      //Emit lessParticipants for users being removed from seats beyond the new seat count

      for (let i = seatCount; i < liveUser.seat.length; i++) {
        console.log("liveUser.seat[i]  ---------------------", liveUser.seat[i]);

        if (liveUser.seat[i].userId && liveUser.seat[i].userId !== null && liveUser.seat[i].userId !== "undefined") {
          io.in(data.liveStreamingId).emit("lessParticipants", liveUser.seat[i].userId);

          liveUser.seat[i] = {
            userId: null,
            image: null,
            name: null,
            avatarFrameImage: null,
            country: null,
            agoraUid: null,
            mute: 0,
            lock: false,
            reserved: false,
            invite: false,
          };
        }
      }

      await liveUser.save();
    }

    if (liveUser.seat.length > seatCount) {
      liveUser.seat = liveUser.seat.slice(0, seatCount);
    } else {
      const seatsToAdd = seatCount - liveUser.seat.length;
      const defaultSeatsToAdd = defaultSeats.slice(liveUser.seat.length, liveUser.seat.length + seatsToAdd);
      liveUser.seat = liveUser.seat.concat(defaultSeatsToAdd);

      console.log("seatsToAdd       ", seatsToAdd);
      console.log("defaultSeatsToAdd", defaultSeatsToAdd);
    }

    await liveUser.save();

    console.log("Updated liveUser seat count", liveUser.seat.length);

    liveUser.view = liveUser.view.filter((item) => item.isAdd === true).length;

    const liveUserData = {
      ...liveUser.toObject(),
      view: liveUser.view[0],
    };

    io.in(data.liveStreamingId).emit("seat", liveUserData, null);
  });

  socket.on("addRequested", async (data_) => {
    console.log("addRequested data: ", data_);

    const data = JSON.parse(data_);
    console.log("parsed addRequested data: ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in addRequested");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in addRequested ==================: ", xyz);

    const liveUser = await LiveUser.findById(data.liveUserMongoId);
    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "seat.userId": data.userId,
        "seat.position": { $ne: data.position },
      });

      if (joinedUserExist) {
        console.log("joinedUserExist in addRequested: ", joinedUserExist);

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "seat.userId": data.userId },
          {
            $set: {
              "seat.$.userId": null,
              "seat.$.image": null,
              "seat.$.avatarFrameImage": null,
              "seat.$.name": null,
              "seat.$.country": null,
              "seat.$.agoraUid": null,
              "seat.$.mute": 0,
              "seat.$.lock": false,
              "seat.$.reserved": false,
              "seat.$.invite": false,
            },
          }
        ).lean();
      }

      await LiveUser.findOneAndUpdate(
        { _id: liveUser._id, "seat.position": data.position },
        {
          $set: {
            "seat.$.userId": data.userId,
            "seat.$.image": null,
            "seat.$.avatarFrameImage": null,
            "seat.$.name": null,
            "seat.$.country": null,
            "seat.$.agoraUid": null,
            "seat.$.mute": 0,
            "seat.$.lock": true,
            "seat.$.reserved": false,
            "seat.$.invite": true,
          },
        }
      ).lean();

      const liveUser_ = await LiveUser.aggregate([
        {
          $match: { _id: liveUser._id },
        },
        { $addFields: { view: { $size: "$view" } } },
      ]);

      console.log("liveUser emitted in addRequested: ", liveUser_[0]);

      io.in(data.liveStreamingId).emit("seat", liveUser_[0], null);
      io.in(data.liveStreamingId).emit("invite", liveUser_[0].seat[data.position]);
    }
  });

  socket.on("addParticipants", async (data_) => {
    console.log("data in addParticipants:  ", data_);

    const data = JSON.parse(data_);
    console.log("parsed data in addParticipants:  ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in addParticipants");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in addParticipants ==================: ", xyz);

    const liveUser = await LiveUser.findById(data.liveUserMongoId);

    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        seat: {
          $elemMatch: { userId: data.userId, position: { $ne: data.position } },
        },
      });

      console.log("joinExist in add participants:  ", joinedUserExist);

      if (joinedUserExist) {
        console.log("joinExist in add participants:  ");

        await LiveUser.findOneAndUpdate(
          {
            _id: liveUser._id,
            "seat.userId": new mongoose.Types.ObjectId(data.userId),
          },
          {
            $set: {
              "seat.$.userId": null,
              "seat.$.image": null,
              "seat.$.avatarFrameImage": null,
              "seat.$.name": null,
              "seat.$.country": null,
              "seat.$.agoraUid": null,
              "seat.$.mute": 0,
              "seat.$.lock": false,
              "seat.$.reserved": false,
              "seat.$.invite": false,
            },
          }
        ).lean();

        const datafind = await LiveUser.findOne({
          _id: liveUser._id,
          "seat.userId": new mongoose.Types.ObjectId(data.userId),
        }).lean();

        if (!datafind) {
          await LiveUser.findOneAndUpdate(
            { _id: liveUser._id, "seat.position": data.position },
            {
              $set: {
                "seat.$.userId": data.userId,
                "seat.$.image": data.image,
                "seat.$.name": data.name,
                "seat.$.avatarFrameImage": data?.avatarFrame,
                "seat.$.country": data.country,
                "seat.$.agoraUid": data.agoraUid,
                "seat.$.mute": data.mute ? data.mute : 0,
                "seat.$.lock": false,
                "seat.$.reserved": true,
                "seat.$.invite": false,
              },
            }
          ).lean();
        } else {
          await LiveUser.findOneAndUpdate(
            {
              _id: liveUser._id,
              "seat.userId": new mongoose.Types.ObjectId(data.userId),
            },
            {
              $set: {
                "seat.$.userId": null,
                "seat.$.image": null,
                "seat.$.name": null,
                "seat.$.avatarFrameImage": null,
                "seat.$.country": null,
                "seat.$.agoraUid": null,
                "seat.$.mute": 0,
                "seat.$.lock": false,
                "seat.$.reserved": false,
                "seat.$.invite": false,
              },
            }
          ).lean();

          await LiveUser.findOneAndUpdate(
            { _id: liveUser._id, "seat.position": data.position },
            {
              $set: {
                "seat.$.userId": data.userId,
                "seat.$.image": data.image,
                "seat.$.name": data.name,
                "seat.$.avatarFrameImage": data?.avatarFrame,
                "seat.$.country": data.country,
                "seat.$.agoraUid": data.agoraUid,
                "seat.$.mute": data.mute ? data.mute : 0,
                "seat.$.lock": false,
                "seat.$.reserved": true,
                "seat.$.invite": false,
              },
            }
          ).lean();
        }

        const _liveUser = await LiveUser.aggregate([
          {
            $match: { _id: liveUser._id },
          },
          { $addFields: { view: { $size: "$view" } } },
        ]);

        console.log("socket data in addParticipants after........", _liveUser[0]);

        io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
      } else {
        console.log("else add participants:  ");

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "seat.position": data.position },
          {
            $set: {
              "seat.$.userId": data.userId,
              "seat.$.image": data.image,
              "seat.$.name": data.name,
              "seat.$.avatarFrameImage": data?.avatarFrame,
              "seat.$.country": data.country,
              "seat.$.agoraUid": data.agoraUid,
              "seat.$.mute": data.mute ? data.mute : 0,
              "seat.$.lock": false,
              "seat.$.reserved": true,
              "seat.$.invite": false,
            },
          }
        ).lean();

        const _liveUser = await LiveUser.aggregate([
          {
            $match: { _id: liveUser._id },
          },
          { $addFields: { view: { $size: "$view" } } },
        ]);

        //console.log("socket data in addParticipants after........ else", _liveUser[0]);

        io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
      }
    }
  });

  socket.on("lessParticipants", async (data_) => {
    console.log("data in lessParticipants:   ", data_);

    const data = JSON.parse(data_);
    console.log("parsed data in lessParticipants:   ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in lessParticipants");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in lessParticipants ==================: ", xyz);

    let liveUser;
    if (data?.userId) {
      console.log("lessParticipants by userId ---");

      liveUser = await LiveUser.findOneAndUpdate(
        {
          _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
          "seat.userId": new mongoose.Types.ObjectId(data?.userId),
        },
        {
          $set: {
            "seat.$.userId": null,
            "seat.$.image": null,
            "seat.$.name": null,
            "seat.$.avatarFrameImage": null,
            "seat.$.country": null,
            "seat.$.agoraUid": null,
            "seat.$.mute": 0,
            "seat.$.lock": false,
            "seat.$.reserved": false,
            "seat.$.invite": false,
          },
        },
        {
          new: true,
        }
      );
    }

    if (data.position !== -1) {
      liveUser = await LiveUser.findOneAndUpdate(
        {
          _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
          "seat.position": data.position,
        },
        {
          $set: {
            "seat.$.userId": null,
            "seat.$.image": null,
            "seat.$.name": null,
            "seat.$.avatarFrameImage": null,
            "seat.$.country": null,
            "seat.$.agoraUid": null,
            "seat.$.mute": 0,
            "seat.$.lock": false,
            "seat.$.reserved": false,
            "seat.$.invite": false,
          },
        },
        {
          new: true,
        }
      );
    }

    const removedUserId = data.removedUserID || data.userId;
    if (removedUserId) {
      await removeUserFromRoomMembers(data.liveUserMongoId, removedUserId);
      io.in(data.liveStreamingId).emit("roomMemberLeft", {
        userId: removedUserId,
        liveStreamingId: data.liveStreamingId,
      });
      io.in(data.liveStreamingId).emit("memberLeft", {
        userId: removedUserId,
        liveStreamingId: data.liveStreamingId,
      });
    }

    const refreshedLiveUser = await LiveUser.findById(data.liveUserMongoId);
    if (refreshedLiveUser) {
      emitRoomSeatState(io, data.liveStreamingId, refreshedLiveUser);
    }

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    io.in("globalRoom:" + data?.removedUserID).emit("lessParticipants", _liveUser[0], null);
    io.in(data.liveStreamingId).emit("lessParticipants", data?.userId);

    const socket2 = await io.in("globalRoom:" + data?.removedUserID).fetchSockets();

    if (socket2?.length) {
      // If socket is found, remove the user from the live room
      socket2[0].leave(data.liveStreamingId);
      console.log(`User with ID ${data.removedUserID} removed from live room ${data.liveStreamingId}`);
    } else {
      console.log("socket2 not found or not able to remove from live room");
    }

    //socket.leave(data.liveStreamingId);

    const abc = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("after after after adapter sockets in else lessParticipants  ==================: ", abc);
  });

  socket.on("muteSeat", async (data_) => {
    console.log("data in muteSeat:   ", data_);

    const data = JSON.parse(data_);
    console.log("parsed data in muteSeat:   ", data);

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in muteSeat ==================: ", xyz);

    await LiveUser.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
        "seat.position": data.position,
      },
      {
        $set: {
          "seat.$.mute": data.mute,
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    if (data.agoraId == 0 || data.agoraId) {
      console.log("data.agoraId :", data.agoraId);

      io.in(data.liveStreamingId).emit("seat", _liveUser[0], {
        agoraId: data.agoraId,
        mute: data.mute,
      });
    } else {
      console.log("No agoraId :");

      io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
    }

    io.in(data.liveStreamingId).emit("muteSeat", {
      agoraId: data.agoraId,
      mute: data.mute,
      position: data.position,
    });

    if (data.position === -1) {
      console.log("position is -1");

      await LiveUser.findOneAndUpdate(
        {
          _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
        },
        {
          $set: {
            "audioConfig.isHostMute": data.mute,
          },
        },
        {
          new: true,
        }
      );
    }
  });

  socket.on("lockSeat", async (data_) => {
    console.log("data in lockSeat:   ", data_);

    const data = JSON.parse(data_);
    console.log("parsed data in lockSeat:   ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in lockSeat");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in lockSeat ==================: ", xyz);

    await LiveUser.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
        "seat.position": data.position,
      },
      {
        $set: {
          "seat.$.lock": data.lock,
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
  });

  socket.on("changeTheme", async (data) => {
    console.log("changeTheme data:  ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in changeTheme");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in changeTheme ==================: ", xyz);

    const liveUser = await LiveUser.findById(data.liveUserMongoId);
    if (liveUser) {
      liveUser.background = data.background;
      await liveUser.save();

      io.in(data.liveStreamingId).emit("changeTheme", {
        background: data.background,
      });
    }
  });

  socket.on("getUserProfile", async (data) => {
    console.log("getUserProfile data:  ", data);

    const user = await User.findById(data.toUserId)
      .populate("level liveJoinSvga avatarFrame")
      .select("name username uniqueId gender age image country bio followers following video post level liveJoinSvga avatarFrameImage countryFlagImage avatarFrame isVIP isHost isAgency isCoinSeller");

    const follower = await Follower.findOne({
      fromUserId: data.fromUserId,
      toUserId: user._id,
    });

    const userData = {
      ...user._doc,
      userId: user._id,
      isFollow: follower ? true : false,
    };

    io.in("globalRoom:" + data.fromUserId.toString()).emit("data", userData);
  });

  socket.on("getUserProfile2", async (data) => {
    console.log("getUserProfile2 data:  ", data);

    const user = await User.findById(data.toUserId)
      .populate("level liveJoinSvga avatarFrame")
      .select("name username uniqueId gender age image country bio followers following video post level liveJoinSvga avatarFrameImage countryFlagImage avatarFrame isVIP isHost isAgency isCoinSeller");

    const follower = await Follower.findOne({
      fromUserId: data.fromUserId,
      toUserId: user._id,
    });

    const userData = {
      ...user._doc,
      userId: user._id,
      isFollow: follower ? true : false,
    };

    io.in("globalRoom:" + data.fromUserId.toString()).emit("getUserProfile2", userData);
  });

  //misc
  socket.on("allSeatLock", async (data) => {
    console.log("data in allSeatLock:   ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in allSeatLock");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in allSeatLock ==================: ", xyz);

    await LiveUser.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
      },
      {
        $set: {
          "seat.$.lock": data.lock,
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
  });

  socket.on("blockedList", async (data) => {
    console.log("blockedList data:  ", data);
    io.in(data.liveStreamingId).emit("blockedList", data);

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in blockedList ==================: ", xyz);
  });

  socket.on("updateBlockedList", async (data) => {
    console.log("updateBlockedList data:  ", data);

    try {
      const { type, liveStreamingId, blockedUserId, blockUntil } = data;

      const xyz = io.sockets.adapter.rooms.get(liveStreamingId);
      console.log(`adapter sockets in updateBlockedList type ${type} ==================: `, xyz);

      io.in(liveStreamingId).emit("updateBlockedList", data);

      if (type.trim().toLowerCase() === "block") {
        const updatedLiveUser = await LiveUser.findOneAndUpdate(
          { liveStreamingId: liveStreamingId },
          {
            $push: {
              blockedUsers: {
                blockedUserId: blockedUserId,
              },
            },
          },
          { new: true }
        ).populate({
          path: "blockedUsers.blockedUserId",
          select: "name username image",
        });

        console.log("Updated Live User Type block: ", updatedLiveUser?.blockedUsers);

        io.in(liveStreamingId).emit("blockedListUpdated", updatedLiveUser?.blockedUsers);
        io.in("globalRoom:" + data.blockedUserId.toString()).emit("blockUserAlert", "Success");
      }

      if (type.trim().toLowerCase() === "unblock") {
        const updatedLiveUser = await LiveUser.findOneAndUpdate(
          { liveStreamingId: liveStreamingId },
          {
            $pull: {
              blockedUsers: {
                blockedUserId: blockedUserId,
              },
            },
          },
          { new: true }
        );

        console.log("Updated Live User Type unblock: ", updatedLiveUser);
      }
    } catch (error) {
      console.error("Error handling updateBlockedList event: ", error);
    }
  });

  socket.on("liveBlocklistUpdated", async (data) => {
    console.log("liveBlocklistUpdated data:  ", data);

    try {
      const { liveStreamingId } = data;

      const xyz = io.sockets.adapter.rooms.get(liveStreamingId);
      console.log(`adapter sockets in liveBlocklistUpdated ==================: `, xyz);

      const updatedLiveUser = await LiveUser.findOneAndUpdate({ liveStreamingId: liveStreamingId }).populate({
        path: "blockedUsers.blockedUserId",
        select: "name username image",
      });

      console.log("Updated Live User Type block: ", updatedLiveUser?.blockedUsers);

      io.in(liveStreamingId).emit("blockedListUpdated", updatedLiveUser?.blockedUsers);
    } catch (error) {
      console.error("Error handling liveBlocklistUpdated event: ", error);
    }
  });

  socket.on("speaking", async (data_) => {
    console.log("data in speaking: ", data_); //liveUserMongoId,agoraUid.isspeaking,liveStreamingId,userId

    const data = JSON.parse(data_);
    console.log("parsed data in speaking: ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in speaking");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in speaking ==================: ", xyz);

    await LiveUser.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
        "seat.agoraUid": data.agoraUID,
      },
      {
        $set: {
          "seat.$.isSpeaking": data.isSpeaking,
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
  });

  socket.on("declineInvite", async (data) => {
    console.log("data in declineInvite:   ", data);

    await LiveStreamingHistory.findById(data.liveStreamingId);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in declineInvite");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in declineInvite ==================: ", xyz);

    const liveUser = await LiveUser.findOneAndUpdate(
      { _id: data.liveUserMongoId, "seat.position": data.position },
      {
        $set: {
          "seat.$.userId": null,
          "seat.$.image": null,
          "seat.$.name": null,
          "seat.$.avatarFrameImage": null,
          "seat.$.country": null,
          "seat.$.agoraUid": null,
          "seat.$.mute": 0,
          "seat.$.lock": false,
          "seat.$.reserved": false,
          "seat.$.invite": false,
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      { $addFields: { view: { $size: "$view" } } },
    ]);

    io.in(data.liveStreamingId).emit("seat", _liveUser[0], null);
  });

  //chat
  socket.on("chat", async (data) => {
    console.log("data in chat:  ", data);

    const chatTopic = await ChatTopic.findById(data.topic).populate("receiverUser senderUser");
    if (data.messageType === "message") {
      let senderUserIdRoom = "globalRoom:" + chatTopic?.senderUser?._id.toString();
      let receiverIdRoom = "globalRoom:" + chatTopic?.receiverUser?._id.toString();

      if (chatTopic) {
        const chat = new Chat();
        chat.senderId = data.senderId;
        chat.messageType = "message";
        chat.message = data.message;
        chat.image = null;
        chat.topic = chatTopic._id;
        chat.date = new Date().toLocaleString("en-US", {
          timeZone: "Asia/Kolkata",
        });

        chatTopic.chat = chat._id;

        await Promise.all([chat.save(), chatTopic.save()]);

        // Emit the persisted document (with stable _id) so clients can
        // de-duplicate reliably. Emitting the raw client payload (without _id)
        // was causing duplicate messages in the inbox.
        const chatPayload = {
          _id: chat._id.toString(),
          topic: chatTopic._id.toString(),
          senderId: chat.senderId,
          messageType: chat.messageType,
          message: chat.message,
          image: chat.image,
          date: chat.date,
        };

        io.in(senderUserIdRoom).emit("chat", chatPayload);
        io.in(receiverIdRoom).emit("chat", chatPayload);

        let receiverUser, senderUser;
        if (chatTopic.senderUser && chatTopic.senderUser._id.toString() === data.senderId.toString()) {
          receiverUser = chatTopic.receiverUser;
          senderUser = chatTopic.senderUser;
        } else if (chatTopic.receiverUser && chatTopic.receiverUser._id) {
          receiverUser = chatTopic.senderUser;
          senderUser = chatTopic.receiverUser;
        }

        const receiverFcmToken = getValidFcmToken(receiverUser);
        if (receiverUser && !receiverUser.isBlock && receiverUser.notification.message && receiverFcmToken) {
          const adminPromise = await admin;

          const payload = {
            token: receiverFcmToken,
            notification: {
              body: chat.message,
              title: senderUser.name,
            },
            data: {
              data: JSON.stringify({
                topic: chatTopic._id,
                message: chat.message,
                date: chat.date,
                chatDate: chat.date,
                userId: senderUser._id,
                name: senderUser.name,
                username: senderUser.username,
                image: senderUser.image,
                country: senderUser.country,
                isVIP: senderUser.isVIP,
                time: "Just Now",
              }),
              type: "MESSAGE",
            },
          };

          adminPromise
            .messaging()
            .send(payload)
            .then((response) => {
              console.log("Successfully sent with response: ", response);
            })
            .catch((error) => {
              console.log("Error sending message:      ", error);
            });
        }
      }
    } else {
      io.in("globalRoom:" + chatTopic.senderUser._id.toString()).emit("chat", data);
      io.in("globalRoom:" + chatTopic.receiverUser._id.toString()).emit("chat", data);
    }
  });

  socket.on("chatOrCallGiftSent", async (data) => {
    const parseData = data;
    console.log("🎁 Data in chatOrCallGiftSent:", parseData);

    const [sender, receiver, chatTopic, gift] = await Promise.all([
      User.findById(parseData?.senderId).lean().select("_id name diamond"),
      User.findById(parseData?.receiverId).lean().select("_id name fcmToken isBlock isHost rCoin currentCoin hostAgency"),
      ChatTopic.findById(parseData?.chatTopicId).lean().select("_id senderUser receiverUser chat"),
      Gift.findById(parseData?.giftId).lean().select("_id coin image svgaImage type"),
    ]);

    if (!gift || !sender || !receiver) {
      console.log("❌ Required data not found (gift/sender/receiver)");
      io.in("globalRoom:" + chatTopic?.senderUser?.toString()).emit("insufficientCoins", "❌ Required data not found (gift/sender/receiver)");
      return;
    }

    const giftPrice = gift?.coin || 0;
    const giftCount = parseData?.giftCount || 1;
    const totalGiftCost = giftPrice * giftCount;

    if ((sender?.diamond || 0) < totalGiftCost) {
      console.log("❌ Insufficient coins, gift not sent.");
      io.in("globalRoom:" + chatTopic?.senderUser?.toString()).emit("insufficientCoins", "Insufficient coins to send gift.");
      return;
    }

    const eventType = parseData?.eventType === "call" ? "callGift" : "chatGift";
    const walletType = parseData?.eventType === "call" ? 19 : 18;

    // Deduct the sender FIRST and atomically. Previously the success event was
    // emitted (and the receiver credited) before confirming the deduction. When
    // the conditional update matched 0 documents (balance changed or was
    // insufficient) the receiver still got credited and wallet rows were
    // written — inflating coins — while the sender's optimistic client deduction
    // was later overwritten by the un-deducted server balance, making coins
    // appear to "come back". Gating everything on a confirmed deduction fixes
    // both the "coins returned to sender" and "receiver not credited" issues.
    const deduction = await User.updateOne(
      { _id: sender._id, diamond: { $gte: totalGiftCost } },
      { $inc: { diamond: -totalGiftCost, spentCoin: totalGiftCost } }
    );

    if (!deduction || deduction.modifiedCount !== 1) {
      console.log("❌ Coin deduction failed (insufficient/changed balance). Gift aborted.");
      io.in("globalRoom:" + parseData?.senderId?.toString()).emit("insufficientCoins", "Insufficient coins to send gift.");
      return;
    }

    const newChat = new Chat({
      messageType: eventType,
      message: `🎁 ${sender.name} sent a gift`,
      giftImage: gift.image || "",
      giftsvgaImage: gift.svgaImage || "",
      giftType: gift?.type,
      senderId: sender?._id,
      topic: chatTopic?._id,
      giftCount,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    await Promise.all([newChat.save(), ChatTopic.updateOne({ _id: chatTopic?._id }, { $set: { chat: newChat?._id } })]);

    const walletTransactions = [
      Wallet.create({
        userId: sender._id,
        diamond: totalGiftCost,
        type: walletType,
        isIncome: false,
        otherUserId: receiver._id,
        giftId: gift._id || null,
        giftCount: giftCount || null,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),
      Wallet.create({
        userId: receiver._id,
        rCoin: totalGiftCost,
        type: walletType,
        isIncome: true,
        otherUserId: sender._id,
        giftId: gift._id || null,
        giftCount: giftCount || null,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),
    ];

    // Sender already deducted above; only the receiver credit remains.
    const userUpdates = [];

    if (receiver.isHost) {
      const agency = await Agency.findById(receiver.hostAgency);

      const agencyCommissionAmount = agency ? Math.floor((totalGiftCost * (settingJSON?.agencyCommission || 0)) / 100) : 0;

      userUpdates.push(User.updateOne({ _id: receiver._id }, { $inc: { rCoin: totalGiftCost, currentCoin: totalGiftCost } }));

      if (agency) {
        const agencyWallet = new Wallet({
          agencyId: agency._id,
          rCoin: agencyCommissionAmount,
          type: 17,
          isIncome: true,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          otherUserId: receiver._id,
        });

        await Promise.all([
          Agency.updateOne(
            { _id: agency._id },
            {
              $inc: {
                currentCoin: agencyCommissionAmount,
                currentHostCoin: totalGiftCost,
                rCoin: agencyCommissionAmount,
              },
            }
          ),
          agencyWallet.save(),
        ]);
      }

      // Same hierarchy slices for chat gifts.
      distributeGiftCommission({
        hostUserId: receiver._id,
        roomType: 0,
        coinAmount: totalGiftCost,
        reference: `chat:${newChat._id}:${receiver._id}`,
        settingJSON,
      }).catch((commissionError) => {
        console.error("chat gift commission distribution error", commissionError);
      });
    } else {
      userUpdates.push(User.updateOne({ _id: receiver._id }, { $inc: { rCoin: totalGiftCost } }));
    }

    await Promise.all([...userUpdates, ...walletTransactions]);

    // Emit only after the deduction and receiver credit are persisted, so the
    // client UI always matches the server ledger.
    const eventData = {
      data,
      messageId: newChat._id.toString(),
    };

    io.in("globalRoom:" + parseData?.senderId?.toString()).emit("chatOrCallGiftSent", eventData);
    io.in("globalRoom:" + parseData?.receiverId?.toString()).emit("chatOrCallGiftSent", eventData);

    console.log(`✅ ${eventType} sent | Cost: ${totalGiftCost} coins`);

    if (!receiver.isBlock && receiver.fcmToken) {
      const payload = {
        token: receiver.fcmToken,
        notification: {
          title: `${sender.name} sent you a gift 🎁`,
          body: `💝 You received ${giftCount} gifts worth ${totalGiftCost} coins!`,
        },
        data: {
          data: JSON.stringify({
            topic: chatTopic._id,
          }),
          type: "GIFT",
        },
      };

      try {
        const adminInstance = await admin;
        const response = await adminInstance.messaging().send(payload);
        console.log("✅ FCM sent:", response);
      } catch (error) {
        console.log("❌ FCM Error:", error);
      }
    }
  });

  socket.on("messageReadStatus", async (data) => {
    try {
      console.log("Data in messageReadStatus event:", data);

      const updated = await Chat.findOneAndUpdate({ _id: new mongoose.Types.ObjectId(data.messageId) }, { $set: { isRead: true } }, { new: true });

      if (!updated) {
        console.log(`No message found with ID ${data.messageId}`);
      } else {
        console.log(`Updated isRead to true for message with ID: ${updated._id}`);
      }
    } catch (error) {
      console.error("Error updating messages:", error);
    }
  });

  //call
  socket.on("callRequest", async (data) => {
    console.log("callRequest data: ", data);

    io.in("globalRoom:" + data.userId1).emit("callRequest", data); // userId1 = receiver user , userId2 = caller user
  });

  socket.on("callConfirmed", (data) => {
    console.log("callConfirmed data: ", data);

    io.in("globalRoom:" + data.userId2).emit("callConfirmed", data); // userId1 = receiver user , userId2 = caller user
  });

  socket.on("callAnswer", async (data) => {
    console.log("callAnswer data: ", data);

    if (data.isAccept) {
      const socket1 = await io.in("globalRoom:" + data.userId1).fetchSockets();
      socket1?.length ? socket1[0].join(data.callRoomId) : console.log("socket1 not able to emit");

      const socket2 = await io.in("globalRoom:" + data.userId2).fetchSockets();
      socket2?.length ? socket2[0].join(data.callRoomId) : console.log("socket1 not able to emit");
    } else {
      await User.updateMany({ callId: data?.callRoomId }, { $set: { callId: "" } });
    }

    io.in("globalRoom:" + data.userId2).emit("callAnswer", data); // userId1 = receiver user , userId2 = caller user
  });

  socket.on("callReceive", async (data) => {
    console.log("callReceive data: ", data);

    let [callDetail, setting] = await Promise.all([Wallet.findById(data?.callId), Setting.findOne({}).lean()]);

    if (!callDetail) {
      callDetail = await Wallet.findById(data.callId);
    }

    if (callDetail) {
      const [user, receiver] = await Promise.all([User.findById(callDetail.userId).populate("level liveJoinSvga avatarFrame"), User.findById(callDetail.otherUserId)]);

      let coin = parseInt(data.coin);
      if (isNaN(coin) || coin <= 0) {
        console.log("Invalid coin value:", coin);
        return io.in(data?.callRoomId).emit("callReceive", null, "Invalid coin value");
      }

      const receiverShare = coin * (setting?.callReceiverPercent / 100);
      const remainingShare = coin - receiverShare;

      if (user && user.diamond >= coin) {
        callDetail.diamond += coin;
        callDetail.rCoin += receiverShare;
        callDetail.callConnect = true;
        callDetail.callStartTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
        callDetail.callEndTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

        user.diamond -= coin;
        user.spentCoin += coin;

        if (receiver.isHost) {
          receiver.rCoin += receiverShare;
          receiver.currentCoin += receiverShare;

          const agencyId = receiver?.hostAgency;
          const agency = await Agency.findOne({ _id: agencyId });

          if (agency) {
            console.log("Agency under which host (when call receive):  ", agency);

            agency.currentHostCoin += parseInt(data.coin);

            const agencyCommissionAmount = (parseInt(data.coin) * settingJSON.agencyCommission) / 100;
            agency.currentCoin += agencyCommissionAmount;
            agency.rCoin += agencyCommissionAmount;

            const history = new Wallet({
              agencyId: agencyId,
              rCoin: agencyCommissionAmount,
              type: 17,
              isIncome: true,
              date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
              otherUserId: receiver._id,
            });

            await Promise.all([agency.save(), history.save()]);
          }
        } else {
          receiver.rCoin += receiverShare;
        }

        if (isNaN(receiver.rCoin) || receiver.rCoin < 0) {
          console.log("Invalid rCoin value for receiver:", receiver.rCoin);
          return io.in(data?.callRoomId).emit("callReceive", null, "Invalid rCoin value for receiver");
        }

        const historyData = [
          {
            userId: user._id,
            diamond: coin,
            type: 13,
            isIncome: false,
            otherUserId: receiver._id,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          },
          {
            userId: receiver._id,
            rCoin: receiverShare,
            type: 13,
            isIncome: true,
            otherUserId: user._id,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          },
        ];

        await Promise.all([user.save(), receiver.save(), Wallet.insertMany(historyData)]);

        io.in(data?.callRoomId).emit("callReceive", user?.name);
      } else {
        io.in(data?.callRoomId).emit("callReceive", null, user);
      }
    }
  });

  //when user decline the call
  socket.on("callCancel", async (data) => {
    console.log("call Cancelled data: ", data);

    const user1 = await User.findById(data?.userId1);
    if (user1) {
      user1.callId = "";
      await user1.save();
    }
    const user2 = await User.findById(data?.userId2);
    if (user2) {
      user2.callId = "";
      await user2.save();
    }

    io.in("globalRoom:" + data.userId1).emit("callCancel", data); // userId1 = receiver user , userId2 = caller user
  });

  socket.on("callDisconnect", async (callId) => {
    console.log("Call disconnect: ", callId);
    await User.updateMany({ callId: callId }, { $set: { callId: "" } });

    const callHistory = await Wallet.findById(callId);
    if (callHistory) {
      callHistory.callEndTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      await callHistory.save();
    }
  });

  socket.on("userCoinUpdate", async (data) => {
    console.log("userCoinUpdate data:  ", data);

    const user = await User.findById(data);

    io.in("globalRoom:" + data).emit("userCoinUpdate", parseInt(user.diamond));
  });

  //call join
  socket.on("addRequestedOfcalljoin", async (data) => {
    console.log("addRequested Of calljoin data: ", data);

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in addRequested Of calljoin");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in addRequested Of calljoin ==================: ", xyz);

    const liveUser = await LiveUser.findById(data.liveUserMongoId);

    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "requested.userId": data.userId,
      });

      if (joinedUserExist) {
        console.log("joinedUserExist in addRequested Of calljoin: ", joinedUserExist);

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "requested.userId": data.userId },
          {
            $set: {
              "requested.$.userId": data.userId,
              "requested.$.image": data.image,
              "requested.$.name": data.name,
              "requested.$.isMute": data.isMute,
              "requested.$.country": data.country,
              "requested.$.agoraUid": data.agoraUid,
              "requested.$.isRequested": true,
              "requested.$.isAccepted": false,
              "requested.$.isInvited": false,
            },
          },
          { new: true } //To return the updated document
        ).lean();
      } else {
        console.log("not exist addRequested Of calljoin: ");

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id },
          {
            $push: {
              requested: {
                userId: data.userId,
                image: data.image,
                name: data.name,
                country: data.country,
                agoraUid: data.agoraUid,
                isMute: data.isMute,
                isRequested: true,
                isAccepted: false,
                isInvited: false,
              },
            },
          },
          { new: true } //To return the updated document
        ).lean();
      }
    }

    const liveuserOfcalljoin = await LiveUser.aggregate([
      {
        $match: { _id: liveUser?._id },
      },
      {
        $project: {
          requested: 1,
          invite: {
            $filter: {
              input: "$requested",
              cond: {
                $and: [{ $eq: ["$$this.userId", data.userId] }, { $eq: ["$$this.isInvited", true] }],
              },
            },
          },
        },
      },
    ]);

    io.in(data?.liveStreamingId).emit("requested", liveuserOfcalljoin[0].requested);
    io.in(data?.liveStreamingId).emit("invite", liveuserOfcalljoin[0].invite);
  });

  socket.on("lessRequestedOfcalljoin", async (data) => {
    try {
      console.log("lessRequestedOfcalljoin Of calljoin data: ", data);

      const liveUser = await LiveUser.findById(data.liveUserMongoId);
      if (!liveUser) {
        console.log("LiveUser not found for ID:", data.liveUserMongoId);
        return;
      }

      console.log("Before removal:", liveUser.requested);

      const isUserIdString = liveUser.requested.length > 0 && typeof liveUser.requested[0].userId === "string";

      const pullQuery = isUserIdString ? { userId: data.userId.toString() } : { userId: new mongoose.Types.ObjectId(data.userId) };

      await LiveUser.findOneAndUpdate(
        {
          _id: liveUser._id,
        },
        {
          $pull: {
            requested: pullQuery,
          },
        }
      );

      const updatedLiveUser = await LiveUser.findById(data.liveUserMongoId);
      console.log("After removal:", updatedLiveUser.requested);

      io.to("globalRoom:" + data?.userId.toString()).emit("dismissRequestedUser", data);
      io.in(liveUser?.liveStreamingId.toString()).emit("requested", updatedLiveUser.requested);
    } catch (err) {
      console.error("Error in lessRequestedOfcalljoin:", err);
    }
  });

  socket.on("addParticipantsOfcalljoin", async (data) => {
    console.log("addParticipants Of calljoin:    ", data);

    const liveUser = await LiveUser.findById(data.liveUserMongoId);

    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "requested.userId": data.userId,
      });

      if (joinedUserExist) {
        console.log("exist add participants Of calljoin: ", joinedUserExist);

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "requested.userId": data.userId },
          {
            $set: {
              "requested.$.agoraUid": data.agoraUid,
              "requested.$.isRequested": false,
              "requested.$.isAccepted": true,
              "requested.$.isInvited": false,
            },
          },
          { new: true } //To return the updated document
        ).lean();
      } else {
        console.log("not exist add participants Of calljoin: ");

        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id },
          {
            $push: {
              requested: {
                userId: liveUser?.liveUserId,
                image: liveUser?.image,
                name: liveUser?.name,
                country: liveUser?.country,
                agoraUid: liveUser?.agoraUID,
                isRequested: false,
                isAccepted: true,
                isInvited: false,
              },
            },
          },
          { new: true } //To return the updated document
        ).lean();
      }
    }

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: liveUser?._id },
      },
      {
        $project: {
          requested: 1,
          participants: {
            $filter: {
              input: "$requested",
              cond: { $eq: ["$$this.isAccepted", true] },
            },
          },
        },
      },
    ]);

    console.log("_liveUser in add Participants Of calljoin:  ", _liveUser[0].participants);
    console.log("_liveUser in add requested Of calljoin:  ", _liveUser[0].requested);

    const socket1 = await io.in(liveUser?.liveStreamingId.toString()).fetchSockets();
    console.log("socket1 : ", socket1.length);

    io.in(liveUser?.liveStreamingId.toString()).emit("participants", _liveUser[0].participants);
    io.in(liveUser?.liveStreamingId.toString()).emit("requested", _liveUser[0].requested);
  });

  socket.on("lessParticipantsOfcalljoin", async (data) => {
    console.log("data in less Participants Of calljoin:         ", data);

    const liveUser = await LiveUser.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(data.liveUserMongoId),
        "requested.userId": data.userId,
      },
      {
        $pull: {
          requested: { userId: data.userId },
        },
      },
      {
        new: true,
      }
    );

    const _liveUser = await LiveUser.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(data.liveUserMongoId) },
      },
      {
        $project: {
          requested: 1,
          participants: {
            $filter: {
              input: "$requested",
              cond: { $eq: ["$$this.isAccepted", true] },
            },
          },
        },
      },
    ]);
    console.log("_liveUser in in less Participants Of calljoin:  ", _liveUser[0]?.participants);

    io.in(data?.liveStreamingId).emit("participants", _liveUser[0]?.participants);
    io.in(data?.liveStreamingId).emit("requested", _liveUser[0]?.requested);
    io.in("globalRoom:" + data?.userId.toString()).emit("lessParticipantsOfcalljoin");
  });

  socket.on("muteInCallJoin", async (data) => {
    console.log("muteInCallJoin data:------------ ", data);

    const user = await User.findById(data.userId);
    if (!user) return;

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in addRequested Of muteInCallJoin");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in addRequested Of muteInCallJoin ==================: ", xyz);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });

    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "requested.userId": data.userId,
      });

      if (joinedUserExist) {
        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "requested.userId": data.userId },
          {
            $set: {
              "requested.$.isMute": data.isMute,
            },
          },
          { new: true }
        ).lean();

        const _liveUser = await LiveUser.aggregate([
          {
            $match: { _id: liveUser?._id },
          },
          {
            $project: {
              requested: 1,
              participants: {
                $filter: {
                  input: "$requested",
                  cond: { $eq: ["$$this.isAccepted", true] },
                },
              },
            },
          },
        ]);

        io.in(data?.liveStreamingId).emit("participants", _liveUser[0].participants);
      }
    }
  });

  socket.on("cameraOffCallJoin", async (data) => {
    console.log("cameraOffCallJoin data:------------ ", data);

    const user = await User.findById(data.userId);
    if (!user) return;

    const socket1 = await io.in("globalRoom:" + data.userId).fetchSockets();
    socket1?.length ? socket1[0].join(data.liveStreamingId) : console.log("socket1 not able to join in cameraOffCallJoin");

    const xyz = io.sockets.adapter.rooms.get(data.liveStreamingId);
    console.log("adapter sockets in addRequested Of cameraOffCallJoin ==================: ", xyz);

    const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId });

    if (liveUser) {
      const joinedUserExist = await LiveUser.findOne({
        _id: liveUser._id,
        "requested.userId": data.userId,
      });

      if (joinedUserExist) {
        await LiveUser.findOneAndUpdate(
          { _id: liveUser._id, "requested.userId": data.userId },
          {
            $set: {
              "requested.$.isCameraOff": data.isCameraOff,
            },
          },
          { new: true }
        ).lean();

        const _liveUser = await LiveUser.aggregate([
          {
            $match: { _id: liveUser?._id },
          },
          {
            $project: {
              requested: 1,
              participants: {
                $filter: {
                  input: "$requested",
                  cond: { $eq: ["$$this.isAccepted", true] },
                },
              },
            },
          },
        ]);

        io.in(data?.liveStreamingId).emit("participants", _liveUser[0].participants);
      }
    }
  });

  socket.on("reJoin", async (data) => {
    console.log("reJoin data:   ", data);

    socket.join(data?.roomId);
    await LiveUser.updateOne({ liveStreamingId: data.roomId });
  });

  socket.on("ended", async (data) => {
    console.log("data in ended:         " + data);

    const data_ = JSON.parse(data);

    io.in(data_?.liveStreamingId).emit("ended");
    io.emit("allRemove", data);

    const user = await User.findById(data_.userId);
    user.isBusy = false;
    await user.save();

    await LiveUser.deleteOne({ liveUserId: data_.userId, audio: false });
    await trackHostWorkEnd(data_.userId, data_.liveStreamingId, false, "ROOM_END");

    await LiveStreamingHistory.updateOne(
      { _id: data_.liveStreamingId },
      {
        endTime: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        momentEndTime: moment(new Date()).format("HH:mm:ss"),
      }
    );

    const sockets = await io.in(data_.liveStreamingId).fetchSockets();
    console.log("sockets.length: ", sockets.length);

    sockets?.length ? io.socketsLeave(data_.liveStreamingId) : console.log("sockets not able to leave in ended");
  });

  socket.on("manualDisconnect", async (data) => {
    console.log("manualDisconnect", data);
  });

  socket.on("disconnect", async () => {
    console.log("One of sockets disconnected from our server ================= ", globalRoom);

    if (globalRoom) {
      const socket1 = await io.in(globalRoom).fetchSockets();

      if (socket1?.length == 0) {
        //Normal Live
        const liveUser = await LiveUser.findOne({ liveUserId: id, audio: false });

        if (liveUser) {
          if (liveUser.liveStreamingId) {
            io.in(liveUser?.liveStreamingId.toString()).emit("liveHostEnd", liveUser?.liveStreamingId);
            io.socketsLeave(liveUser?.liveStreamingId.toString());
          }

          await trackHostWorkEnd(
            liveUser.liveUserId,
            liveUser.liveStreamingId,
            false,
            "DISCONNECT"
          );
          await liveUser.deleteOne();

          const liveStreamingHistory = await LiveStreamingHistory.findOne({ _id: liveUser?.liveStreamingId });
          if (liveStreamingHistory && liveStreamingHistory.duration !== "00:00:00") {
            liveStreamingHistory.endTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
            liveStreamingHistory.momentEndTime = moment(new Date()).format("HH:mm:ss");

            var date1 = moment(liveStreamingHistory.momentStartTime, "HH:mm:ss");
            var date2 = moment(liveStreamingHistory.momentEndTime, "HH:mm:ss");
            var timeDifference = date2.diff(date1);
            var duration = moment.duration(timeDifference);
            var durationTime = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

            liveStreamingHistory.duration = durationTime == "Invalid date" ? "00:00:00" : durationTime;
            await liveStreamingHistory.save();
          }
        } else {
          // Handle audio live host disconnect
          const audioHostUser = await LiveUser.findOne({ liveUserId: id, audio: true });
          if (audioHostUser && audioHostUser.isHostExists) {
            audioHostUser.isHostExists = false;
            const activeViewsCount = audioHostUser.view ? audioHostUser.view.filter(v => v.isAdd === true).length : 0;
            if (activeViewsCount === 0) {
              audioHostUser.isActive = false;
              console.log("Room auto-deactivated because audio host disconnected and no viewers.");
            }
            await audioHostUser.save();
            await trackHostWorkEnd(
              audioHostUser.liveUserId,
              audioHostUser.liveStreamingId,
              true,
              "DISCONNECT"
            );
            io.in(audioHostUser.liveStreamingId.toString()).emit("audioLiveHostRemove", audioHostUser);
          }

          const updatedViewUser = await LiveUser.findOneAndUpdate(
            {
              audio: true,
              $or: [
                { isHostExists: true },
                { seat: { $elemMatch: { userId: { $ne: null } } } }, // if any user is available in the seat
              ],
              view: { $elemMatch: { userId: id.toString(), isAdd: true } },
            },
            {
              $set: { "view.$.isAdd": false },
            },
            { new: true }
          );

          if (updatedViewUser) {
            //console.log("Updated View User:", updatedViewUser);

            const liveRoomId = updatedViewUser?.liveStreamingId?.toString();
            const roomUsers = io.sockets.adapter.rooms.get(liveRoomId);
            console.log("Live Streaming Room:", roomUsers);

            io.in(liveRoomId).emit("view", updatedViewUser.view || [], null);

            // Auto-deactivate room if empty
            const activeViewsCount = updatedViewUser.view ? updatedViewUser.view.filter(v => v.isAdd === true).length : 0;
            if (activeViewsCount === 0 && updatedViewUser.isHostExists === false) {
              updatedViewUser.isActive = false;
              await updatedViewUser.save();
              console.log("Room auto-deactivated because everyone left.");
            }
          }

          //when user disconnect and if that user on the seat then leave also from seat
          const liveUserSeatUpdate = await LiveUser.findOneAndUpdate(
            { "seat.userId": id },
            {
              $set: {
                "seat.$.userId": null,
                "seat.$.image": null,
                "seat.$.name": null,
                "seat.$.avatarFrameImage": null,
                "seat.$.country": null,
                "seat.$.agoraUid": null,
                "seat.$.mute": 0,
                "seat.$.lock": false,
                "seat.$.reserved": false,
                "seat.$.invite": false,
              },
            },
            {
              new: true,
            }
          );

          if (liveUserSeatUpdate) {
            console.log("seat emit in main disconnect");

            io.in(liveUserSeatUpdate?.liveStreamingId.toString()).emit(
              "seat",
              {
                ...liveUserSeatUpdate?._doc,
                view: liveUserSeatUpdate?.view?.length,
              },
              null
            );
          }

          //for calljoin
          const liveUser = await LiveUser.findOne({ "requested.userId": id }).lean();
          if (!liveUser) {
            console.log("No liveUser found with the specified userId.");
            return;
          }

          const liveUserOfcalljoin = await LiveUser.aggregate([
            {
              $match: { _id: liveUser._id },
            },
            {
              $project: {
                liveStreamingId: 1,
                requested: 1,
                participants: {
                  $filter: {
                    input: "$requested",
                    as: "request",
                    cond: {
                      $and: [{ $eq: ["$$request.isAccepted", true] }, { $ne: ["$$request.userId", id] }],
                    },
                  },
                },
              },
            },
          ]);

          if (liveUserOfcalljoin.length > 0) {
            console.log("Requested Array:       ", liveUserOfcalljoin[0].requested);
            console.log("Filtered Participants: ", liveUserOfcalljoin[0].participants);
          } else {
            console.log("No matching liveUser found.");
          }

          io.in(liveUserOfcalljoin[0]?.liveStreamingId?.toString()).emit("participants", liveUserOfcalljoin[0]?.participants);

          const updatedLiveUser = await LiveUser.findOneAndUpdate(
            { _id: liveUser._id, "requested.userId": id },
            {
              $pull: {
                requested: { userId: id },
              },
            },
            { new: true }
          );

          console.log("updatedLiveUser in DISCONNECT ", updatedLiveUser.requested);

          io.in(updatedLiveUser?.liveStreamingId?.toString()).emit("requested", updatedLiveUser?.requested);
        }

        const user = await User.findById(id);
        if (user && user.callId) {
          const callHistory = await Wallet.findById(user.callId);
          if (callHistory && callHistory.callEndTime == null) {
            callHistory.callEndTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
            await callHistory.save();
          }

          await User.updateMany({ callId: user.callId }, { $set: { callId: "" } });
        }

        await offlineUser(id);
      }
    }
  });

  // ============================================
  // Room Info, Room Level & Room Reward Events
  // ============================================

  /**
   * getRoomInfo - Returns room level, reward, and member data
   * Client sends: { liveStreamingId }
   * Server responds via ack with room info data
   */
  socket.on("getRoomInfo", async (data, ack) => {
    try {
      const liveUser = await LiveUser.findOne({ liveStreamingId: data.liveStreamingId })
        .populate({
          path: "members",
          select: "_id name image uniqueId isVIP isCoinSeller isAgency isHost",
          populate: [
            { path: "level", select: "name level" },
            { path: "tags.tag", select: "name image" },
            { path: "badges.badge", select: "name image" },
          ],
        })
        .populate({
          path: "liveUserId",
          select: "_id name image uniqueId level isVIP isCoinSeller isAgency isHost",
          populate: { path: "level", select: "name level" },
        });

      if (!liveUser) {
        if (typeof ack === "function") ack({ status: false, message: "Room not found" });
        return;
      }

      // Keep the stored room level in sync with the current coin total. The
      // level is normally recalculated only when gifts arrive, so a room can
      // be stranded on a stale level (e.g. showing Level 0 while already at the
      // level-1 threshold). Recalculate on read and persist if it changed.
      if (settingJSON?.roomLevelEnabled !== false) {
        const levelChanged = recalculateRoomLevel(liveUser, settingJSON);
        if (levelChanged) {
          try {
            await liveUser.save();
          } catch (e) {
            console.error("getRoomInfo level resync save error:", e.message);
          }
        }
      }

      // Calculate percentage-based reward data
      const rewardPercentage = settingJSON?.roomRewardPercentage || 20;
      const totalRewardEarned = Math.floor((liveUser.roomTotalCoins || 0) * rewardPercentage / 100);
      const alreadyClaimed = liveUser.roomRewardClaimedCoins || 0;
      const claimable = Math.max(0, totalRewardEarned - alreadyClaimed);

      // Get dynamic thresholds for level progress
      const thresholds = (settingJSON?.roomLevelThresholds || []).sort((a, b) => a.coins - b.coins);
      const currentLevel = liveUser.roomLevel || 0;
      const currentThreshold = getRoomLevelThreshold(currentLevel, settingJSON);
      const nextLevelNumber = currentLevel > 0 ? currentLevel + 1 : 1;
      const nextThreshold = thresholds.find(t => t.level === nextLevelNumber);
      // Floor coins for the current level. A level-0 room starts from 0 and
      // progresses toward the level-1 threshold, so its floor must be 0 (not
      // the level-1 coins) — otherwise the progress bar is stuck at 100%.
      const currentLevelFloorCoins = currentLevel > 0 ? (currentThreshold?.coins || 0) : 0;

      const response = {
        status: true,
        roomTotalCoins: liveUser.roomTotalCoins || 0,
        roomLevel: currentLevel,
        roomExp: liveUser.roomExp || 0,
        roomLevelIcon: resolveRoomLevelIcon(currentLevel, settingJSON),
        roomRewardPercentage: rewardPercentage,
        totalRewardEarned,
        alreadyClaimed,
        claimable,
        roomRewardThisWeek: liveUser.roomRewardThisWeek || 0,
        roomLevelEnabled: settingJSON?.roomLevelEnabled !== false,
        roomRewardEnabled: settingJSON?.roomRewardEnabled !== false,
        currentLevelCoins: currentLevelFloorCoins,
        nextLevelCoins: nextThreshold?.coins || null,
        maxMembers: currentThreshold?.maxMembers || 15,
        maxAdmin: currentThreshold?.maxAdmin || 5,
        roomLevelThresholds: thresholds,
        members: liveUser.members || [],
        adminPermissions: liveUser.adminPermissions || [],
        ownerName: liveUser.name,
        ownerImage: liveUser.image,
        ownerUniqueId: liveUser.uniqueId,
      };

      if (typeof ack === "function") ack(response);
    } catch (error) {
      console.error("getRoomInfo error:", error);
      if (typeof ack === "function") ack({ status: false, message: "Server error" });
    }
  });

  /**
   * claimRoomReward - Room owner claims percentage-based reward
   * Client sends: { liveStreamingId, userId }
   * Server calculates: claimable = (roomTotalCoins * rewardPercentage / 100) - roomRewardClaimedCoins
   */
  socket.on("claimRoomReward", async (data, ack) => {
    try {
      const { liveStreamingId, userId } = data;

      if (settingJSON?.roomRewardEnabled === false) {
        if (typeof ack === "function") ack({ status: false, message: "Room rewards are disabled" });
        return;
      }

      const liveUser = await LiveUser.findOne({ liveStreamingId });
      if (!liveUser) {
        if (typeof ack === "function") ack({ status: false, message: "Room not found" });
        return;
      }

      // Verify the user is the room owner
      if (liveUser.liveUserId.toString() !== userId) {
        if (typeof ack === "function") ack({ status: false, message: "Only room owner can claim rewards" });
        return;
      }

      // Calculate claimable amount using percentage
      const rewardPercentage = settingJSON?.roomRewardPercentage || 20;
      const totalRewardEarned = Math.floor((liveUser.roomTotalCoins || 0) * rewardPercentage / 100);
      const alreadyClaimed = liveUser.roomRewardClaimedCoins || 0;
      const claimable = Math.max(0, totalRewardEarned - alreadyClaimed);

      if (claimable <= 0) {
        if (typeof ack === "function") ack({ status: false, message: "No rewards available to claim" });
        return;
      }

      // Update claimed amount
      liveUser.roomRewardClaimedCoins = alreadyClaimed + claimable;
      liveUser.roomRewardTotal = (liveUser.roomRewardTotal || 0) + claimable;
      liveUser.roomRewardThisWeek = (liveUser.roomRewardThisWeek || 0) + claimable;

      await liveUser.save();

      // Add reward diamonds to the user account
      const user = await User.findById(userId);
      if (user) {
        user.diamond += claimable;
        await user.save();

        // Create wallet entry for the reward
        await new Wallet({
          userId: user._id,
          diamond: claimable,
          type: 23, // Room Reward type
          isIncome: true,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        }).save();
      }

      if (typeof ack === "function") {
        ack({
          status: true,
          message: "Reward claimed successfully!",
          claimedAmount: claimable,
          totalRewardEarned,
          alreadyClaimed: liveUser.roomRewardClaimedCoins,
          newClaimable: 0,
        });
      }
    } catch (error) {
      console.error("claimRoomReward error:", error);
      if (typeof ack === "function") ack({ status: false, message: "Server error" });
    }
  });

  /**
   * joinRoomMember - User joins as a room member
   * Client sends: { liveStreamingId, userId }
   * Server responds via ack with status
   */
  socket.on("joinRoomMember", async (data, ack) => {
    try {
      const { liveStreamingId, userId } = data || {};
      const memberId = toObjectId(userId);

      if (!liveStreamingId || !memberId) {
        if (typeof ack === "function") ack({ status: false, message: "Invalid room or user id" });
        return;
      }

      const liveUser = await LiveUser.findOne({ liveStreamingId });
      if (!liveUser) {
        if (typeof ack === "function") ack({ status: false, message: "Room not found" });
        return;
      }

      const members = Array.isArray(liveUser.members) ? liveUser.members : [];
      const memberIds = members.map((m) => m.toString());
      if (memberIds.includes(memberId.toString())) {
        if (typeof ack === "function") ack({ status: true, message: "Already a member", isMember: true });
        return;
      }

      const currentThreshold = getRoomLevelThreshold(liveUser.roomLevel || 0, settingJSON);
      const maxMembers = currentThreshold?.maxMembers || 15;
      const ownerId = liveUser.liveUserId ? liveUser.liveUserId.toString() : "";
      const isOwner = ownerId === memberId.toString();

      if (!isOwner && members.length >= maxMembers) {
        if (typeof ack === "function") ack({ status: false, message: `Member limit reached (${maxMembers}). Room needs higher level!` });
        return;
      }

      // Fix legacy docs where members was missing or not an array
      if (!Array.isArray(liveUser.members)) {
        await LiveUser.updateOne({ liveStreamingId }, { $set: { members: [] } });
      }

      const updatedLiveUser = await LiveUser.findOneAndUpdate(
        { liveStreamingId },
        { $addToSet: { members: memberId } },
        { new: true }
      );

      const joinedUser = await User.findById(memberId).populate("level avatarFrame");
      const memberPayload = {
        userId: memberId.toString(),
        liveStreamingId,
        user: joinedUser
          ? {
              _id: joinedUser._id?.toString?.() ?? joinedUser.id,
              name: joinedUser.name,
              image: joinedUser.image,
              country: joinedUser.country,
              gender: joinedUser.gender,
              uniqueId: joinedUser.uniqueId,
              avatarFrameImage: joinedUser.avatarFrame?.image,
              isVIP: joinedUser.isVIP,
              isCoinSeller: joinedUser.isCoinSeller,
              isAgency: joinedUser.isAgency,
              level: joinedUser.level
                ? { name: joinedUser.level.name, image: joinedUser.level.image }
                : null,
            }
          : null,
      };
      io.in(liveStreamingId).emit("newRoomMember", memberPayload);
      io.in(liveStreamingId).emit("memberJoined", memberPayload);
      emitRoomSeatState(io, liveStreamingId, updatedLiveUser);

      if (typeof ack === "function") {
        ack({
          status: true,
          message: "Joined as member!",
          isMember: true,
          memberCount: updatedLiveUser?.members?.length || 0,
        });
      }
    } catch (error) {
      console.error("joinRoomMember error:", error);
      if (typeof ack === "function") ack({ status: false, message: error.message || "Server error" });
    }
  });

  /**
   * leaveRoomMember - User voluntarily leaves room membership
   * Client sends: { liveStreamingId, userId }
   */
  socket.on("leaveRoomMember", async (data, ack) => {
    try {
      const { liveStreamingId, userId } = data || {};
      const memberId = toObjectId(userId);

      if (!liveStreamingId || !memberId) {
        if (typeof ack === "function") ack({ status: false, message: "Invalid room or user id" });
        return;
      }

      const liveUser = await LiveUser.findOne({ liveStreamingId });
      if (!liveUser) {
        if (typeof ack === "function") ack({ status: false, message: "Room not found" });
        return;
      }

      if (liveUser.liveUserId && liveUser.liveUserId.toString() === memberId.toString()) {
        if (typeof ack === "function") {
          ack({ status: false, message: "Room owner cannot leave membership" });
        }
        return;
      }

      if (!Array.isArray(liveUser.members)) {
        await LiveUser.updateOne({ liveStreamingId }, { $set: { members: [] } });
      }

      const updatedLiveUser = await LiveUser.findOneAndUpdate(
        { liveStreamingId },
        {
          $pull: {
            members: memberId,
            adminPermissions: { userId: memberId },
          },
        },
        { new: true }
      );

      const memberPayload = { userId: memberId.toString(), liveStreamingId };
      io.in(liveStreamingId).emit("roomMemberLeft", memberPayload);
      io.in(liveStreamingId).emit("memberLeft", memberPayload);
      emitRoomSeatState(io, liveStreamingId, updatedLiveUser);

      if (typeof ack === "function") {
        ack({
          status: true,
          message: "Left room membership",
          isMember: false,
          memberCount: updatedLiveUser?.members?.length || 0,
        });
      }
    } catch (error) {
      console.error("leaveRoomMember error:", error);
      if (typeof ack === "function") ack({ status: false, message: error.message || "Server error" });
    }
  });
});
