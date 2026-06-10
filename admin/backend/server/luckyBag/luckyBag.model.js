const mongoose = require("mongoose");

const luckyBagSchema = new mongoose.Schema(
  {
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    creatorName: String,
    creatorUid: String,
    
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveUser", required: true }, // active channel/room LiveUser Mongo ID
    liveStreamingId: { type: String, required: true }, // socket room identifier
    roomName: String,
    roomWelcome: String,
    
    totalValue: { type: Number, required: true },
    recipientsCount: { type: Number, required: true },
    claimedCount: { type: Number, default: 0 },
    message: { type: String, default: "" },
    distributionType: { type: String, enum: ["Equal", "Random"], default: "Equal" },
    duration: { type: Number, default: 30 }, // countdown in seconds
    adminTaxAmount: { type: Number, default: 0 },
    netValue: { type: Number, required: true }, // net coins (totalValue - adminTaxAmount)
    splits: { type: [Number], default: [] }, // pre-calculated coin distribution splits
    
    status: { type: String, enum: ["Active", "Distributed", "Refunded"], default: "Active" },
    refundAmount: { type: Number, default: 0 },
    refundTxId: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("LuckyBag", luckyBagSchema);
