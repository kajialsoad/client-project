const mongoose = require("mongoose");

const luckyBagClaimSchema = new mongoose.Schema(
  {
    luckyBagId: { type: mongoose.Schema.Types.ObjectId, ref: "LuckyBag", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: String,
    uid: String,
    coins: { type: Number, default: 0 }, // reward won
    success: { type: Boolean, default: true },
    clickedAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("LuckyBagClaim", luckyBagClaimSchema);
