const mongoose = require("mongoose");

const salaryRuleSchema = new mongoose.Schema(
  {
    roomType: {
      type: Number,
      enum: [0, 1],
      required: true,
      index: true,
    },
    levelName: { type: String, required: true, trim: true },
    giftTarget: { type: Number, required: true, min: 0 },
    baseSalary: { type: Number, required: true, min: 0 },
    agencyShare: { type: Number, default: 0, min: 0, max: 100 },
    bdShare: { type: Number, default: 0, min: 0, max: 100 },
    subAdminShare: { type: Number, default: 0, min: 0, max: 100 },
    countryManagerShare: { type: Number, default: 0, min: 0, max: 100 },
    requiredHoursPerDay: { type: Number, default: 0, min: 0, max: 24 },
    requiredDaysPerMonth: { type: Number, default: 0, min: 0, max: 31 },
    extraHoursTarget: { type: Number, default: 0, min: 0 },
    extraDaysTarget: { type: Number, default: 0, min: 0, max: 31 },
    timeCompletionBonus: { type: Number, default: 0, min: 0 },
    extraHoursBonus: { type: Number, default: 0, min: 0 },
    extraDaysBonus: { type: Number, default: 0, min: 0 },
    extraBonusMode: {
      type: String,
      enum: ["ONCE", "PER_SLAB"],
      default: "ONCE",
    },
    salaryPeriod: {
      type: String,
      enum: ["MONTHLY"],
      default: "MONTHLY",
    },
    enabled: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

salaryRuleSchema.index({ roomType: 1, giftTarget: 1 });
salaryRuleSchema.index({ roomType: 1, levelName: 1 }, { unique: true });

module.exports = mongoose.model("SalaryRule", salaryRuleSchema);
