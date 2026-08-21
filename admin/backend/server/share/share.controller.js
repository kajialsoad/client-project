const mongoose = require("mongoose");
const ShareRecord = require("./share.model");
const Story = require("../story/story.model");
const User = require("../user/user.model");
const LiveUser = require("../liveUser/liveUser.model");
const Follower = require("../follower/follower.model");
const Chat = require("../chat/chat.model");
const ChatTopic = require("../chatTopic/chatTopic.model");

exports.getSuggestedFriends = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    const search = (req.query.search || "").trim();

    let users = [];
    if (search) {
      const isNum = !isNaN(search) && search.length > 0;
      users = await User.find({
        isBlock: false,
        _id: { $ne: userId },
        $or: [
          { name: { $regex: search, $options: "i" } },
          { username: { $regex: search, $options: "i" } },
          ...(isNum ? [{ uniqueId: Number(search) }] : []),
        ],
      })
        .select("name username uniqueId image isOnline isBusy")
        .limit(20)
        .lean();
    } else {
      // Find following / interacted users
      const following = await Follower.find({ fromUserId: userId }).select("toUserId").limit(15).lean();
      const followingIds = following.map((f) => f.toUserId);

      if (followingIds.length > 0) {
        users = await User.find({ _id: { $in: followingIds }, isBlock: false })
          .select("name username uniqueId image isOnline isBusy")
          .limit(15)
          .lean();
      }

      // If less than 10, fill with active online users
      if (users.length < 10) {
        const excludeIds = [userId, ...users.map((u) => u._id)];
        const fallbackUsers = await User.find({
          _id: { $nin: excludeIds },
          isBlock: false,
        })
          .sort({ isOnline: -1, lastLogin: -1 })
          .select("name username uniqueId image isOnline isBusy")
          .limit(15 - users.length)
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

    if (liveStreamingId && mongoose.isValidObjectId(liveStreamingId)) {
      const live = await LiveUser.findById(liveStreamingId)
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

      const chatMsg = await Chat.create({
        sender: senderId,
        receiver: receiverId,
        topic: topic._id,
        message: message || "Join my room!",
        messageType: 4, // Type 4: Rich Room / Share invitation card
        date: new Date().toISOString(),
        isRead: false,
      });

      topic.chat = chatMsg._id;
      await topic.save();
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
