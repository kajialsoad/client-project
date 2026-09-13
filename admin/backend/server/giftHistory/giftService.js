const mongoose = require("mongoose");

const User = require("../user/user.model");
const Gift = require("../gift/gift.model");
const GiftCategory = require("../giftCategory/giftCategory.model");
const Wallet = require("../wallet/wallet.model");
const Agency = require("../agency/agency.model");
const Setting = require("../setting/setting.model");

const { distributeGiftCommission } = require("../commission/commission.service");
const { recordRoomGift } = require("./giftHistory.service");

/**
 * HTTP gift settlement for Fake* hosts and any HTTP caller.
 *
 * This is NOT used by the live-room socket path (`normalUserGift`) or the
 * chat/call socket path (`chatOrCallGiftSent`). Those already deduct diamonds,
 * credit rCoin, pay agency + hierarchy commission, and emit to the room.
 *
 * `recordRoomGift()` only writes a GiftHistory document. It does not move
 * diamonds or rCoin. Call it after the coin movement below — never wrap it
 * in a second deduction/credit.
 *
 * Fake-host demo (`receiverUserId` empty / not a valid ObjectId):
 *   still deducts the sender and writes Wallet outgoing (legacy behaviour).
 *   Does not invent a receiver and does not credit anyone.
 */

const WALLET_TYPE_BY_KIND = {
  live: 0,
  call: 3,
  callgift: 19,
  chatgift: 18,
};

const kolkataDate = () =>
  new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

const fail = (message) => ({ status: false, message, user: null });

const resolveWalletType = (type) => {
  const key = String(type || "live")
    .trim()
    .toLowerCase();
  return WALLET_TYPE_BY_KIND[key] ?? 0;
};

const resolveRoomType = (roomType, liveType, kind) => {
  if (roomType === 0 || roomType === 1 || roomType === "0" || roomType === "1") {
    return Number(roomType) === 1 ? 1 : 0;
  }
  if (String(liveType || "").toLowerCase() === "audio") return 1;
  if (kind === "live") return 0;
  return 0;
};

const loadSetting = async () => {
  if (typeof settingJSON !== "undefined" && settingJSON) return settingJSON;
  return Setting.findOne().lean();
};

/**
 * Lucky-gift receiver share (same Setting percents as `normalUserGift`).
 * HTTP settlement does not run the live-room jackpot / banner / FCM path.
 */
const resolveReceiverCredit = async (gift, totalCoin, setting) => {
  if (!gift?.category) {
    return { receiverCredit: totalCoin, isLuckyGift: false };
  }

  const category = await GiftCategory.findById(gift.category).select("name").lean();
  const isLuckyGift = Boolean(category?.name && category.name.toLowerCase() === "lucky");
  if (!isLuckyGift) {
    return { receiverCredit: totalCoin, isLuckyGift: false };
  }

  // Same falsy fallback as socket `normalUserGift` (0/missing → 10).
  const adminShare = totalCoin * ((setting?.adminTaxPercentForLuckyGift || 10) / 100);
  const receiverShare = totalCoin * ((setting?.receiverPercentForLuckyGift || 10) / 100);
  const remainingCoin = totalCoin - (adminShare + receiverShare);
  const potIncrease = Math.round(remainingCoin);
  const receiverCredit = Math.round(receiverShare);

  if (setting?._id && potIncrease > 0) {
    await Setting.updateOne({ _id: setting._id }, { $inc: { targetLuckyGiftCoin: potIncrease } });
  }

  return { receiverCredit, isLuckyGift: true };
};

const creditHostAgency = async ({ receiver, totalCoin, setting, roomType }) => {
  if (!receiver?.isHost || !receiver.hostAgency) return;

  const agencyCommissionPercent = Number(setting?.agencyCommission || 0);
  const agencyCommissionAmount = Math.floor((totalCoin * agencyCommissionPercent) / 100);

  const agencyInc = {
    currentHostCoin: totalCoin,
  };
  if (roomType === 0) {
    agencyInc.currentLiveHostCoin = totalCoin;
  } else {
    agencyInc.currentVoiceHostCoin = totalCoin;
  }
  if (agencyCommissionAmount > 0) {
    agencyInc.currentCoin = agencyCommissionAmount;
    agencyInc.rCoin = agencyCommissionAmount;
  }

  const agencyUpdate = await Agency.updateOne({ _id: receiver.hostAgency }, { $inc: agencyInc });
  if (!agencyUpdate || agencyUpdate.matchedCount !== 1) return;

  if (agencyCommissionAmount > 0) {
    await Wallet.create({
      agencyId: receiver.hostAgency,
      rCoin: agencyCommissionAmount,
      type: 17,
      isIncome: true,
      roomType,
      date: kolkataDate(),
      otherUserId: receiver._id,
    });
  }
};

/**
 * @param {Object} params
 * @param {String} params.senderUserId
 * @param {String} [params.receiverUserId] empty for Fake* demo hosts
 * @param {String} [params.giftId]
 * @param {Number|String} [params.coin] used when giftId is absent (Fake* GET)
 * @param {Number|String} [params.giftCount]
 * @param {String} [params.type] live | call | callgift | chatgift
 * @param {String} [params.roomId]
 * @param {Number|String} [params.roomType]
 * @param {String} [params.liveType]
 */
const settleGift = async (params = {}) => {
  const senderUserId = params.senderUserId;
  const rawReceiverId = params.receiverUserId;
  const giftId = params.giftId;
  const giftCount = Math.max(parseInt(params.giftCount, 10) || 1, 1);
  const kind = String(params.type || "live")
    .trim()
    .toLowerCase();
  const walletType = resolveWalletType(kind);
  const roomType = resolveRoomType(params.roomType, params.liveType, kind);
  const roomId = params.roomId || params.liveStreamingId || "";

  if (!senderUserId) {
    return fail("invalid details");
  }

  const senderExists = await User.findById(senderUserId)
    .select("_id isBlock canSendGift")
    .lean();
  if (!senderExists) {
    return fail("senderUser dose not exist");
  }
  if (senderExists.isBlock) {
    return fail("Gift sending is disabled for this account");
  }
  if (senderExists.canSendGift === false) {
    return fail("Gift sending is disabled for this account");
  }
  const setting = await loadSetting();
  if (setting?.giftEnabled === false) {
    return fail("Gift sending is currently disabled");
  }

  let gift = null;
  let totalCoin = 0;

  if (giftId && mongoose.isValidObjectId(giftId)) {
    gift = await Gift.findById(giftId);
    if (!gift) {
      return fail("Gift not found");
    }
    const unit = Number(gift.coin) || 0;
    if (unit <= 0) {
      return fail("invalid details");
    }
    totalCoin = unit * giftCount;
  } else {
    totalCoin = parseInt(params.coin, 10);
    if (!Number.isFinite(totalCoin) || totalCoin <= 0) {
      return fail("invalid details");
    }
  }

  const hasReceiver = Boolean(rawReceiverId && mongoose.isValidObjectId(rawReceiverId));
  let receiver = null;
  if (hasReceiver) {
    receiver = await User.findById(rawReceiverId).select(
      "_id name uniqueId isHost rCoin currentCoin hostAgency"
    );
    if (!receiver) {
      return fail("ReceiverUser not found");
    }
  }

  const deduction = await User.updateOne(
    { _id: senderUserId, diamond: { $gte: totalCoin } },
    { $inc: { diamond: -totalCoin, spentCoin: totalCoin } }
  );

  if (!deduction || deduction.modifiedCount !== 1) {
    return fail("inSufficient diamond");
  }

  const outgoing = {
    userId: senderUserId,
    diamond: totalCoin,
    type: walletType,
    isIncome: false,
    otherUserId: receiver ? receiver._id : null,
    giftId: gift?._id || null,
    giftCount: gift ? giftCount : null,
    roomType,
    isAudio: roomType === 1,
    date: kolkataDate(),
  };

  if (!receiver) {
    // Fake-host / demo: deduct sender only. No invented receiver.
    await Wallet.create(outgoing);
    const senderUser = await User.findById(senderUserId).populate(
      "level liveJoinSvga avatarFrame"
    );
    return { status: true, message: "success", user: senderUser };
  }

  const { receiverCredit } = await resolveReceiverCredit(gift, totalCoin, setting);

  const receiverInc = { rCoin: receiverCredit };
  if (receiver.isHost) {
    receiverInc.currentCoin = receiverCredit;
  }
  await User.updateOne({ _id: receiver._id }, { $inc: receiverInc });

  await Promise.all([
    Wallet.create(outgoing),
    Wallet.create({
      userId: receiver._id,
      rCoin: receiverCredit,
      type: walletType,
      isIncome: true,
      otherUserId: senderUserId,
      giftId: gift?._id || null,
      giftCount: gift ? giftCount : null,
      roomType,
      isAudio: roomType === 1,
      date: kolkataDate(),
    }),
  ]);

  if (receiver.isHost) {
    await creditHostAgency({
      receiver,
      totalCoin,
      setting,
      roomType,
    });

    distributeGiftCommission({
      hostUserId: receiver._id,
      roomType,
      coinAmount: totalCoin,
      reference: `http:${roomId || "gift"}:${receiver._id}:${Date.now()}:${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      settingJSON: setting,
    }).catch((commissionError) => {
      console.error("http gift commission distribution error", commissionError);
    });
  }

  const senderUser = await User.findById(senderUserId).populate(
    "level liveJoinSvga avatarFrame"
  );

  recordRoomGift({
    roomId,
    roomType,
    senderUser,
    receiverUser: receiver,
    gift,
    giftCount,
    giftAmount: totalCoin,
    receiverEarning: receiverCredit,
    rCoinForCashOut: setting?.rCoinForCashOut,
  }).catch((giftHistoryError) => {
    console.error("http recordRoomGift error", giftHistoryError);
  });

  if (global.io && roomId) {
    try {
      global.io.in(String(roomId)).emit("gift", {
        senderUserId: String(senderUserId),
        receiverUserId: String(receiver._id),
        gift,
        giftCount,
        coin: totalCoin,
      });
    } catch (emitError) {
      console.error("http gift socket emit error", emitError);
    }
  }

  return { status: true, message: "success", user: senderUser };
};

module.exports = { settleGift, resolveWalletType };
