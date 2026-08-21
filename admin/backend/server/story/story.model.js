const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    contentType: {
      type: String,
      enum: ["live_room", "voice_room", "profile", "custom_image", "event"],
      default: "live_room",
    },
    contentId: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      default: "",
    },
    thumbnail: {
      type: String,
      default: "",
    },
    hostName: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    shareLink: {
      type: String,
      default: "",
    },
    privacy: {
      type: String,
      enum: ["everyone", "friends"],
      default: "everyone",
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index automatically deletes document after expiresAt
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("Story", storySchema);
