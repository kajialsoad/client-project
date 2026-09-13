const mongoose = require("mongoose");

const hostMissionClaimSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HostMission",
      required: true,
      index: true,
    },
    missionCode: { type: String, required: true, trim: true, index: true },
    periodType: {
      type: String,
      enum: ["DAILY", "WEEKLY"],
      required: true,
      index: true,
    },
    periodKey: { type: String, required: true, trim: true, index: true },
    progressValue: { type: Number, default: 0 },
    rewardRCoin: { type: Number, default: 0 },
    claimedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

hostMissionClaimSchema.index(
  { user: 1, missionCode: 1, periodKey: 1 },
  { unique: true, name: "one_host_mission_claim_per_period" }
);

module.exports = mongoose.model("HostMissionClaim", hostMissionClaimSchema);
