const mongoose = require("mongoose");

const pkBattleHistorySchema = new mongoose.Schema(
  {
    pkId: { type: String, required: true, unique: true },
    host1Id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    host2Id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    host1Name: { type: String, default: "" },
    host2Name: { type: String, default: "" },
    host1UniqueId: { type: String, default: "" },
    host2UniqueId: { type: String, default: "" },
    host1Image: { type: String, default: "" },
    host2Image: { type: String, default: "" },
    host1LiveStreamingId: { type: String, default: "" },
    host2LiveStreamingId: { type: String, default: "" },
    host1Score: { type: Number, default: 0 },
    host2Score: { type: Number, default: 0 },
    winnerHostId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    isDraw: { type: Boolean, default: false },
    endedBy: { type: String, default: "TIMER" },
    endedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

pkBattleHistorySchema.index({ host1Id: 1, endedAt: -1 });
pkBattleHistorySchema.index({ host2Id: 1, endedAt: -1 });

module.exports = mongoose.model("PkBattleHistory", pkBattleHistorySchema);
