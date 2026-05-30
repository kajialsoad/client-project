const mongoose = require("mongoose");

const svgaSchema = new mongoose.Schema(
  {
    image: String,
    thumbnail: { type: String, default: "" },
    diamond: Number,
    name: String,
    isDelete: { type: Boolean, default: false },
    validity: Number,
    validityType: String,
    validationTag: String,
    rewardManaged: { type: Boolean, default: false, index: true },
    relationRewardKey: { type: String, default: "", index: true },
    relationRewardType: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("Svga", svgaSchema);
