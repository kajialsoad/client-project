const mongoose = require("mongoose");

const relationLevelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    target: { type: Number, required: true },
    validity: { type: Number, required: true },
    type: { type: String, required: true, enum: ["couple", "friend"] },
    image: { type: String, required: true },
    coupleBox: { type: String, default: null },
    friendIcon: { type: String, default: null },
    friendSlots: { type: Number, default: 9 },
    gifts: [
      {
        type: { type: String, default: "" },
        image: { type: String, default: null },
        validity: { type: String, default: "" }
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("RelationLevel", relationLevelSchema);
