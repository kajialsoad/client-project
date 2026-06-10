const mongoose = require("mongoose");

const luckyBagSettingSchema = new mongoose.Schema(
  {
    isEnabled: { type: Boolean, default: true },
    minCoins: { type: Number, default: 500 },
    maxCoins: { type: Number, default: 50000 },
    minRecipients: { type: Number, default: 5 },
    maxRecipients: { type: Number, default: 100 },
    durations: { type: [Number], default: [30, 60, 120] },
    adminTax: { type: Number, default: 0 }, // Admin Tax percentage (0% to 10%)
    
    // Broadcast Banner settings
    bannerDuration: { type: Number, default: 20 }, // banner display time in seconds
    minCoinsForBroadcast: { type: Number, default: 1000 }, // min coins to trigger global broadcast
    textTemplate: { type: String, default: "{senderName} sent a {totalCoins} Coins Lucky Bag! Go >" },
    bannerUrl: { type: String, default: "" },
    audioUrl: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("LuckyBagSetting", luckyBagSettingSchema);
