const mongoose = require("mongoose");

const LuckyGiftCoinSlabSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    minCoin: { type: Number, default: 0 },
    maxCoin: { type: Number, default: 0 },
    targetCoin: { type: Number, default: 0 }, //targeted coin to reach at that limit for senderUser who send lucky gift
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = new mongoose.model("LuckyGiftCoinSlab", LuckyGiftCoinSlabSchema);
