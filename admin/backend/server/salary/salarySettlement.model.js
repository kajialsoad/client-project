const mongoose = require("mongoose");

const salarySettlementSchema = new mongoose.Schema(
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
    period: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
    rule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalaryRule",
      default: null,
    },
    snapshot: {
      giftIncome: { type: Number, default: 0 },
      giftTarget: { type: Number, default: 0 },
      totalHours: { type: Number, default: 0 },
      completedDays: { type: Number, default: 0 },
      extraHours: { type: Number, default: 0 },
      extraDays: { type: Number, default: 0 },
      baseSalary: { type: Number, default: 0 },
      timeCompletionBonus: { type: Number, default: 0 },
      extraHoursBonus: { type: Number, default: 0 },
      extraDaysBonus: { type: Number, default: 0 },
      finalSalary: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "PAID", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    paymentReference: { type: String, default: "", trim: true },
    note: { type: String, default: "", trim: true },
    approvedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

salarySettlementSchema.index(
  { user: 1, roomType: 1, period: 1 },
  { unique: true }
);

module.exports = mongoose.model("SalarySettlement", salarySettlementSchema);
