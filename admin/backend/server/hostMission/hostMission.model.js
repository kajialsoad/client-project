const mongoose = require("mongoose");

const hostMissionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    periodType: {
      type: String,
      enum: ["DAILY", "WEEKLY"],
      required: true,
      index: true,
    },
    metricType: {
      type: String,
      enum: ["LIVE_MINUTES", "LIVE_HOURS", "GIFT_RCOIN"],
      required: true,
    },
    targetValue: { type: Number, required: true, min: 0 },
    rewardRCoin: { type: Number, required: true, min: 0 },
    enabled: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("HostMission", hostMissionSchema);
