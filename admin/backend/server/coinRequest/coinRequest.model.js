const mongoose = require("mongoose");

// Coin request raised from the phone panel (Buy / Sell / Recharge).
// It is a request record only — actual coin movement is handled by an
// authorised admin on approval, so this never mutates balances by itself.
const coinRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    roleType: { type: String, default: "", trim: true },
    type: {
      type: String,
      enum: ["BUY", "SELL", "RECHARGE"],
      required: true,
      index: true,
    },
    amount: { type: Number, default: 0, min: 0 }, // coins
    dollarAmount: { type: Number, default: 0, min: 0 },
    bdtAmount: { type: Number, default: 0, min: 0 },
    // Target seller who handles/fulfills this request (Coin Seller or Direct Seller)
    targetSeller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CoinSeller",
      default: null,
      index: true,
    },
    targetDirectSeller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    sellerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    paymentMethod: { type: String, default: "bKash", trim: true },
    trxId: { type: String, default: "", trim: true },
    // RECHARGE: target user who will receive the coins (seller → receiver)
    receiverUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    note: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    reviewNote: { type: String, default: "", trim: true },
    reviewedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

coinRequestSchema.index({ user: 1, type: 1, createdAt: -1 });
coinRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("CoinRequest", coinRequestSchema);
