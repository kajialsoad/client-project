const mongoose = require("mongoose");

const hostRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, default: "" },
    uniqueId: { type: String, default: "" },
    country: { type: String, default: "" },
    bankDetails: { type: String, default: "" },
    bio: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    agencyCode: { type: String, default: "" },
    document: { type: String, default: "" }, //verification document proof
    date: { type: String, default: "" },
    mobile: { type: String, default: "" },
    type: { type: Number, default: 1, enum: [1, 2] },
    /**
     * Who started this record:
     * - "user"          : the user applied to an agency (agency decides)
     * - "agency_invite" : the agency invited this user (the user decides)
     */
    origin: {
      type: String,
      enum: ["user", "agency_invite"],
      default: "user",
      index: true,
    },
    status: { type: Number, default: 1, enum: [1, 2, 3] }, //1.pending 2.accepted 3.declined
    reason: { type: String, default: "" },
    // 0 = Live host request, 1 = Voice host request
    roomType: { type: Number, enum: [0, 1], default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

hostRequestSchema.index({ createdAt: 1 });
hostRequestSchema.index({ user: 1, roomType: 1, status: 1 });

module.exports = mongoose.model("HostRequest", hostRequestSchema);
