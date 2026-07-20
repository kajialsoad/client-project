const mongoose = require("mongoose");

const workSessionSchema = new mongoose.Schema(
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
    roomId: { type: String, required: true, trim: true, index: true },
    startedAt: { type: Date, required: true, default: Date.now },
    endedAt: { type: Date, default: null },
    durationSeconds: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED"],
      default: "ACTIVE",
      index: true,
    },
    endReason: {
      type: String,
      enum: ["HOST_END", "ROOM_END", "DISCONNECT", "ADMIN_END", "REPLACED", "MANUAL"],
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

workSessionSchema.index({ user: 1, roomType: 1, startedAt: 1 });
workSessionSchema.index(
  { user: 1, roomType: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "ACTIVE" },
    name: "one_active_session_per_room_type",
  }
);

module.exports = mongoose.model("HostWorkSession", workSessionSchema);
