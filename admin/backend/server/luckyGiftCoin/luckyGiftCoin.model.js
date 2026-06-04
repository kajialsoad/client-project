const mongoose = require("mongoose");

const LuckyGiftCoinSchema = new mongoose.Schema(
  {
    minCoin: { type: Number, default: 0 },
    maxCoin: { type: Number, default: 0 },
    targetTotalGiftCoin: { type: Number, default: 0 }, //targeted total coin of the total gifts i.e. 10 gifts * 100 coin = 1000 coin
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = new mongoose.model("LuckyGiftCoin", LuckyGiftCoinSchema);
