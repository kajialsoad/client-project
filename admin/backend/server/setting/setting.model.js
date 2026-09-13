const mongoose = require("mongoose");

const gameItemSchema = new mongoose.Schema(
  {
    name: { type: String, default: "NAME" },
    image: { type: String, default: "IMAGE" },
    link: { type: String, default: "LINK" },
    isActive: { type: Boolean, default: true },
    minWinPercent: { type: Number, default: 25 },
    maxWinPercent: { type: Number, default: 120 },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const settingSchema = new mongoose.Schema(
  {
    referralBonus: { type: Number, default: 50 }, //diamond
    referralCoinBonus: { type: Number, default: 50 }, //coin

    loginBonus: { type: Number, default: 50 },
    maxSecondForVideo: { type: Number, default: 30 },

    agoraKey: { type: String, default: "AGORA KEY" },
    agoraCertificate: { type: String, default: "AGORA CERTIFICATE" },

    privacyPolicyLink: { type: String, default: "PRIVACY POLICY LINK" },
    termsAndConditionLink: { type: String, default: "https://example.com/terms" },
    aboutUsLink: { type: String, default: "https://example.com/about" },

    privacyPolicyText: { type: String, default: "PRIVACY POLICY TEXT" },

    chatCharge: { type: Number, default: 10 },

    //private call charge
    maleCallCharge: { type: Number, default: 10 },
    femaleCallCharge: { type: Number, default: 10 },

    //random call charge
    femaleRandomCallRate: { type: Number, default: 10 },
    maleRandomCallRate: { type: Number, default: 10 },
    bothRandomCallRate: { type: Number, default: 10 },

    googlePlayEmail: { type: String, default: "GOOGLE PLAY EMAIL" },
    googlePlayKey: { type: String, default: "GOOGLE PLAY KEY" },
    googlePlaySwitch: { type: Boolean, default: false },

    stripeSwitch: { type: Boolean, default: false },
    stripePublishableKey: { type: String, default: "STRIPE PUBLISHABLE KEY" },
    stripeSecretKey: { type: String, default: "STRIPE SECRET KEY" },

    vipDiamond: { type: Number, default: 20 },

    resendApiKey: { type: String, default: "RESEND API KEY" },

    minRcoinForCashOut: { type: Number, default: 200 }, // minimum rCoin for withdraw [user redeem]

    rCoinForCashOut: { type: Number, default: 20 }, // coin trf to cash
    rCoinForDiamond: { type: Number, default: 20 }, // diamond trf to coin

    isFake: { type: Boolean, default: false },
    isAppActive: { type: Boolean, default: true },
    homeBackgroundVideo: { type: String, default: "" },
    isLiveEnabled: { type: Boolean, default: true },
    giftEnabled: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
    paymentGateway: { type: Array, default: [] },
    freeDiamondForAd: { type: Number, default: 20 },
    maxAdPerDay: { type: Number, default: 3 },
    liveDurationTime: { type: Number, default: 0 },
    gameCoin: { type: Array, default: [100, 200, 500, 1000, 2000] },
    gameRule: { type: String, default: "GAME RULE" },
    roulette_gameRule: { type: String, default: "roulette_gameRule" },
    pkEndTime: { type: Number, default: 0 },
    game: [gameItemSchema],
    privateKey: { type: Object, default: {} }, //firebase.json handle notification

    agencyCommission: { type: Number, default: 15 },
    // Real-time room gift commission for the hierarchy above the agency.
    // Default 0 so no money moves until an admin configures it.
    bdCommission: { type: Number, default: 0 },
    subAdminCommission: { type: Number, default: 0 },
    countryManagerCommission: { type: Number, default: 0 },
    minRcoinForCashOutAgency: { type: Number, default: 500 },
    locationApiKey: { type: String, default: "LOCATION API KEY" },
    callReceiverPercent: { type: Number, default: 0 }, //coin earn by call receiver

    //lucky gift
    adminTaxPercentForLuckyGift: { type: Number, default: 0 }, // lucky gift admin tax percentage
    receiverPercentForLuckyGift: { type: Number, default: 0 }, // lucky gift receiver percentage
    targetLuckyGiftCoin: { type: Number, default: 0 }, // total of all sender earnings from lucky gifts
    luckyGiftGlobalBannerCoin: { type: Number, default: 100000 }, // min lucky win to broadcast a global banner; smaller wins stay inside the room only

    coinForAllRoomAnnouncement: { type: Number, default: 0 }, // ( gift banner )
    coinForGameAnnouncement: { type: Number, default: 0 }, // ( game banner )

    cpInviteCoin: { type: Number, default: 0 },
    cpInviteDiamond: { type: Number, default: 0 },
    friendInviteCoin: { type: Number, default: 0 },
    friendInviteDiamond: { type: Number, default: 0 },
    payPerInvite: { type: Boolean, default: false },
    relationshipCostVersion: { type: Number, default: 1 },

    currency: {
      name: { type: String, default: "", unique: true },
      symbol: { type: String, default: "", unique: true },
      countryCode: { type: String, default: "" },
      currencyCode: { type: String, default: "" },
      isDefault: { type: Boolean, default: false },
    },

    // Room Level & Reward System
    roomLevelEnabled: { type: Boolean, default: true },
    roomRewardEnabled: { type: Boolean, default: true },
    roomRewardPercentage: { type: Number, default: 20 }, // 10% – 50%
    roomLevelThresholds: {
      type: [
        {
          level: { type: Number, required: true },
          coins: { type: Number, required: true },
          maxMembers: { type: Number, default: 15 },
          maxAdmin: { type: Number, default: 5 },
          frame: { type: String, default: "" },
          levelIcon: { type: String, default: "" },
        },
      ],
      default: [
        { level: 1, coins: 100000, maxMembers: 15, maxAdmin: 5 },
        { level: 2, coins: 500000, maxMembers: 25, maxAdmin: 10 },
        { level: 3, coins: 1000000, maxMembers: 30, maxAdmin: 15 },
        { level: 4, coins: 2500000, maxMembers: 40, maxAdmin: 20 },
        { level: 5, coins: 5000000, maxMembers: 50, maxAdmin: 25 },
        { level: 6, coins: 10000000, maxMembers: 60, maxAdmin: 30 },
        { level: 7, coins: 25000000, maxMembers: 70, maxAdmin: 35 },
        { level: 8, coins: 50000000, maxMembers: 80, maxAdmin: 40 },
        { level: 9, coins: 100000000, maxMembers: 90, maxAdmin: 45 },
      ],
    },

    // Audio Room Seat Mode Pricing (Coins / 30 Days)
    seat12Coins: { type: Number, default: 5000 },
    seat16Coins: { type: Number, default: 10000 },
    seat20Coins: { type: Number, default: 15000 },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

module.exports = mongoose.model("Setting", settingSchema);
