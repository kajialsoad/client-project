const mongoose = require("mongoose");

const agencySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, //_id of the user who become agent
    bankDetails: { type: String, default: "" },
    name: String,
    image: String,
    agencyCode: { type: Number },
    uniqueId: { type: Number }, //uniqueId of the user
    mobile: { type: String },

    // 0 = Live, 1 = Voice
    roomType: { type: Number, enum: [0, 1], default: 0, index: true },
    bd: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    // Set when a Country Manager directly assigns an agency (bd may stay null).
    countryManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ManagementAccount",
      default: null,
      index: true,
    },
    isVerified: { type: Boolean, default: true },

    withdrawableCoin: { type: Number, default: 0 },
    pendingWithdrawableRequestCoin: { type: Number, default: 0 },
    redeemEnable: { type: Boolean, default: true },

    rCoin: { type: Number, default: 0 }, //  commission of agency in wallet
    currentCoin: { type: Number, default: 0 }, // current commission of agency
    currentHostCoin: { type: Number, default: 0 }, //update in real time when host under this agency earn
    currentLiveHostCoin: { type: Number, default: 0 }, // Live room (video) host earnings
    currentVoiceHostCoin: { type: Number, default: 0 }, // Voice room (audio) host earnings

    totalCoin: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },

    loginString: { type: String, default: "" },
    isDemo: { type: Boolean, default: false },

  },
  {
    timestamps: true,
    versionKey: false,
  }
);

agencySchema.index({ isActive: 1 });
agencySchema.index({ uniqueId: 1, roomType: 1 }, { unique: true });
agencySchema.index({ agencyCode: 1, roomType: 1 }, { unique: true });
agencySchema.index({ user: 1, roomType: 1 }, { unique: true });
agencySchema.index({ loginString: 1 }, { unique: true, sparse: true });
agencySchema.index({ createdAt: -1 });

module.exports = mongoose.model("Agency", agencySchema);
