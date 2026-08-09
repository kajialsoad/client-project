const User = require("../user/user.model");
const Chat = require("./chat.model");
const ChatTopic = require("../chatTopic/chatTopic.model");

const SYSTEM_IDENTITY = "lup_official_system";
const SYSTEM_UNIQUE_ID = 999001;
const SYSTEM_NAME = "LUP Official";

let cachedSystemUserId = null;

async function ensureSystemUser() {
  if (cachedSystemUserId) {
    const stillThere = await User.exists({ _id: cachedSystemUserId });
    if (stillThere) return cachedSystemUserId;
    cachedSystemUserId = null;
  }

  let user = await User.findOne({ identity: SYSTEM_IDENTITY }).select("_id");
  if (!user) {
    user = await User.findOne({ uniqueId: SYSTEM_UNIQUE_ID }).select("_id");
  }
  if (!user) {
    user = await User.create({
      name: SYSTEM_NAME,
      username: "lup_official",
      identity: SYSTEM_IDENTITY,
      uniqueId: SYSTEM_UNIQUE_ID,
      gender: "Male",
      country: "Bangladesh",
      loginType: 3,
      isBlock: false,
      isFake: false,
      diamond: 0,
      rCoin: 0,
    });
  } else {
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          name: SYSTEM_NAME,
          username: "lup_official",
          identity: SYSTEM_IDENTITY,
          isBlock: false,
        },
      }
    );
  }

  cachedSystemUserId = user._id;
  return cachedSystemUserId;
}

async function findOrCreateChatTopic(senderUserId, receiverUserId) {
  let chatTopic = await ChatTopic.findOne({
    $or: [
      { senderUser: senderUserId, receiverUser: receiverUserId },
      { senderUser: receiverUserId, receiverUser: senderUserId },
    ],
  });

  if (chatTopic) return chatTopic;

  return ChatTopic.create({
    senderUser: senderUserId,
    receiverUser: receiverUserId,
  });
}

/**
 * DM the applicant from LUP Official so status appears in Android Messages.
 * Optional relationshipMeta renders Accept / Decline buttons in chat.
 * Fire-and-forget safe: never throws to callers.
 */
async function notifyApplicationStatus(applicantUserId, message, relationshipMeta = null) {
  try {
    const safeMessage = String(message || "").trim();
    if (!applicantUserId || !safeMessage) return null;

    const systemUserId = await ensureSystemUser();
    if (String(systemUserId) === String(applicantUserId)) return null;

    const chatTopic = await findOrCreateChatTopic(systemUserId, applicantUserId);
    const hasCard = relationshipMeta && typeof relationshipMeta === "object";
    const chat = await Chat.create({
      topic: chatTopic._id,
      senderId: String(systemUserId),
      messageType: hasCard ? "relationship" : "message",
      message: safeMessage,
      relationshipMeta: hasCard ? relationshipMeta : null,
      isRead: false,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    chatTopic.chat = chat._id;
    await chatTopic.save();

    const socketPayload = {
      _id: String(chat._id),
      topic: String(chatTopic._id),
      senderId: String(systemUserId),
      messageType: hasCard ? "relationship" : "message",
      message: safeMessage,
      image: null,
      date: chat.date,
      relationshipMeta: hasCard ? relationshipMeta : null,
    };

    if (global.io) {
      global.io.in(`globalRoom:${String(chatTopic.senderUser)}`).emit("chat", socketPayload);
      global.io.in(`globalRoom:${String(chatTopic.receiverUser)}`).emit("chat", socketPayload);
    }

    return { chatTopic, chat };
  } catch (error) {
    console.error("notifyApplicationStatus", error?.message || error);
    return null;
  }
}

/** After Accept/Decline, hide buttons on every card for that request. */
async function markInviteChatCardResponded(requestId, status) {
  try {
    const safeRequestId = String(requestId || "").trim();
    const safeStatus = String(status || "").trim().toLowerCase();
    if (!safeRequestId || !safeStatus) return;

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
  } catch (error) {
    console.error("markInviteChatCardResponded", error?.message || error);
  }
}

function roomLabel(roomType) {
  return Number(roomType) === 1 ? "Voice" : "Live";
}

function roleLabel(role) {
  const map = {
    host: "Host",
    agency: "Agency",
    bd: "BD",
    sub_admin: "Sub Admin",
    direct_seller: "Direct Seller",
  };
  return map[String(role || "").toLowerCase()] || String(role || "Role");
}

async function notifyRoleApplyPending(userId, targetRole, roomType) {
  return notifyApplicationStatus(
    userId,
    `Your ${roleLabel(targetRole)} application (${roomLabel(roomType)} Room) is Pending. We will update you here when it is reviewed.`
  );
}

async function notifyRoleApplyAccepted(userId, targetRole, roomType) {
  return notifyApplicationStatus(
    userId,
    `Your ${roleLabel(targetRole)} application (${roomLabel(roomType)} Room) was Approved. Open My Profile to access your new panel.`
  );
}

async function notifyRoleApplyRejected(userId, targetRole, roomType, reason) {
  const why = String(reason || "").trim();
  return notifyApplicationStatus(
    userId,
    why
      ? `Your ${roleLabel(targetRole)} application (${roomLabel(roomType)} Room) was Rejected. Reason: ${why}`
      : `Your ${roleLabel(targetRole)} application (${roomLabel(roomType)} Room) was Rejected.`
  );
}

async function notifyHostApplyPending(userId, agencyCode, roomType) {
  const code = agencyCode ? ` (Agency ${agencyCode})` : "";
  return notifyApplicationStatus(
    userId,
    `Your Host application${code} (${roomLabel(roomType)} Room) is Pending.`
  );
}

async function notifyHostApplyAccepted(userId, agencyCode, roomType) {
  const code = agencyCode ? ` (Agency ${agencyCode})` : "";
  return notifyApplicationStatus(
    userId,
    `Your Host application${code} (${roomLabel(roomType)} Room) was Approved. Open My Profile → Host Center.`
  );
}

async function notifyHostApplyRejected(userId, agencyCode, roomType, reason) {
  const code = agencyCode ? ` (Agency ${agencyCode})` : "";
  const why = String(reason || "").trim();
  return notifyApplicationStatus(
    userId,
    why
      ? `Your Host application${code} (${roomLabel(roomType)} Room) was Rejected. Reason: ${why}`
      : `Your Host application${code} (${roomLabel(roomType)} Room) was Rejected.`
  );
}

/**
 * Agency invited user → LUP Official card with Accept / Decline buttons.
 */
async function notifyHostInviteAction(userId, { requestId, agencyCode, agencyName, roomType, agencyUserId }) {
  const code = agencyCode != null ? String(agencyCode) : "";
  const room = roomLabel(roomType);
  const actor = agencyName ? String(agencyName).trim() : code ? `Agency ${code}` : "Agency";
  const message = code
    ? `${actor} (Code ${code}) invited you to become a Host (${room} Room). Tap Accept or Decline.`
    : `${actor} invited you to become a Host (${room} Room). Tap Accept or Decline.`;

  return notifyApplicationStatus(userId, message, {
    requestId: String(requestId),
    relationType: "host_invite",
    relationLabel: "Host Invite",
    status: "pending",
    eventType: "host_invite",
    canRespond: true,
    actionUserId: String(userId),
    actorUserId: agencyUserId ? String(agencyUserId) : "",
    actorName: actor,
    actorUniqueId: code,
  });
}

/**
 * Upline assigned a role that needs user activation (e.g. Agency) → Accept / Decline card.
 */
async function notifyRoleActivationInvite(userId, { requestId, targetRole, roomType, assignerName, assignerProfileId }) {
  const role = roleLabel(targetRole);
  const room = roomLabel(roomType);
  const actor = String(assignerName || assignerProfileId || "Your upline").trim();
  const message = `${actor} invited you to become ${role} (${room} Room). Tap Accept or Decline.`;

  return notifyApplicationStatus(userId, message, {
    requestId: String(requestId),
    relationType: "role_activation",
    relationLabel: `${role} Invite`,
    status: "pending",
    eventType: "role_activation",
    canRespond: true,
    actionUserId: String(userId),
    actorUserId: "",
    actorName: actor,
    actorUniqueId: assignerProfileId ? String(assignerProfileId) : "",
  });
}

module.exports = {
  ensureSystemUser,
  notifyApplicationStatus,
  markInviteChatCardResponded,
  notifyRoleApplyPending,
  notifyRoleApplyAccepted,
  notifyRoleApplyRejected,
  notifyHostApplyPending,
  notifyHostApplyAccepted,
  notifyHostApplyRejected,
  notifyHostInviteAction,
  notifyRoleActivationInvite,
};
