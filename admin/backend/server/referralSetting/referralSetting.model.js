const mongoose = require("mongoose");

const referralSettingSchema = new mongoose.Schema(
  {
    isEnabled: {
      type: Boolean,
      default: true,
    },
    // Milestone rewards config
    milestoneRewards: [
      {
        count: { type: Number, required: true }, // e.g. 1, 5, 10
        coinReward: { type: Number, default: 0 },
        diamondReward: { type: Number, default: 0 },
        badgeReward: { type: String, default: "" }, // Badge name or ID
        title: { type: String, default: "" },
      },
    ],
    // Rate limits & Anti-spam
    dailyInviteLimit: {
      type: Number,
      default: 50,
    },
    hourlyInviteLimit: {
      type: Number,
      default: 15,
    },
    preventSameDevice: {
      type: Boolean,
      default: true,
    },
    preventSameIp: {
      type: Boolean,
      default: true,
    },
    requireMinActiveMinutes: {
      type: Number,
      default: 5,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("ReferralSetting", referralSettingSchema);
