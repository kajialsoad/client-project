const mongoose = require("mongoose");

const externalGameTransactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    uniqueId: { type: Number, required: true, index: true },
    transactionId: { type: String, required: true, unique: true, trim: true },
    token: { type: String, default: "" },
    gameId: { type: String, default: "" },
    gameName: { type: String, default: "" },
    action: {
      type: String,
      enum: ["BET", "WIN", "ROLLBACK", "VERIFY"],
      required: true,
      index: true,
    },
    amount: { type: Number, default: 0 },
    beforeBalance: { type: Number, default: 0 },
    afterBalance: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED", "DUPLICATE"],
      default: "SUCCESS",
      index: true,
    },
    detail: { type: String, default: "" },
    providerRequest: { type: Object, default: {} },
    providerResponse: { type: Object, default: {} },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

externalGameTransactionSchema.index({ gameId: 1, gameName: 1 });
externalGameTransactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("ExternalGameTransaction", externalGameTransactionSchema);
