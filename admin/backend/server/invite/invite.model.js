const mongoose = require("mongoose");

const inviteSchema = new mongoose.Schema(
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
    inviteCode: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    inviteLink: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["sent", "opened", "registered", "active", "rewarded"],
      default: "sent",
      index: true,
    },
    source: {
      type: String,
      enum: ["whatsapp", "messenger", "facebook", "telegram", "sms", "email", "contacts", "copy_link", "story", "other"],
      default: "copy_link",
    },
    deviceFingerprint: {
      type: String,
      default: "",
      index: true,
    },
    ipAddress: {
      type: String,
      default: "",
    },
    receiverPhone: {
      type: String,
      default: "",
      index: true,
    },
    receiverName: {
      type: String,
      default: "",
    },
    rewardCoinsEarned: {
      type: Number,
      default: 0,
    },
    openedAt: {
      type: Date,
      default: null,
    },
    registeredAt: {
      type: Date,
      default: null,
    },
    rewardedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

inviteSchema.index({ sender: 1, receiver: 1 });
inviteSchema.index({ sender: 1, createdAt: -1 });

module.exports = mongoose.model("Invite", inviteSchema);
