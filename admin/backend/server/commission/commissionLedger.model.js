const mongoose = require("mongoose");

/**
 * Every commission / payout credit that lands in a hierarchy account.
 *
 * This is the audit trail for money that used to be calculated but never
 * stored: room gift commission for BD / Sub Admin / Country Manager, and the
 * salary settlement payout for the host and its upline.
 *
 * `idempotencyKey` makes a credit impossible to apply twice (e.g. an admin
 * clicking "PAID" again, or a socket retry).
 */
const commissionLedgerSchema = new mongoose.Schema(
  {
    // Who earned it
    role: {
      type: String,
      enum: ["host", "agency", "bd", "sub_admin", "country_manager"],
      required: true,
      index: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // Where it came from
    source: {
      type: String,
      enum: ["GIFT", "SETTLEMENT"],
      required: true,
      index: true,
    },
    hostUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    settlement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalarySettlement",
      default: null,
      index: true,
    },

    roomType: { type: Number, enum: [0, 1], default: 0, index: true },
    period: { type: String, default: "" },

    // Money
    baseAmount: { type: Number, default: 0 }, // amount the share was taken from
    sharePercent: { type: Number, default: 0 },
    coin: { type: Number, default: 0 },

    idempotencyKey: { type: String, required: true, unique: true },
    note: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

commissionLedgerSchema.index({ account: 1, createdAt: -1 });
commissionLedgerSchema.index({ source: 1, createdAt: -1 });

module.exports = mongoose.model("CommissionLedger", commissionLedgerSchema);
