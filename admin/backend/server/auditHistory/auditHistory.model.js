const mongoose = require("mongoose");

const auditHistorySchema = new mongoose.Schema(
  {
    user: {
      name: { type: String, default: "Unknown" },
      email: { type: String, default: "" },
      type: { type: String, enum: ["Admin", "Staff"], default: "Admin" },
    },
    module: { type: String, default: "" },
    action: {
      type: String,
      enum: ["Create", "Update", "Delete", "Toggle Status"],
      default: "Create",
    },
    description: { type: String, default: "" },
    targetId: { type: String, default: "" },
    ip: { type: String, default: "" },
    route: { type: String, default: "" },
    requestData: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("AuditHistory", auditHistorySchema);
