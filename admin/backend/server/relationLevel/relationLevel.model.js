const mongoose = require("mongoose");

const relationLevelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    target: { type: Number, required: true },
    validity: { type: Number, required: true },
    validityResetMode: {
      type: String,
      enum: ["keep_progress", "restart_level", "restart_from_level_1"],
      default: "keep_progress",
    },
    type: { type: String, required: true, enum: ["couple", "friend"] },
    image: { type: String, required: true },
    coupleBox: { type: String, default: null },
    friendIcon: { type: String, default: null },
    friendSlots: { type: Number, default: 9 },
    gifts: [
      {
        type: { type: String, default: "" },
        image: { type: String, default: null },
        validity: { type: String, default: "" },
        // When true (admin-confirmed), this frame gift shows the couple partner's
        // photo inside its small ring on avatars/profiles.
        partnerRing: { type: Boolean, default: false }
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("RelationLevel", relationLevelSchema);
