const mongoose = require("mongoose");

const giftStoreGrantSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    asset: { type: mongoose.Schema.Types.ObjectId, ref: "GiftStoreAsset", required: true },
    kind: { type: String, required: true, index: true },
    expiresAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

giftStoreGrantSchema.index({ userId: 1, kind: 1, asset: 1 }, { unique: true });

module.exports = mongoose.model("GiftStoreGrant", giftStoreGrantSchema);
