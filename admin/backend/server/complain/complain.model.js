const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const complainSchema = new Schema(
  {
    message: String,
    contact: String,
    image: { type: String, default: null },
    solved: { type: Boolean, default: false },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    reportType: { type: String, default: "general" },
    sellerId: { type: String, default: "" },
    sellerUser: { type: Schema.Types.ObjectId, ref: "User", default: null },
    sellerRole: { type: String, default: "" },
    reason: { type: String, default: "" },
    trxId: { type: String, default: "" },
    amount: { type: Number, default: 0 },
    sellerReply: { type: String, default: "" },
    sellerProofImage: { type: String, default: "" },
    sellerRepliedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["PENDING", "OPEN", "SELLER_REPLIED", "RESOLVED", "REJECTED"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

complainSchema.index({ solved: 1 });
complainSchema.index({ userId: 1 });
complainSchema.index({ sellerUser: 1 });
complainSchema.index({ sellerId: 1 });

module.exports = mongoose.model("Complain", complainSchema);
