const mongoose = require("mongoose");

/**
 * Broadcast Data / Gift Transaction history.
 *
 * One document is written for every room gift (Voice + Live). Besides the
 * sender/receiver we denormalise the full earning chain (agency → bd →
 * sub admin → country manager) so role-scoped Broadcast Data reads become a
 * single indexed match instead of walking the hierarchy on every query.
 */
const giftHistorySchema = new mongoose.Schema(
  {
    // Room where the gift was collected.
    roomId: { type: String, default: "", index: true },
    roomType: { type: Number, enum: [0, 1], default: 0, index: true }, // 0=Live (video), 1=Voice (audio)

    // Sender (the user who spent coins).
    senderUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    senderName: { type: String, default: "" },
    senderUniqueId: { type: String, default: "" },

    // Receiver / host (the account that earned from the gift).
    receiverUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    receiverName: { type: String, default: "" },
    receiverUniqueId: { type: String, default: "" },

    // Gift details.
    giftId: { type: mongoose.Schema.Types.ObjectId, ref: "Gift", default: null },
    giftName: { type: String, default: "" },
    giftImage: { type: String, default: "" },
    giftCoin: { type: Number, default: 0 }, // value of a single gift
    giftCount: { type: Number, default: 1 },
    giftAmount: { type: Number, default: 0 }, // total coins = giftCoin * giftCount

    // Earning captured for the receiver from this transaction.
    receiverEarning: { type: Number, default: 0 }, // rCoin credited to the host
    dollarEarning: { type: Number, default: 0 }, // receiverEarning converted to USD
    rCoinForCashOut: { type: Number, default: 0 }, // rate used at record time

    // Denormalised earning chain above the host for role-scoped reads.
    agencyId: { type: mongoose.Schema.Types.ObjectId, ref: "Agency", default: null, index: true },
    bdId: { type: mongoose.Schema.Types.ObjectId, ref: "ManagementAccount", default: null, index: true },
    subAdminId: { type: mongoose.Schema.Types.ObjectId, ref: "ManagementAccount", default: null, index: true },
    countryManagerId: { type: mongoose.Schema.Types.ObjectId, ref: "ManagementAccount", default: null, index: true },

    // Human-readable date/time captured in the app timezone for display.
    date: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Common read patterns: role field + time window.
giftHistorySchema.index({ receiverUserId: 1, createdAt: -1 });
giftHistorySchema.index({ senderUserId: 1, createdAt: -1 });
giftHistorySchema.index({ agencyId: 1, createdAt: -1 });
giftHistorySchema.index({ bdId: 1, createdAt: -1 });
giftHistorySchema.index({ subAdminId: 1, createdAt: -1 });
giftHistorySchema.index({ countryManagerId: 1, createdAt: -1 });
giftHistorySchema.index({ roomType: 1, createdAt: -1 });

module.exports = mongoose.model("GiftHistory", giftHistorySchema);
