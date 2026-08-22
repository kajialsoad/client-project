const mongoose = require("mongoose");

const shareSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    contentType: {
      type: String,
      enum: ["live_room", "voice_room", "profile", "video", "post", "event", "referral_link"],
      required: true,
    },
    contentId: {
      type: String,
      default: "",
    },
    shareChannel: {
      type: String,
      enum: ["in_app_chat", "room_member", "my_story", "whatsapp", "messenger", "facebook", "telegram", "sms", "email", "copy_link", "native_share", "contacts"],
      default: "copy_link",
    },
    shareLink: {
      type: String,
      default: "",
    },
    message: {
      type: String,
      default: "",
    },
    metadata: {
      hostName: { type: String, default: "" },
      roomName: { type: String, default: "" },
      thumbnail: { type: String, default: "" },
      profileName: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

shareSchema.index({ sender: 1, createdAt: -1 });

module.exports = mongoose.model("ShareRecord", shareSchema);
