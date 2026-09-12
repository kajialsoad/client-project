const mongoose = require("mongoose");

const cmSettlementSchema = new mongoose.Schema(
  {
    settlementId: { type: String, required: true, unique: true }, // e.g. "SET-901"
    seller: { type: String, required: true }, // e.g. "Karim Coin Hub (CSL-901)"
    request: { type: String, required: true }, // e.g. "Bulk Redeem: 5,000,000 rCoins ($5,000 USD)"
    bKashAccount: { type: String, default: "" },
    status: { 
      type: String, 
      enum: ["Pending CM Approval", "Approved by Country Manager ✅", "Escalated to Master Admin ⚠️", "Rejected"],
      default: "Pending CM Approval" 
    },
    countryManager: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "ManagementAccount",
      default: null 
    },
    approvedBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      default: null 
    },
    approvedAt: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

cmSettlementSchema.index({ settlementId: 1 });
cmSettlementSchema.index({ status: 1 });
cmSettlementSchema.index({ countryManager: 1 });
cmSettlementSchema.index({ createdAt: -1 });

module.exports = mongoose.model("CMSettlement", cmSettlementSchema);
