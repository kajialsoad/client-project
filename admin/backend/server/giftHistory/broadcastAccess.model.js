const mongoose = require("mongoose");

/**
 * Per-account "Broadcast Data Enable" switch.
 *
 * Kept in its own tiny collection (keyed by role + accountId) so a single
 * toggle works uniformly for every role — plain user, host, agency, bd,
 * sub admin and country manager — without touching the User / Agency /
 * ManagementAccount schemas.
 *
 * No document => enabled by default.
 */
const broadcastAccessSchema = new mongoose.Schema(
  {
    // Normalised role key: user | host | agency | bd | sub_admin | country_manager
    role: { type: String, default: "user", index: true },

    // The account the switch belongs to (User._id, Agency._id or ManagementAccount._id).
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    enabled: { type: Boolean, default: true },

    // Audit: who flipped it last.
    updatedBy: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// One switch per (role, account).
broadcastAccessSchema.index({ role: 1, accountId: 1 }, { unique: true });

module.exports = mongoose.model("BroadcastAccess", broadcastAccessSchema);
