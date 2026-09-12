const mongoose = require("mongoose");

const coinSellerSchema = new mongoose.Schema(
  {
    mobileNumber: { type: String, default: "" },
    countryCode: { type: String, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    uniqueId: { type: Number }, //uniqueId of the user
    // Optional link to Direct Seller management account
    parentDirectSeller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    coin: { type: Number, default: 0 }, //balancing coin of coinseller
    spendCoin: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: true },
    sellRate: { type: Number, default: 0 },
    buyRate: { type: Number, default: 0 },
    bKash: { type: String, default: "" },
    nagad: { type: String, default: "" },
    countryFlag: { type: String, default: "🇧🇩" },
    isActive: { type: Boolean, default: true },
    isDelete: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

coinSellerSchema.index({ user: 1 });
coinSellerSchema.index({ isActive: 1 });

module.exports = mongoose.model("CoinSeller", coinSellerSchema);
