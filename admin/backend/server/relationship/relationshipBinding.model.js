const mongoose = require("mongoose");

const relationshipBindingSchema = new mongoose.Schema(
  {
    relationType: { type: String, enum: ["cp", "friend"], required: true },
    inviterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationshipRequest", default: null },
    slotIndex: { type: Number, default: 1 },
    cpDiamondTotal: { type: Number, default: 0 },
    friendDiamondTotal: { type: Number, default: 0 },
    friendLevelIndex: { type: Number, default: 0 },
    friendCurrentLevelId: { type: mongoose.Schema.Types.ObjectId, ref: "RelationLevel", default: null },
    friendLevelProgress: { type: Number, default: 0 },
    friendCompletedLevelIndex: { type: Number, default: -1 },
    friendLevelStartedAt: { type: Date, default: null },
    friendLastLevelCompletedAt: { type: Date, default: null },
    friendValidityExpiredAt: { type: Date, default: null },
    status: { type: String, enum: ["active", "unbound"], default: "active", index: true },
    unboundAt: { type: Date, default: null },
    unboundByUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

relationshipBindingSchema.index({ relationType: 1, inviterUserId: 1, status: 1 });
relationshipBindingSchema.index({ relationType: 1, targetUserId: 1, status: 1 });

module.exports = mongoose.model("RelationshipBinding", relationshipBindingSchema);
