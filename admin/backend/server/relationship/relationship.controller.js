const mongoose = require("mongoose");
const admin = require("../../util/privateKey");

const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const RelationLevel = require("../relationLevel/relationLevel.model");
const Chat = require("../chat/chat.model");
const ChatTopic = require("../chatTopic/chatTopic.model");
const RelationshipRequest = require("./relationshipRequest.model");
const RelationshipBinding = require("./relationshipBinding.model");
const { buildEmptyFriendProgress, buildFriendProgress, getFriendLevels } = require("./relationshipProgress.helper");
const { deactivateRelationshipRewards } = require("./relationshipReward.helper");

const VALID_RELATION_TYPES = ["cp", "friend"];
const VALID_PAYMENT_TYPES = ["coin", "diamond"];

function getLiveSetting() {
  return global.settingJSON || null;
}

function normalizeRelationType(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizePaymentType(value) {
  return String(value || "").trim().toLowerCase();
}

function buildRelationshipCostSignature(setting, relationType) {
  const relationshipVersion = Number(setting?.relationshipCostVersion || 1);
  const coinCost = relationType === "cp" ? Number(setting?.cpInviteCoin || 0) : Number(setting?.friendInviteCoin || 0);
  const diamondCost = relationType === "cp" ? Number(setting?.cpInviteDiamond || 0) : Number(setting?.friendInviteDiamond || 0);
  return `${relationType}|v=${relationshipVersion}|coin=${coinCost}|diamond=${diamondCost}`;
}

function resolveExpectedAmount(setting, relationType, paymentType) {
  if (!setting) return 0;

  if (relationType === "cp") {
    return paymentType === "coin" ? Number(setting.cpInviteCoin || 0) : Number(setting.cpInviteDiamond || 0);
  }

  return paymentType === "coin" ? Number(setting.friendInviteCoin || 0) : Number(setting.friendInviteDiamond || 0);
}

function toUserPayload(user) {
  if (!user) return null;

  return {
    _id: user._id,
    id: user._id,
    userId: user.uniqueId ? String(user.uniqueId) : "",
    uniqueId: user.uniqueId ? String(user.uniqueId) : "",
    name: user.name || "",
    username: user.username || "",
    image: user.image || "",
    avatarFrameImage: user.avatarFrameImage || "",
    isVIP: !!user.isVIP,
  };
}

function toRequestPayload(request, currentUserId) {
  if (!request) return null;

  const inviterId = request.inviterUserId?._id ? String(request.inviterUserId._id) : String(request.inviterUserId || "");
  const targetId = request.targetUserId?._id ? String(request.targetUserId._id) : String(request.targetUserId || "");
  const currentId = String(currentUserId || "");

  return {
    _id: request._id,
    relationType: request.relationType,
    status: request.status,
    slotIndex: Number(request.slotIndex || 1),
    paymentType: request.paymentType || "diamond",
    chargedAmount: Number(request.chargedAmount || 0),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    respondedAt: request.respondedAt,
    acceptedAt: request.acceptedAt,
    rejectedAt: request.rejectedAt,
    expiredAt: request.expiredAt,
    inviterUser: toUserPayload(request.inviterUserId),
    targetUser: toUserPayload(request.targetUserId),
    isSentByCurrentUser: inviterId === currentId,
    isReceivedByCurrentUser: targetId === currentId,
  };
}

function getRelationshipLabel(relationType) {
  return relationType === "cp" ? "CP" : "Friend";
}

async function hasActiveBindingForRequest(request) {
  if (!request) {
    return false;
  }

  return !!(await RelationshipBinding.exists({
    relationType: request.relationType,
    status: "active",
    $or: [
      { inviterUserId: request.inviterUserId, targetUserId: request.targetUserId },
      { inviterUserId: request.targetUserId, targetUserId: request.inviterUserId },
    ],
  }));
}

async function sendRelationshipPush(user, title, body, type, data = {}) {
  const token = typeof user?.fcmToken === "string" ? user.fcmToken.trim() : "";
  if (!token) {
    return;
  }

  try {
    const adminPromise = await admin;
    await adminPromise.messaging().send({
      token,
      notification: {
        title,
        body,
      },
      data: {
        type,
        data: JSON.stringify(data),
      },
    });
  } catch (error) {
    console.log(`Relationship notification send failed for ${user?._id || "unknown-user"}:`, error?.message || error);
  }
}

async function findOrCreateChatTopic(senderUserId, receiverUserId) {
  let chatTopic = await ChatTopic.findOne({
    $or: [
      { senderUser: senderUserId, receiverUser: receiverUserId },
      { senderUser: receiverUserId, receiverUser: senderUserId },
    ],
  });

  if (chatTopic) {
    return chatTopic;
  }

  chatTopic = await ChatTopic.create({
    senderUser: senderUserId,
    receiverUser: receiverUserId,
  });

  return chatTopic;
}

function getUserDisplayId(user) {
  return String(user?.uniqueId || user?.userId || user?._id || "").trim();
}

function buildRelationshipCardMeta({
  request,
  relationType,
  status,
  actorUser,
  targetActionUserId = "",
  eventType,
  canRespond = false,
}) {
  const normalizedRelationType = normalizeRelationType(relationType || request?.relationType);
  const normalizedStatus = String(status || request?.status || "").trim().toLowerCase();
  return {
    requestId: String(request?._id || request?.id || ""),
    relationType: normalizedRelationType,
    relationLabel: getRelationshipLabel(normalizedRelationType),
    status: normalizedStatus,
    eventType: String(eventType || "").trim().toLowerCase(),
    canRespond: !!canRespond,
    actionUserId: String(targetActionUserId || ""),
    actorUserId: String(actorUser?._id || actorUser?.id || ""),
    actorName: String(actorUser?.name || "").trim(),
    actorUniqueId: getUserDisplayId(actorUser),
    slotIndex: Number(request?.slotIndex || 1),
  };
}

async function appendRelationshipChatMessage(senderUserId, receiverUserId, message, relationshipMeta = null) {
  const safeMessage = String(message || "").trim();
  if (!senderUserId || !receiverUserId || !safeMessage) {
    return null;
  }

  const chatTopic = await findOrCreateChatTopic(senderUserId, receiverUserId);
  const chat = await Chat.create({
    topic: chatTopic._id,
    senderId: String(senderUserId),
    messageType: relationshipMeta ? "relationship" : "message",
    message: safeMessage,
    relationshipMeta,
    isRead: false,
    date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  });

  chatTopic.chat = chat._id;
  await chatTopic.save();

  const socketPayload = {
    _id: String(chat._id),
    topic: String(chatTopic._id),
    senderId: String(senderUserId),
    messageType: relationshipMeta ? "relationship" : "message",
    message: safeMessage,
    image: null,
    date: chat.date,
    relationshipMeta,
  };

  if (global.io) {
    global.io.in(`globalRoom:${String(chatTopic.senderUser)}`).emit("chat", socketPayload);
    global.io.in(`globalRoom:${String(chatTopic.receiverUser)}`).emit("chat", socketPayload);
  }

  return { chatTopic, chat };
}

async function markRelationshipChatCardResponded(requestId, status) {
  const safeRequestId = String(requestId || "").trim();
  const safeStatus = String(status || "").trim().toLowerCase();
  if (!safeRequestId || !safeStatus) {
    return;
  }

  await Chat.updateMany(
    {
      messageType: "relationship",
      "relationshipMeta.requestId": safeRequestId,
    },
    {
      $set: {
        "relationshipMeta.status": safeStatus,
        "relationshipMeta.canRespond": false,
      },
    }
  );
}

async function hasActiveCpBinding(userId) {
  return RelationshipBinding.exists({
    relationType: "cp",
    status: "active",
    $or: [{ inviterUserId: userId }, { targetUserId: userId }],
  });
}

async function hasActiveFriendBindingForSlot(userId, slotIndex) {
  return RelationshipBinding.exists({
    relationType: "friend",
    status: "active",
    inviterUserId: userId,
    slotIndex: Number(slotIndex || 1),
  });
}

async function hasActivePairBinding(relationType, inviterUserId, targetUserId) {
  return RelationshipBinding.exists({
    relationType,
    status: "active",
    $or: [
      { inviterUserId, targetUserId },
      { inviterUserId: targetUserId, targetUserId: inviterUserId },
    ],
  });
}

async function validateBindingAvailability(relationType, inviterUserId, targetUserId, slotIndex) {
  if (relationType === "cp") {
    const [inviterBusy, targetBusy] = await Promise.all([hasActiveCpBinding(inviterUserId), hasActiveCpBinding(targetUserId)]);
    if (inviterBusy || targetBusy) {
      return "Either inviter or target user already has an active CP relationship.";
    }
    return null;
  }

  const [slotBusy, pairBusy] = await Promise.all([
    hasActiveFriendBindingForSlot(inviterUserId, slotIndex),
    hasActivePairBinding("friend", inviterUserId, targetUserId),
  ]);

  if (slotBusy) {
    return "Selected friend slot is already occupied.";
  }

  if (pairBusy) {
    return "Friend relationship already exists between these users.";
  }

  return null;
}

async function expireCompetingCpRequests(acceptedRequestId, inviterUser, targetUser) {
  const acceptedId = String(acceptedRequestId);
  const coupleUserIds = [String(inviterUser?._id || ""), String(targetUser?._id || "")].filter(Boolean);
  if (coupleUserIds.length < 2) {
    return [];
  }

  const requestsToExpire = await RelationshipRequest.find({
    relationType: "cp",
    status: "pending",
    _id: { $ne: acceptedId },
    $or: [
      { inviterUserId: { $in: coupleUserIds } },
      { targetUserId: { $in: coupleUserIds } },
    ],
  })
    .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP fcmToken")
    .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP fcmToken");

  if (!requestsToExpire.length) {
    return [];
  }

  const now = new Date();
  const bulkUpdates = requestsToExpire.map((request) => ({
    updateOne: {
      filter: { _id: request._id, status: "pending" },
      update: {
        $set: {
          status: "expired",
          respondedAt: now,
          expiredAt: now,
        },
      },
    },
  }));

  if (bulkUpdates.length) {
    await RelationshipRequest.bulkWrite(bulkUpdates);
  }

  await Promise.all(
    requestsToExpire.flatMap((request) => {
      const requestLabel = getRelationshipLabel(request.relationType);
      const title = `${requestLabel} Invite Expired`;
      const message = "This request is inactive because one user has already completed bonding.";
      const payload = {
        relationType: request.relationType,
        requestId: String(request._id),
        screen: "invitation",
      };

      const notifications = [];
      if (request.inviterUserId && !coupleUserIds.includes(String(request.inviterUserId._id || request.inviterUserId))) {
        notifications.push(sendRelationshipPush(request.inviterUserId, title, message, "RELATIONSHIP_EXPIRED", payload));
      }
      if (request.targetUserId && !coupleUserIds.includes(String(request.targetUserId._id || request.targetUserId))) {
        notifications.push(sendRelationshipPush(request.targetUserId, title, message, "RELATIONSHIP_EXPIRED", payload));
      }
      return notifications;
    })
  );

  return requestsToExpire.map((request) => String(request._id));
}

async function chargeInviterForRequestAcceptance(inviter, relationType, paymentType) {
  const liveSetting = getLiveSetting();
  if (!liveSetting) {
    return { status: false, message: "Setting does not found." };
  }

  const expectedAmount = resolveExpectedAmount(liveSetting, relationType, paymentType);
  const payPerInvite = !!liveSetting.payPerInvite;
  const signature = buildRelationshipCostSignature(liveSetting, relationType);
  const paymentState = inviter.relationshipPayments || {};
  const signatureKey = relationType === "cp" ? "cpSignature" : "friendSignature";

  if (!payPerInvite && paymentState[signatureKey] === signature) {
    return { status: true, chargedAmount: 0, paymentType, signatureApplied: true };
  }

  if (expectedAmount > 0) {
    const wallet = new Wallet({
      userId: inviter._id,
      type: 21,
      isIncome: false,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    if (paymentType === "coin") {
      const currentCoin = Number(inviter.rCoin || 0);
      if (currentCoin < expectedAmount) {
        return { status: false, message: "Inviter has insufficient Coin balance!" };
      }
      inviter.rCoin = currentCoin - expectedAmount;
      wallet.rCoin = expectedAmount;
    } else {
      const currentDiamond = Number(inviter.diamond || 0);
      if (currentDiamond < expectedAmount) {
        return { status: false, message: "Inviter has insufficient Diamond balance!" };
      }
      inviter.diamond = currentDiamond - expectedAmount;
      wallet.diamond = expectedAmount;
    }

    if (!payPerInvite) {
      inviter.relationshipPayments = {
        ...(inviter.relationshipPayments || {}),
        [signatureKey]: signature,
      };
    }

    await Promise.all([inviter.save(), wallet.save()]);
    return { status: true, chargedAmount: expectedAmount, paymentType, signatureApplied: !payPerInvite };
  }

  if (!payPerInvite) {
    inviter.relationshipPayments = {
      ...(inviter.relationshipPayments || {}),
      [signatureKey]: signature,
    };
    await inviter.save();
  }

  return { status: true, chargedAmount: 0, paymentType, signatureApplied: !payPerInvite };
}

async function buildRelationshipSummary(userId) {
  const bindings = await RelationshipBinding.find({
    status: "active",
    $or: [{ inviterUserId: userId }, { targetUserId: userId }],
  })
    .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
    .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP")
    .sort({ createdAt: 1 });

  let cpBinding = null;
  let cpProgress = null;
  const friendBindings = [];
  const [coupleLevels, friendLevels] = await Promise.all([
    RelationLevel.find({ type: "couple" }).sort({ target: 1 }),
    getFriendLevels(),
  ]);

  const buildCpProgress = (binding) => {
    const totalDiamond = Number(binding?.cpDiamondTotal || 0);
    const levels = Array.isArray(coupleLevels) ? coupleLevels : [];
    if (!levels.length) {
      return {
        totalDiamond,
        completedLevelIndex: -1,
        unlockedLevelIndex: -1,
        currentLevelTarget: 0,
        nextLevelTarget: 0,
        progressCurrent: totalDiamond,
        progressNeeded: 0,
        progressPercent: 0,
        maxLevelReached: false,
      };
    }

    let completedLevelIndex = -1;
    for (let i = 0; i < levels.length; i++) {
      if (totalDiamond >= Number(levels[i]?.target || 0)) {
        completedLevelIndex = i;
      }
    }

    const unlockedLevelIndex = Math.min(completedLevelIndex + 1, levels.length - 1);
    const previousTarget = completedLevelIndex >= 0 ? Number(levels[completedLevelIndex]?.target || 0) : 0;
    const nextLevel = unlockedLevelIndex >= 0 ? levels[unlockedLevelIndex] : null;
    const nextLevelTarget = Number(nextLevel?.target || previousTarget);
    const rangeTotal = Math.max(1, nextLevelTarget - previousTarget);
    const progressCurrent = Math.max(0, totalDiamond - previousTarget);
    const isMaxLevelReached = completedLevelIndex >= levels.length - 1;
    const normalizedProgress = isMaxLevelReached ? rangeTotal : Math.min(progressCurrent, rangeTotal);

    return {
      totalDiamond,
      completedLevelIndex,
      completedLevelId: completedLevelIndex >= 0 ? String(levels[completedLevelIndex]?._id || "") : "",
      completedLevelName: completedLevelIndex >= 0 ? levels[completedLevelIndex]?.name || "" : "",
      unlockedLevelIndex,
      unlockedLevelId: unlockedLevelIndex >= 0 ? String(levels[unlockedLevelIndex]?._id || "") : "",
      unlockedLevelName: unlockedLevelIndex >= 0 ? levels[unlockedLevelIndex]?.name || "" : "",
      currentLevelTarget: previousTarget,
      nextLevelTarget,
      nextLevelId: nextLevel ? String(nextLevel._id || "") : "",
      nextLevelName: nextLevel?.name || "",
      progressCurrent: normalizedProgress,
      progressNeeded: isMaxLevelReached ? 0 : Math.max(0, nextLevelTarget - totalDiamond),
      progressPercent: isMaxLevelReached ? 100 : Math.max(0, Math.min(100, (normalizedProgress / rangeTotal) * 100)),
      maxLevelReached: isMaxLevelReached,
    };
  };

  for (const binding of bindings) {
    const inviterId = String(binding.inviterUserId?._id || binding.inviterUserId);
    const isInviter = inviterId === String(userId);
    const partner = isInviter ? binding.targetUserId : binding.inviterUserId;

    const payload = {
      _id: binding._id,
      relationType: binding.relationType,
      slotIndex: Number(binding.slotIndex || 1),
      createdAt: binding.createdAt,
      cpDiamondTotal: Number(binding.cpDiamondTotal || 0),
      partnerUser: toUserPayload(partner),
      isInviter,
    };

    if (binding.relationType === "cp") {
      cpBinding = payload;
      cpProgress = buildCpProgress(binding);
    } else {
      payload.friendProgress = friendLevels.length
        ? await buildFriendProgress(binding, friendLevels, { persist: true })
        : buildEmptyFriendProgress(binding);
      friendBindings.push(payload);
    }
  }

  friendBindings.sort((a, b) => {
    if (a.isInviter === b.isInviter) {
      return a.slotIndex - b.slotIndex;
    }
    return a.isInviter ? -1 : 1;
  });

  return {
    cpBinding,
    cpProgress,
    friendBindings,
  };
}

exports.sendInvite = async (req, res) => {
  try {
    const relationType = normalizeRelationType(req.body.relationType);
    const paymentType = normalizePaymentType(req.body.paymentType);
    const userId = String(req.body.userId || "").trim();
    const targetUserId = String(req.body.targetUserId || "").trim();
    const slotIndex = Number(req.body.slotIndex || 1);

    if (!VALID_RELATION_TYPES.includes(relationType)) {
      return res.status(200).json({ status: false, message: "relationType must be cp or friend" });
    }

    if (!userId || !targetUserId) {
      return res.status(200).json({ status: false, message: "userId and targetUserId are required" });
    }

    if (userId === targetUserId) {
      return res.status(200).json({ status: false, message: "You cannot invite yourself." });
    }

    if (!VALID_PAYMENT_TYPES.includes(paymentType)) {
      return res.status(200).json({ status: false, message: "paymentType must be coin or diamond" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(200).json({ status: false, message: "Invalid user id." });
    }

    const [inviter, targetUser] = await Promise.all([
      User.findById(userId),
      User.findById(targetUserId),
    ]);

    if (!inviter || !targetUser) {
      return res.status(200).json({ status: false, message: "User does not exist." });
    }

    const conflictMessage = await validateBindingAvailability(relationType, inviter._id, targetUser._id, slotIndex);
    if (conflictMessage) {
      return res.status(200).json({ status: false, message: conflictMessage });
    }

    const existingPending = await RelationshipRequest.findOne({
      relationType,
      status: "pending",
      $or: [
        { inviterUserId: inviter._id, targetUserId: targetUser._id },
        { inviterUserId: targetUser._id, targetUserId: inviter._id },
      ],
    });

    if (existingPending) {
      return res.status(200).json({ status: false, message: "A pending invite already exists between these users." });
    }

    const request = await RelationshipRequest.create({
      relationType,
      inviterUserId: inviter._id,
      targetUserId: targetUser._id,
      slotIndex: relationType === "friend" ? Math.max(1, slotIndex) : 1,
      paymentType,
      costVersion: Number(getLiveSetting()?.relationshipCostVersion || 1),
    });

    const hydratedRequest = await RelationshipRequest.findById(request._id)
      .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
      .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP");

    await appendRelationshipChatMessage(
      inviter._id,
      targetUser._id,
      `${inviter.name || "Someone"} (ID: ${getUserDisplayId(inviter) || "N/A"}) sent you a ${relationType === "cp" ? "CP" : "Friend"} invite.`,
      buildRelationshipCardMeta({
        request: hydratedRequest,
        relationType,
        status: "pending",
        actorUser: inviter,
        targetActionUserId: targetUser._id,
        eventType: "invite_sent",
        canRespond: true,
      })
    );

    await sendRelationshipPush(
      targetUser,
      relationType === "cp" ? "CP Invitation" : "Friend Invitation",
      `${inviter.name || "Someone"} sent you a ${relationType === "cp" ? "CP" : "Friend"} invite.`,
      "RELATIONSHIP_INVITE",
      { relationType, requestId: String(request._id), screen: "invitation" }
    );

    return res.status(200).json({
      status: true,
      message: "Invitation request sent successfully",
      request: toRequestPayload(hydratedRequest, userId),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message || "Server Error" });
  }
};

exports.getRequests = async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();
    const relationType = normalizeRelationType(req.query.relationType);
    const view = String(req.query.view || "inbox").trim().toLowerCase();

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required", requests: [] });
    }

    if (!VALID_RELATION_TYPES.includes(relationType)) {
      return res.status(200).json({ status: false, message: "relationType must be cp or friend", requests: [] });
    }

    const match = {
      relationType,
      ...(view === "sent" ? { inviterUserId: userId } : { targetUserId: userId }),
    };

    const requests = await RelationshipRequest.find(match)
      .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
      .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP")
      .sort({ updatedAt: -1, createdAt: -1 });

    const requestPayloads = await Promise.all(
      requests.map(async (request) => {
        const payload = toRequestPayload(request, userId);
        const bindingActive = await hasActiveBindingForRequest(request);
        return {
          ...payload,
          bindingActive,
          canSendNewInvite: view === "sent" && request.status !== "pending" && !bindingActive,
        };
      })
    );

    return res.status(200).json({
      status: true,
      message: "Success",
      requests: requestPayloads,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message || "Server Error", requests: [] });
  }
};

exports.respondToInvite = async (req, res) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const requestId = String(req.body.requestId || "").trim();
    const action = String(req.body.action || "").trim().toLowerCase();

    if (!userId || !mongoose.Types.ObjectId.isValid(userId) || !requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(200).json({ status: false, message: "Valid userId and requestId are required" });
    }

    if (!["accept", "reject"].includes(action)) {
      return res.status(200).json({ status: false, message: "action must be accept or reject" });
    }

    const request = await RelationshipRequest.findById(requestId);
    if (!request) {
      return res.status(200).json({ status: false, message: "Invite request not found." });
    }

    if (String(request.targetUserId) !== userId) {
      return res.status(200).json({ status: false, message: "Only the target user can respond to this invite." });
    }

    if (request.status !== "pending") {
      return res.status(200).json({ status: false, message: `This request is already ${request.status}.` });
    }

    const [inviter, targetUser] = await Promise.all([
      User.findById(request.inviterUserId),
      User.findById(request.targetUserId),
    ]);

    if (!inviter || !targetUser) {
      return res.status(200).json({ status: false, message: "User does not exist." });
    }

    if (action === "reject") {
      request.status = "rejected";
      request.respondedAt = new Date();
      request.rejectedAt = new Date();
      request.expiredAt = null;
      await request.save();

      await markRelationshipChatCardResponded(request._id, "rejected");
      await appendRelationshipChatMessage(
        targetUser._id,
        inviter._id,
        `${targetUser.name || "Target user"} (ID: ${getUserDisplayId(targetUser) || "N/A"}) rejected the ${request.relationType === "cp" ? "CP" : "Friend"} invite.`,
        buildRelationshipCardMeta({
          request,
          relationType: request.relationType,
          status: "rejected",
          actorUser: targetUser,
          eventType: "invite_rejected",
          canRespond: false,
        })
      );

      await sendRelationshipPush(
        inviter,
        request.relationType === "cp" ? "CP Invite Rejected" : "Friend Invite Rejected",
        `${targetUser.name || "Target user"} rejected your ${request.relationType === "cp" ? "CP" : "Friend"} invite.`,
        "RELATIONSHIP_REJECTED",
        { relationType: request.relationType, requestId: String(request._id), screen: "invitation" }
      );

      const hydratedRequest = await RelationshipRequest.findById(request._id)
        .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
        .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP");

      return res.status(200).json({
        status: true,
        message: "Invite rejected successfully",
        request: toRequestPayload(hydratedRequest, userId),
      });
    }

    const conflictMessage = await validateBindingAvailability(
      request.relationType,
      request.inviterUserId,
      request.targetUserId,
      request.slotIndex
    );
    if (conflictMessage) {
      if (request.relationType === "cp") {
        request.status = "expired";
        request.respondedAt = new Date();
        request.expiredAt = new Date();
        await request.save();

        const hydratedExpiredRequest = await RelationshipRequest.findById(request._id)
          .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
          .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP");

        return res.status(200).json({
          status: false,
          message: "This invite is inactive because one user is already bonded.",
          request: toRequestPayload(hydratedExpiredRequest, userId),
        });
      }

      return res.status(200).json({ status: false, message: conflictMessage });
    }

    const chargeResult = await chargeInviterForRequestAcceptance(inviter, request.relationType, request.paymentType);
    if (!chargeResult.status) {
      return res.status(200).json({ status: false, message: chargeResult.message || "Payment failed for inviter." });
    }

    const binding = await RelationshipBinding.create({
      relationType: request.relationType,
      inviterUserId: request.inviterUserId,
      targetUserId: request.targetUserId,
      requestId: request._id,
      slotIndex: request.relationType === "friend" ? Number(request.slotIndex || 1) : 1,
      cpDiamondTotal: 0,
      friendDiamondTotal: 0,
      friendLevelIndex: 0,
      friendCurrentLevelId: null,
      friendLevelProgress: 0,
      friendCompletedLevelIndex: -1,
      friendLevelStartedAt: new Date(),
    });

    request.status = "accepted";
    request.respondedAt = new Date();
    request.acceptedAt = new Date();
    request.expiredAt = null;
    request.chargedAmount = Number(chargeResult.chargedAmount || 0);
    await request.save();

    let expiredRequestIds = [];
    if (request.relationType === "cp") {
      expiredRequestIds = await expireCompetingCpRequests(request._id, inviter, targetUser);
    }

    await markRelationshipChatCardResponded(request._id, "accepted");
    await appendRelationshipChatMessage(
      targetUser._id,
      inviter._id,
      `${targetUser.name || "Target user"} (ID: ${getUserDisplayId(targetUser) || "N/A"}) accepted the ${request.relationType === "cp" ? "CP" : "Friend"} invite. Relationship is now active.`,
      buildRelationshipCardMeta({
        request,
        relationType: request.relationType,
        status: "accepted",
        actorUser: targetUser,
        eventType: "invite_accepted",
        canRespond: false,
      })
    );

    await Promise.all([
      sendRelationshipPush(
        inviter,
        request.relationType === "cp" ? "CP Invite Accepted" : "Friend Invite Accepted",
        `${targetUser.name || "Target user"} accepted your ${request.relationType === "cp" ? "CP" : "Friend"} invite.`,
        "RELATIONSHIP_ACCEPTED",
        { relationType: request.relationType, requestId: String(request._id), bindingId: String(binding._id), screen: "relationship" }
      ),
      sendRelationshipPush(
        targetUser,
        request.relationType === "cp" ? "CP Created" : "Friend Created",
        `Your ${request.relationType === "cp" ? "CP" : "Friend"} relationship is now active.`,
        "RELATIONSHIP_ACCEPTED",
        { relationType: request.relationType, requestId: String(request._id), bindingId: String(binding._id), screen: "relationship" }
      ),
    ]);

    const [hydratedRequest, summary] = await Promise.all([
      RelationshipRequest.findById(request._id)
        .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP")
        .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP"),
      buildRelationshipSummary(userId),
    ]);

    return res.status(200).json({
      status: true,
      message: "Relationship created successfully",
      request: toRequestPayload(hydratedRequest, userId),
      summary,
      expiredRequestIds,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message || "Server Error" });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required", cpBinding: null, friendBindings: [] });
    }

    const summary = await buildRelationshipSummary(userId);

    return res.status(200).json({
      status: true,
      message: "Success",
      ...summary,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message || "Server Error", cpBinding: null, friendBindings: [] });
  }
};

exports.unbind = async (req, res) => {
  try {
    const userId = String(req.query.userId || req.body.userId || "").trim();
    const relationType = normalizeRelationType(req.query.relationType || req.body.relationType);
    const partnerUserId = String(req.query.partnerUserId || req.body.partnerUserId || "").trim();

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    if (!VALID_RELATION_TYPES.includes(relationType)) {
      return res.status(200).json({ status: false, message: "relationType must be cp or friend" });
    }

    const query = {
      relationType,
      status: "active",
      $or: [
        { inviterUserId: userId },
        { targetUserId: userId },
      ],
    };

    if (partnerUserId && mongoose.Types.ObjectId.isValid(partnerUserId)) {
      query.$and = [
        {
          $or: [
            { inviterUserId: partnerUserId },
            { targetUserId: partnerUserId },
          ],
        },
      ];
    }

    const binding = await RelationshipBinding.findOne(query)
      .populate("inviterUserId", "name username uniqueId image avatarFrameImage isVIP fcmToken")
      .populate("targetUserId", "name username uniqueId image avatarFrameImage isVIP fcmToken");

    if (!binding) {
      return res.status(200).json({ status: false, message: "Active relationship not found." });
    }

    binding.status = "unbound";
    binding.unboundAt = new Date();
    binding.unboundByUserId = userId;
    await binding.save();
    await deactivateRelationshipRewards(binding._id, "unbound", binding.unboundAt);

    const partner = String(binding.inviterUserId?._id) === userId ? binding.targetUserId : binding.inviterUserId;
    await sendRelationshipPush(
      partner,
      relationType === "cp" ? "CP Unbound" : "Friend Unbound",
      `Your ${relationType === "cp" ? "CP" : "Friend"} relationship has been ended.`,
      "RELATIONSHIP_UNBOUND",
      { relationType, bindingId: String(binding._id), screen: "relationship" }
    );

    const summary = await buildRelationshipSummary(userId);

    return res.status(200).json({
      status: true,
      message: "Relationship ended successfully",
      ...summary,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message || "Server Error" });
  }
};
