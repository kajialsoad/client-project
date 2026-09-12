const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const dailyRewardSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    lastClaimDate: { type: String, default: "" }, // YYYY-MM-DD
    streak: { type: Number, default: 0 }, // 0 to 7
    totalClaimedDiamonds: { type: Number, default: 0 },
    history: [
      {
        date: { type: String },
        streakDay: { type: Number },
        diamondsEarned: { type: Number },
        type: { type: String, default: "daily_checkin" }, // daily_checkin or lucky_wheel
        prizeName: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("DailyReward", dailyRewardSchema);
