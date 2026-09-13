const mongoose = require("mongoose");

const liveScheduleSchema = new mongoose.Schema(
  {
    hostUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, required: true, index: true },
    timezone: { type: String, default: "Asia/Dhaka" },
    status: {
      type: String,
      enum: ["scheduled", "notifying", "notified", "cancelled"],
      default: "scheduled",
      index: true,
    },
    notifiedAt: { type: Date, default: null, index: true },
    followerCount: { type: Number, default: 0 },
    sentTokenCount: { type: Number, default: 0 },
    failureCount: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

liveScheduleSchema.index({ hostUserId: 1, scheduledAt: -1 });
liveScheduleSchema.index({ status: 1, scheduledAt: 1, notifiedAt: 1 });

module.exports = mongoose.model("LiveSchedule", liveScheduleSchema);
