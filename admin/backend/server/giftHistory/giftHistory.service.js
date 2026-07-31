const mongoose = require("mongoose");

const GiftHistory = require("./giftHistory.model");
const { resolveChain } = require("../commission/commission.service");

const toId = (value) => {
  if (!value) return null;
  if (value._id) return value._id;
  return mongoose.isValidObjectId(value) ? value : null;
};

/**
 * Records a single room gift transaction for the Broadcast Data system.
 *
 * Fire-and-forget from the socket handler: it must never block or throw into
 * the gift flow. The full earning chain above the receiving host is resolved
 * once here and denormalised onto the record so later reads are cheap.
 *
 * @param {Object} params
 * @param {String} params.roomId            liveStreamingId of the room
 * @param {Number} params.roomType          0 = Live (video), 1 = Voice (audio)
 * @param {Object} params.senderUser        mongoose/lean user of the sender
 * @param {Object} params.receiverUser      mongoose/lean user of the receiver
 * @param {Object} params.gift              the Gift document
 * @param {Number} params.giftCount         number of gifts sent
 * @param {Number} params.giftAmount        total coins spent (coin * count)
 * @param {Number} params.receiverEarning   rCoin credited to the receiver
 * @param {Number} params.rCoinForCashOut   coin→USD divisor
 */
const recordRoomGift = async ({
  roomId,
  roomType = 0,
  senderUser,
  receiverUser,
  gift,
  giftCount = 1,
  giftAmount = 0,
  receiverEarning = 0,
  rCoinForCashOut = 0,
}) => {
  try {
    if (!receiverUser) return null;

    const normalizedRoomType = Number(roomType) === 1 ? 1 : 0;
    const receiverId = toId(receiverUser);

    // Resolve the earning chain (agency → bd → sub admin → country manager)
    // for the host that received the gift. Only hosts sit under a chain; plain
    // user-to-user gifts simply leave those fields null.
    let chain = { agency: null, bd: null, subAdmin: null, countryManager: null };
    if (receiverUser.isHost && receiverId) {
      try {
        chain = await resolveChain(receiverId, normalizedRoomType);
      } catch (chainError) {
        console.error("recordRoomGift resolveChain error", chainError);
      }
    }

    const rate = Number(rCoinForCashOut) || 0;
    const dollarEarning = rate > 0 ? Number((Number(receiverEarning || 0) / rate).toFixed(4)) : 0;

    const record = await GiftHistory.create({
      roomId: roomId ? String(roomId) : "",
      roomType: normalizedRoomType,

      senderUserId: toId(senderUser),
      senderName: senderUser?.name || "",
      senderUniqueId: senderUser?.uniqueId != null ? String(senderUser.uniqueId) : "",

      receiverUserId: receiverId,
      receiverName: receiverUser?.name || "",
      receiverUniqueId: receiverUser?.uniqueId != null ? String(receiverUser.uniqueId) : "",

      giftId: toId(gift),
      giftName: gift?.name || "",
      giftImage: gift?.image || gift?.svgaImage || "",
      giftCoin: Number(gift?.coin) || 0,
      giftCount: Number(giftCount) || 1,
      giftAmount: Number(giftAmount) || 0,

      receiverEarning: Number(receiverEarning) || 0,
      dollarEarning,
      rCoinForCashOut: rate,

      agencyId: chain.agency?._id || null,
      bdId: chain.bd?._id || null,
      subAdminId: chain.subAdmin?._id || null,
      countryManagerId: chain.countryManager?._id || null,

      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    return record;
  } catch (error) {
    console.error("recordRoomGift error", error);
    return null;
  }
};

module.exports = { recordRoomGift };
