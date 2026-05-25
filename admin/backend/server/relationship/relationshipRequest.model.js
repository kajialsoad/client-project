const mongoose = require("mongoose");

const relationshipRequestSchema = new mongoose.Schema(
  {
    relationType: { type: String, enum: ["cp", "friend"], required: true },
    inviterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    slotIndex: { type: Number, default: 1 },
    paymentType: { type: String, enum: ["coin", "diamond"], default: "diamond" },
    chargedAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "accepted", "rejected", "expired", "cancelled"], default: "pending", index: true },
    respondedAt: { type: Date, default: null },
    acceptedAt: { type: Date, default: null },
    rejectedAt: { type: Date, default: null },
    expiredAt: { type: Date, default: null },
    costVersion: { type: Number, default: 1 },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

relationshipRequestSchema.index({ relationType: 1, inviterUserId: 1, targetUserId: 1, status: 1 });

module.exports = mongoose.model("RelationshipRequest", relationshipRequestSchema);
