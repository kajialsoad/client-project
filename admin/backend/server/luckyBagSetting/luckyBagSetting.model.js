const mongoose = require("mongoose");

const luckyBagSettingSchema = new mongoose.Schema(
  {
    isEnabled: { type: Boolean, default: true },
    minCoins: { type: Number, default: 100 },
    maxCoins: { type: Number, default: 5000000 },
    minRecipients: { type: Number, default: 5 },
    maxRecipients: { type: Number, default: 100 },
    durations: { type: [Number], default: [30, 60, 120] },
    coinSlabs: { type: [Number], default: [10000, 300000, 600000, 1500000, 3000000] },
    recipientSlabs: { type: [Number], default: [10, 20, 30, 50, 70] },
    durationSlabs: { type: [Number], default: [180, 120, 60, 45, 30] },
    adminTax: { type: Number, default: 0 }, // Admin Tax percentage (0% to 10%)
    
    // Broadcast Banner settings
    bannerDuration: { type: Number, default: 3 }, // per-card banner display time in seconds
    minCoinsForBroadcast: { type: Number, default: 1000 }, // min coins to trigger global broadcast
    textTemplate: { type: String, default: "{senderName} sent a {totalCoins} Coins Lucky Bag in {roomName} (ID: {roomId})! Go >" },
    bannerUrl: { type: String, default: "" },
    audioUrl: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("LuckyBagSetting", luckyBagSettingSchema);
