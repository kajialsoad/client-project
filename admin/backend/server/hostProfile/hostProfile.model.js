const mongoose = require("mongoose");

const hostProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    roomType: {
      type: Number,
      enum: [0, 1],
      required: true,
      index: true,
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null,
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    bankDetails: { type: String, default: "" },
    hostLoginString: { type: String, default: "" },
    joinedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

hostProfileSchema.index({ user: 1, roomType: 1 }, { unique: true });
hostProfileSchema.index({ agency: 1, isActive: 1 });

module.exports = mongoose.model("HostProfile", hostProfileSchema);
