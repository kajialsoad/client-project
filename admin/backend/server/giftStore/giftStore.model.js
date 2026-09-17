const mongoose = require("mongoose");

const KINDS = ["medal", "chatBubble", "profileSort"];

const giftStoreAssetSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: KINDS, required: true, index: true },
    image: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    diamond: { type: Number, default: 0 },
    name: { type: String, default: "" },
    validity: { type: Number, default: 7 },
    validityType: { type: String, default: "Days" },
    validationTag: { type: String, default: "" },
    isDelete: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

giftStoreAssetSchema.index({ kind: 1, isDelete: 1, createdAt: -1 });

module.exports = mongoose.model("GiftStoreAsset", giftStoreAssetSchema);
module.exports.KINDS = KINDS;
