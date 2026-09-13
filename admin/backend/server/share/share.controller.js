const mongoose = require("mongoose");
const ShareRecord = require("./share.model");
const Story = require("../story/story.model");
const User = require("../user/user.model");
const LiveUser = require("../liveUser/liveUser.model");
const Follower = require("../follower/follower.model");
const Chat = require("../chat/chat.model");
const ChatTopic = require("../chatTopic/chatTopic.model");
const { assertRateLimit, assertNotBlocked } = require("../invite/inviteLimits");

exports.getSuggestedFriends = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    const search = (req.query.search || "").trim();

    let users = [];
    if (search) {
      const isNum = !isNaN(search) && search.length > 0;
      const filter = {
        isBlock: false,
        $or: [
          { name: { $regex: search, $options: "i" } },
          { username: { $regex: search, $options: "i" } },
          { searchUniqueId: { $regex: search, $options: "i" } },
          ...(isNum ? [{ uniqueId: Number(search) }] : []),
        ],
      };
      if (userId && mongoose.isValidObjectId(userId)) {
        filter._id = { $ne: new mongoose.Types.ObjectId(userId) };
      }
      users = await User.find(filter)
        .select("name username uniqueId image isOnline isBusy")
        .limit(30)
        .lean();
    } else {
      let followingIds = [];
      if (userId && mongoose.isValidObjectId(userId)) {
        const following = await Follower.find({ fromUserId: userId }).select("toUserId").limit(20).lean();
        followingIds = following.map((f) => f.toUserId);
      }

      if (followingIds.length > 0) {
        users = await User.find({ _id: { $in: followingIds }, isBlock: false })
          .select("name username uniqueId image isOnline isBusy")
          .limit(20)
          .lean();
      }

      // If less than 10, fill with active online users
      if (users.length < 10) {
        const excludeIds = [];
        if (userId && mongoose.isValidObjectId(userId)) excludeIds.push(new mongoose.Types.ObjectId(userId));
        users.forEach((u) => excludeIds.push(u._id));

        const fallbackUsers = await User.find({
          _id: { $nin: excludeIds },
          isBlock: false,
        })
          .sort({ isOnline: -1, lastLogin: -1 })
          .select("name username uniqueId image isOnline isBusy")
          .limit(20 - users.length)
          .lean();
        users = [...users, ...fallbackUsers];
      }
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      data: users.map((u) => ({
        _id: u._id,
        name: u.name || u.username || "User",
        username: u.username || "",
        uniqueId: u.uniqueId || "",
        image: u.image || "",
        isOnline: u.isOnline || false,
        isLive: u.isBusy || false,
      })),
    });
  } catch (error) {
    console.error("share.getSuggestedFriends", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getRoomMembers = async (req, res) => {
  try {
    const { liveStreamingId, channel } = req.query;
    let members = [];

    if (liveStreamingId) {
      const or = [{ liveStreamingId: String(liveStreamingId) }];
      if (mongoose.isValidObjectId(liveStreamingId)) {
        const oid = new mongoose.Types.ObjectId(liveStreamingId);
        or.push({ liveStreamingId: oid });
        or.push({ _id: oid });
      }
      const live = await LiveUser.findOne({ $or: or })
        .populate("view.userId", "name username uniqueId image isOnline")
        .lean();
      if (live && live.view) {
        members = live.view
          .filter((v) => v.userId)
          .map((v) => ({
            _id: v.userId._id,
            name: v.userId.name || v.userId.username || "Member",
            username: v.userId.username || "",
            uniqueId: v.userId.uniqueId || "",
            image: v.userId.image || "",
            isOnline: true,
          }));
      }
    }

    if (members.length === 0) {
      // Fallback: active users
      members = await User.find({ isBlock: false, isOnline: true })
        .select("name username uniqueId image isOnline")
        .limit(10)
        .lean();
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      data: members,
    });
  } catch (error) {
    console.error("share.getRoomMembers", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.sendInApp = async (req, res) => {
  try {
    const { senderId, receiverId, contentType, contentId, shareLink, message, metadata } = req.body;
    if (!senderId || !receiverId) {
      return res.status(200).json({ status: false, message: "senderId and receiverId are required" });
    }

    const rate = await assertRateLimit(senderId, "share");
    if (!rate.ok) {
      return res.status(200).json({ status: false, message: rate.message });
    }

    const blockCheck = await assertNotBlocked(senderId, receiverId);
    if (!blockCheck.ok) {
      return res.status(200).json({ status: false, message: blockCheck.message });
    }

    const duplicateShare = await ShareRecord.findOne({
      sender: senderId,
      receiver: receiverId,
      contentType: contentType || "live_room",
      contentId: contentId || "",
    })
      .select("_id")
      .lean();
    if (duplicateShare) {
      return res.status(200).json({ status: false, message: "Already Invited" });
    }

    const shareRecord = await ShareRecord.create({
      sender: senderId,
      receiver: receiverId,
      contentType: contentType || "live_room",
      contentId: contentId || "",
      shareChannel: "in_app_chat",
      shareLink: shareLink || "",
      message: message || "Come and join my room on Lov Life!",
      metadata: metadata || {},
    });

    // Create Chat message between sender & receiver if Chat models exist
    try {
      let topic = await ChatTopic.findOne({
        $or: [
          { senderUser: senderId, receiverUser: receiverId },
          { senderUser: receiverId, receiverUser: senderId },
        ],
      });

      if (!topic) {
        topic = await ChatTopic.create({
          senderUser: senderId,
          receiverUser: receiverId,
        });
      }

      const formattedDate = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Kolkata",
      });

      const chatMsg = await Chat.create({
        senderId: senderId.toString(),
        topic: topic._id,
        message: message || "🔴 Join my Live Room!\n" + (shareLink || ""),
        messageType: "message",
        date: formattedDate,
        isRead: false,
      });

      topic.chat = chatMsg._id;
      await topic.save();

      // Realtime socket broadcast to both participants
      if (global.io) {
        const chatPayload = {
          _id: chatMsg._id.toString(),
          topic: topic._id.toString(),
          senderId: chatMsg.senderId,
          messageType: chatMsg.messageType,
          message: chatMsg.message,
          image: null,
          date: chatMsg.date,
        };
        global.io.in("globalRoom:" + receiverId.toString()).emit("chat", chatPayload);
        global.io.in("globalRoom:" + senderId.toString()).emit("chat", chatPayload);
      }
    } catch (chatErr) {
      console.warn("Chat entry creation optional warning:", chatErr.message);
    }

    return res.status(200).json({
      status: true,
      message: "Invitation sent successfully!",
      data: shareRecord,
    });
  } catch (error) {
    console.error("share.sendInApp", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.postStory = async (req, res) => {
  try {
    const { userId, contentType, contentId, title, thumbnail, hostName, description, shareLink, privacy } = req.body;
    if (!userId) {
      return res.status(200).json({ status: false, message: "userId is required" });
    }

    const rate = await assertRateLimit(userId, "share");
    if (!rate.ok) {
      return res.status(200).json({ status: false, message: rate.message });
    }

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Hours TTL

    const story = await Story.create({
      user: userId,
      contentType: contentType || "live_room",
      contentId: contentId || "",
      title: title || "Live Room",
      thumbnail: thumbnail || "",
      hostName: hostName || "",
      description: description || "Join my Live Room!",
      shareLink: shareLink || "",
      privacy: privacy || "everyone",
      expiresAt,
    });

    // Log the share event
    await ShareRecord.create({
      sender: userId,
      contentType: contentType || "live_room",
      contentId: contentId || "",
      shareChannel: "my_story",
      shareLink: shareLink || "",
      message: description || "",
    });

    return res.status(200).json({
      status: true,
      message: "Shared to My Story for 24 hours!",
      data: story,
    });
  } catch (error) {
    console.error("share.postStory", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

const CONTENT_LABELS = {
  live_room: "Live Room",
  voice_room: "Voice Room",
  profile: "Profile",
  video: "Video",
  post: "Post",
  event: "Event",
  referral_link: "Referral Link",
};

const CHANNEL_LABELS = {
  in_app_chat: "In-App Chat",
  room_member: "Room Member",
  my_story: "My Story",
  whatsapp: "WhatsApp",
  messenger: "Messenger",
  facebook: "Facebook",
  telegram: "Telegram",
  sms: "SMS",
  email: "Email",
  copy_link: "Copy Link",
  native_share: "More Apps",
  contacts: "Contacts",
};

function formatShareDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

exports.logShare = async (req, res) => {
  try {
    const { senderId, receiverId, contentType, contentId, shareChannel, shareLink, message, metadata } = req.body;
    if (!senderId || !mongoose.isValidObjectId(senderId)) {
      return res.status(200).json({ status: false, message: "Valid senderId is required" });
    }

    const record = await ShareRecord.create({
      sender: senderId,
      receiver: receiverId || null,
      contentType: contentType || "referral_link",
      contentId: contentId || "",
      shareChannel: shareChannel || "copy_link",
      shareLink: shareLink || "",
      message: message || "",
      metadata: metadata || {},
    });

    return res.status(200).json({
      status: true,
      message: "Share recorded",
      data: record,
    });
  } catch (error) {
    console.error("share.logShare", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "30", 10), 1), 100);

    const filter = { sender: userId };
    const [total, rows] = await Promise.all([
      ShareRecord.countDocuments(filter),
      ShareRecord.find(filter)
        .populate("receiver", "name username uniqueId image")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const data = rows.map((row) => {
      const channel = row.shareChannel || "copy_link";
      const sharedTo = row.receiver?.name || row.metadata?.profileName || CHANNEL_LABELS[channel] || channel;
      return {
        _id: row._id,
        date: formatShareDate(row.createdAt),
        sharedTo,
        content: CONTENT_LABELS[row.contentType] || row.contentType || "Share",
        contentType: row.contentType,
        status: "Sent",
        shareChannel: channel,
        shareLink: row.shareLink || "",
        createdAt: row.createdAt,
      };
    });

    return res.status(200).json({
      status: true,
      message: "Success",
      total,
      page,
      limit,
      data,
    });
  } catch (error) {
    console.error("share.getHistory", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getStories = async (req, res) => {
  try {
    const stories = await Story.find({ expiresAt: { $gt: new Date() } })
      .populate("user", "name username uniqueId image")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return res.status(200).json({
      status: true,
      message: "Success",
      data: stories,
    });
  } catch (error) {
    console.error("share.getStories", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
