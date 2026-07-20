const mongoose = require("mongoose");

const ROLE_TYPES = [
  "country_manager",
  "sub_admin",
  "bd",
  "direct_seller",
];

const managementAccountSchema = new mongoose.Schema(
  {
    roleType: {
      type: String,
      enum: ROLE_TYPES,
      required: true,
      index: true,
    },
    // 0 = Live, 1 = Voice. Coin-chain roles (direct_seller) default to 0 and ignore in UI.
    roomType: {
      type: Number,
      enum: [0, 1],
      default: 0,
      index: true,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    profileId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phoneNumber: { type: String, default: "" },
    email: { type: String, default: "" },
    password: { type: String, default: "" },
    country: { type: String, default: "" },
    city: { type: String, default: "" },
    stateProvince: { type: String, default: "" },
    zipCode: { type: String, default: "" },
    address: { type: String, default: "" },
    image: { type: String, default: "" },
    coinLimit: { type: Number, default: 0, min: 0 },
    walletCoin: { type: Number, default: 0, min: 0 },
    dollar: { type: Number, default: 0, min: 0 },
    permissions: {
      type: Map,
      of: Boolean,
      default: {},
    },
    isActive: { type: Boolean, default: true, index: true },
    joinedDate: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

managementAccountSchema.index({ roleType: 1, roomType: 1, isActive: 1 });
managementAccountSchema.index({ parent: 1, roleType: 1 });

module.exports = mongoose.model("ManagementAccount", managementAccountSchema);
module.exports.ROLE_TYPES = ROLE_TYPES;
