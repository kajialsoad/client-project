const mongoose = require("mongoose");

const kycSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    fullName: { type: String, default: "", trim: true },
    dob: { type: String, default: "" },
    nationality: { type: String, default: "", trim: true },
    idType: { type: String, default: "", trim: true },
    idNumber: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    idFrontImage: { type: String, default: "" },
    idBackImage: { type: String, default: "" },
    selfieImage: { type: String, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    note: { type: String, default: "", trim: true },
    reviewedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

kycSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Kyc", kycSchema);
