const mongoose = require("mongoose");

const relationshipRewardEntitlementSchema = new mongoose.Schema(
  {
    bindingId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationshipBinding", required: true, index: true },
    relationType: { type: String, enum: ["cp", "friend"], required: true, index: true },
    userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", index: true }],
    rewardType: { type: String, enum: ["anti_effect", "exclusive_frame"], required: true, index: true },
    storeItemType: { type: String, enum: ["svga", "frame"], required: true, index: true },
    rewardKey: { type: String, required: true, index: true },
    svga: { type: mongoose.Schema.Types.ObjectId, ref: "Svga", default: null },
    frame: { type: mongoose.Schema.Types.ObjectId, ref: "AvatarFrame", default: null },
    currentLevelId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationLevel", default: null },
    currentLevelName: { type: String, default: "" },
    giftIndex: { type: Number, default: 0 },
    grantCount: { type: Number, default: 0 },
    totalGrantedDays: { type: Number, default: 0 },
    expiresAt: { type: Date, default: null, index: true },
    lastGrantedAt: { type: Date, default: null },
    ownershipEndedAt: { type: Date, default: null, index: true },
    deactivationReason: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

relationshipRewardEntitlementSchema.index({ bindingId: 1, rewardKey: 1, rewardType: 1 }, { unique: true });

module.exports = mongoose.model("RelationshipRewardEntitlement", relationshipRewardEntitlementSchema);
