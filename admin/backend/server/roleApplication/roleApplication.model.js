const mongoose = require("mongoose");

// Roles a normal app user can apply for from the Phone Simulator Apply Hub.
// "host" keeps its own legacy collection (HostRequest); the rest live here.
const TARGET_ROLES = ["agency", "bd", "sub_admin", "direct_seller"];

const roleApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetRole: { type: String, enum: TARGET_ROLES, required: true, index: true },

    // 0 = Live, 1 = Voice (ignored for coin-chain roles)
    roomType: { type: Number, enum: [0, 1], default: 0, index: true },

    // Code the applicant typed (BD / SUB / CM profileId). Empty => admin review.
    referralCode: { type: String, default: "", trim: true },

    /**
     * How this record started:
     * - "user_apply"    : the user applied upward with a code (or to admin)
     * - "direct_assign" : an upline added the user and is waiting for the user
     *                     to activate it. No role exists until activation.
     */
    origin: {
      type: String,
      enum: ["user_apply", "direct_assign"],
      default: "user_apply",
      index: true,
    },

    // Upline that created a direct assignment (BD / Sub Admin / CM).
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
    },

    // Management account that must review this application. Null => master admin.
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },

    // Applicant supplied form data (phone, country, bankDetails, experience...).
    details: { type: mongoose.Schema.Types.Mixed, default: {} },

    // 1 pending, 2 accepted, 3 rejected
    status: { type: Number, enum: [1, 2, 3], default: 1, index: true },
    reason: { type: String, default: "" },

    // Who decided: "reviewer" (upline role) or "admin" (master admin override)
    decidedByType: { type: String, enum: ["", "reviewer", "admin"], default: "" },
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
    },
    decidedAt: { type: Date, default: null },

    // Record created on approval, so the audit trail points at the real account.
    createdAgency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null,
    },
    createdAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

roleApplicationSchema.index({ user: 1, targetRole: 1, roomType: 1, status: 1 });
roleApplicationSchema.index({ user: 1, origin: 1, status: 1 });
roleApplicationSchema.index({ reviewer: 1, status: 1 });
roleApplicationSchema.index({ createdAt: -1 });

module.exports = mongoose.model("RoleApplication", roleApplicationSchema);
module.exports.TARGET_ROLES = TARGET_ROLES;
