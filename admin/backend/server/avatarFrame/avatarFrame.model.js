const mongoose = require("mongoose");

const AvatarFrameSchema = new mongoose.Schema(
  {
    image: String,
    diamond: Number,
    name: String,
    validity: Number,
    validityType: String,
    validationTag: String,
    isDelete: { type: Boolean, default: false },
    exclusive: { type: Boolean, default: false },
    exclusiveFor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    rewardManaged: { type: Boolean, default: false, index: true },
    relationRewardKey: { type: String, default: "", index: true },
    relationRewardType: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

AvatarFrameSchema.index({ isDelete: 1 });

module.exports = mongoose.model("AvatarFrame", AvatarFrameSchema);
