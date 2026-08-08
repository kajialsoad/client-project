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
 * Fire-and-forget safe: never throws to callers.
 */
async function notifyApplicationStatus(applicantUserId, message) {
  try {
    const safeMessage = String(message || "").trim();
    if (!applicantUserId || !safeMessage) return null;

    const systemUserId = await ensureSystemUser();
    if (String(systemUserId) === String(applicantUserId)) return null;

    const chatTopic = await findOrCreateChatTopic(systemUserId, applicantUserId);
    const chat = await Chat.create({
      topic: chatTopic._id,
      senderId: String(systemUserId),
      messageType: "message",
      message: safeMessage,
      isRead: false,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    chatTopic.chat = chat._id;
    await chatTopic.save();

    const socketPayload = {
      _id: String(chat._id),
      topic: String(chatTopic._id),
      senderId: String(systemUserId),
      messageType: "message",
      message: safeMessage,
      image: null,
      date: chat.date,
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

module.exports = {
  ensureSystemUser,
  notifyApplicationStatus,
  notifyRoleApplyPending,
  notifyRoleApplyAccepted,
  notifyRoleApplyRejected,
  notifyHostApplyPending,
  notifyHostApplyAccepted,
  notifyHostApplyRejected,
};
