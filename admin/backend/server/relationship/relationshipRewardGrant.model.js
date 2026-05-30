const mongoose = require("mongoose");

const relationshipRewardGrantSchema = new mongoose.Schema(
  {
    bindingId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationshipBinding", required: true, index: true },
    relationType: { type: String, enum: ["cp", "friend"], required: true, index: true },
    relationLevelId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationLevel", required: true, index: true },
    relationLevelName: { type: String, default: "" },
    rewardType: { type: String, enum: ["anti_effect", "exclusive_frame"], required: true, index: true },
    storeItemType: { type: String, enum: ["svga", "frame"], required: true },
    rewardKey: { type: String, required: true },
    svga: { type: mongoose.Schema.Types.ObjectId, ref: "Svga", default: null },
    frame: { type: mongoose.Schema.Types.ObjectId, ref: "AvatarFrame", default: null },
    giftIndex: { type: Number, default: 0 },
    validityDays: { type: Number, default: 0 },
    userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

relationshipRewardGrantSchema.index({ bindingId: 1, relationLevelId: 1, giftIndex: 1, rewardType: 1 }, { unique: true });

module.exports = mongoose.model("RelationshipRewardGrant", relationshipRewardGrantSchema);
