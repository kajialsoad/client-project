const mongoose = require("mongoose");

const GiftHistory = require("./giftHistory.model");
const BroadcastAccess = require("./broadcastAccess.model");

/**
 * Normalises the incoming role string to the keys used by the access switch.
 */
const normalizeRole = (role) => {
  const key = String(role || "").toLowerCase();
  switch (key) {
    case "agency":
      return "agency";
    case "bd":
      return "bd";
    case "sub_admin":
    case "subadmin":
      return "sub_admin";
    case "country_manager":
    case "countrymanager":
    case "superadmin":
    case "manager":
      return "country_manager";
    case "host":
      return "host";
    default:
      return "user";
  }
};

/**
 * Reads the Broadcast Data switch for an account. Missing document => enabled.
 */
const isBroadcastEnabled = async (role, accountId) => {
  if (!mongoose.isValidObjectId(accountId)) return true;
  const doc = await BroadcastAccess.findOne({
    role: normalizeRole(role),
    accountId: new mongoose.Types.ObjectId(accountId),
  })
    .select("enabled")
    .lean();
  return doc ? doc.enabled !== false : true;
};

/**
 * Resolves a date window from a named preset or an explicit custom range.
 * Returns { start, end } as Date objects, or null when no filter applies.
 */
const resolveDateRange = (range, fromDate, toDate) => {
  const now = new Date();
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  switch (String(range || "").toLowerCase()) {
    case "today":
      return { start: startOfDay(now), end: endOfDay(now) };
    case "yesterday": {
      const y = new Date(now);
      y.setDate(now.getDate() - 1);
      return { start: startOfDay(y), end: endOfDay(y) };
    }
    case "last7":
    case "last7days": {
      const s = new Date(now);
      s.setDate(now.getDate() - 6);
      return { start: startOfDay(s), end: endOfDay(now) };
    }
    case "last30":
    case "last30days": {
      const s = new Date(now);
      s.setDate(now.getDate() - 29);
      return { start: startOfDay(s), end: endOfDay(now) };
    }
    case "thismonth": {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start: startOfDay(s), end: endOfDay(now) };
    }
    case "prevmonth":
    case "previousmonth": {
      const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const e = new Date(now.getFullYear(), now.getMonth(), 0);
      return { start: startOfDay(s), end: endOfDay(e) };
    }
    case "custom": {
      if (!fromDate && !toDate) return null;
      const s = fromDate ? new Date(fromDate) : new Date(0);
      const e = toDate ? new Date(toDate) : now;
      if (isNaN(s.getTime()) || isNaN(e.getTime())) return null;
      return { start: startOfDay(s), end: endOfDay(e) };
    }
    default:
      return null; // "all" or unknown => no time filter
  }
};

/**
 * Builds the scope match for a requesting account based on its role. Each role
 * only sees the slice of the tree it governs (denormalised on every record).
 */
const buildScopeMatch = (role, accountId) => {
  if (!mongoose.isValidObjectId(accountId)) return null;
  const id = new mongoose.Types.ObjectId(accountId);
  const key = String(role || "").toLowerCase();

  switch (key) {
    case "agency":
      return { agencyId: id };
    case "bd":
      return { bdId: id };
    case "sub_admin":
    case "subadmin":
      return { subAdminId: id };
    case "country_manager":
    case "countrymanager":
    case "superadmin":
    case "manager":
      return { countryManagerId: id };
    case "host":
    case "user":
    default:
      // A host/user sees the gifts they received (their earnings).
      return { receiverUserId: id };
  }
};

const sumStage = [
  {
    $group: {
      _id: null,
      totalGiftValue: { $sum: "$giftAmount" },
      totalDollarEarned: { $sum: "$dollarEarning" },
      totalReceiverEarning: { $sum: "$receiverEarning" },
      voiceRoomEarning: {
        $sum: { $cond: [{ $eq: ["$roomType", 1] }, "$receiverEarning", 0] },
      },
      liveRoomEarning: {
        $sum: { $cond: [{ $eq: ["$roomType", 0] }, "$receiverEarning", 0] },
      },
      count: { $sum: 1 },
    },
  },
];

/**
 * GET /giftHistory/broadcastData
 *
 * Query: role, accountId, roomType (optional 0/1), range, fromDate, toDate,
 *        page, limit
 */
exports.broadcastData = async (req, res) => {
  try {
    const {
      role,
      accountId,
      roomType,
      range,
      fromDate,
      toDate,
    } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 30, 1), 200);

    const scope = buildScopeMatch(role, accountId);
    if (!scope) {
      return res
        .status(200)
        .json({ status: false, message: "Valid role and accountId are required." });
    }

    // Honour the per-account "Broadcast Data Enable" switch.
    const enabled = await isBroadcastEnabled(role, accountId);
    if (!enabled) {
      return res.status(200).json({
        status: true,
        message: "Broadcast Data is disabled for this account.",
        enabled: false,
        summary: null,
        data: [],
        total: 0,
        page,
        limit,
      });
    }

    // Common narrowing shared by every match (room-type + date window).
    const filters = {};
    if (roomType === "0" || roomType === "1") {
      filters.roomType = Number(roomType);
    }
    const window = resolveDateRange(range, fromDate, toDate);
    if (window) {
      filters.createdAt = { $gte: window.start, $lte: window.end };
    }

    const key = String(role || "").toLowerCase();
    const isHostScope = key === "host" || key === "user" || key === "";

    // Received / sent matches used for the summary aggregations.
    const receivedMatch = { ...scope, ...filters };
    const sentMatch =
      isHostScope && mongoose.isValidObjectId(accountId)
        ? { senderUserId: new mongoose.Types.ObjectId(accountId), ...filters }
        : null;

    // Transaction list. For an individual host/user we show BOTH the gifts they
    // sent and the gifts they received (a plain user mostly sends), so the list
    // reflects all of that account's activity. Management roles keep their
    // hierarchy scope (received-by-the-tree) only.
    const listMatch =
      isHostScope && mongoose.isValidObjectId(accountId)
        ? {
            $or: [
              { receiverUserId: new mongoose.Types.ObjectId(accountId) },
              { senderUserId: new mongoose.Types.ObjectId(accountId) },
            ],
            ...filters,
          }
        : receivedMatch;

    const [rows, total, receivedAgg, sentAgg] = await Promise.all([
      GiftHistory.find(listMatch)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      GiftHistory.countDocuments(listMatch),
      GiftHistory.aggregate([{ $match: receivedMatch }, ...sumStage]),
      sentMatch
        ? GiftHistory.aggregate([{ $match: sentMatch }, ...sumStage])
        : Promise.resolve([]),
    ]);

    const received = receivedAgg[0] || {};
    const sent = sentAgg[0] || {};

    const summary = {
      totalGiftReceived: received.count || 0,
      totalGiftSent: sent.count || 0,
      totalGiftValue: received.totalGiftValue || 0,
      totalGiftSentValue: sent.totalGiftValue || 0,
      totalDollarEarned: Number((received.totalDollarEarned || 0).toFixed(2)),
      totalVoiceRoomEarning: received.voiceRoomEarning || 0,
      totalLiveRoomEarning: received.liveRoomEarning || 0,
      totalReceiverEarning: received.totalReceiverEarning || 0,
    };

    const data = rows.map((r) => ({
      _id: r._id,
      roomId: r.roomId || "",
      roomType: r.roomType, // 0 = Live, 1 = Voice
      roomTypeLabel: r.roomType === 1 ? "Voice Room" : "Live Room",
      senderName: r.senderName || "",
      senderUserId: r.senderUniqueId || (r.senderUserId ? String(r.senderUserId) : ""),
      receiverName: r.receiverName || "",
      receiverUserId: r.receiverUniqueId || (r.receiverUserId ? String(r.receiverUserId) : ""),
      giftName: r.giftName || "",
      giftImage: r.giftImage || "",
      giftCoin: r.giftCoin || 0,
      giftCount: r.giftCount || 0,
      giftAmount: r.giftAmount || 0,
      dollarEarning: Number((r.dollarEarning || 0).toFixed(4)),
      receiverEarning: r.receiverEarning || 0,
      date: r.date || (r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US") : ""),
      time: r.createdAt
        ? new Date(r.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
        : "",
      createdAt: r.createdAt,
    }));

    return res.status(200).json({
      status: true,
      message: "Success",
      enabled: true,
      summary,
      data,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error("giftHistory.broadcastData", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

/**
 * GET /giftHistory/broadcastAccess?role=&accountId=
 *
 * Reads the "Broadcast Data Enable" switch for one account.
 */
exports.getBroadcastAccess = async (req, res) => {
  try {
    const { role, accountId } = req.query;
    if (!mongoose.isValidObjectId(accountId)) {
      return res
        .status(200)
        .json({ status: false, message: "Valid accountId is required." });
    }

    const enabled = await isBroadcastEnabled(role, accountId);
    return res.status(200).json({
      status: true,
      message: "Success",
      role: normalizeRole(role),
      accountId: String(accountId),
      enabled,
    });
  } catch (error) {
    console.error("giftHistory.getBroadcastAccess", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

/**
 * POST /giftHistory/broadcastAccess
 * Body: { role, accountId, enabled }
 *
 * Turns Broadcast Data on/off for one account.
 */
exports.setBroadcastAccess = async (req, res) => {
  try {
    const { role, accountId, enabled } = req.body || {};
    if (!mongoose.isValidObjectId(accountId)) {
      return res
        .status(200)
        .json({ status: false, message: "Valid accountId is required." });
    }

    const nextEnabled = enabled === true || enabled === "true" || enabled === 1;
    const roleKey = normalizeRole(role);

    const doc = await BroadcastAccess.findOneAndUpdate(
      { role: roleKey, accountId: new mongoose.Types.ObjectId(accountId) },
      {
        $set: {
          enabled: nextEnabled,
          updatedBy: String(req.body.updatedBy || "admin"),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.status(200).json({
      status: true,
      message: nextEnabled
        ? "Broadcast Data enabled."
        : "Broadcast Data disabled.",
      role: roleKey,
      accountId: String(accountId),
      enabled: doc?.enabled !== false,
    });
  } catch (error) {
    console.error("giftHistory.setBroadcastAccess", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

/**
 * GET /giftHistory/allBroadcastData
 *
 * Admin-wide, real-time Broadcast Data feed across ALL users (no role scope).
 * Supports room-type narrowing, date presets / custom range, free-text search
 * on sender / receiver name or user id, and pagination. Returns the same row
 * shape as broadcastData plus a summary block.
 *
 * Query: roomType (optional 0/1), range, fromDate, toDate, search, page, limit
 */
exports.allBroadcastData = async (req, res) => {
  try {
    const { roomType, range, fromDate, toDate, search } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 30, 1), 200);

    const match = {};

    // Optional room-type narrowing (0 = Live, 1 = Voice).
    if (roomType === "0" || roomType === "1") {
      match.roomType = Number(roomType);
    }

    // Date window (preset or custom).
    const window = resolveDateRange(range, fromDate, toDate);
    if (window) {
      match.createdAt = { $gte: window.start, $lte: window.end };
    }

    // Free-text search across sender / receiver name and unique id.
    const term = String(search || "").trim();
    if (term) {
      const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(safe, "i");
      match.$or = [
        { senderName: rx },
        { receiverName: rx },
        { senderUniqueId: rx },
        { receiverUniqueId: rx },
        { roomId: rx },
        { giftName: rx },
      ];
    }

    const [rows, total, agg] = await Promise.all([
      GiftHistory.find(match)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      GiftHistory.countDocuments(match),
      GiftHistory.aggregate([{ $match: match }, ...sumStage]),
    ]);

    const totals = agg[0] || {};

    const summary = {
      totalGiftReceived: totals.count || 0,
      totalTransactions: totals.count || 0,
      totalGiftValue: totals.totalGiftValue || 0,
      totalDollarEarned: Number((totals.totalDollarEarned || 0).toFixed(2)),
      totalVoiceRoomEarning: totals.voiceRoomEarning || 0,
      totalLiveRoomEarning: totals.liveRoomEarning || 0,
      totalReceiverEarning: totals.totalReceiverEarning || 0,
    };

    const data = rows.map((r) => ({
      _id: r._id,
      roomId: r.roomId || "",
      roomType: r.roomType, // 0 = Live, 1 = Voice
      roomTypeLabel: r.roomType === 1 ? "Voice Room" : "Live Room",
      senderName: r.senderName || "",
      senderUserId: r.senderUniqueId || (r.senderUserId ? String(r.senderUserId) : ""),
      receiverName: r.receiverName || "",
      receiverUserId: r.receiverUniqueId || (r.receiverUserId ? String(r.receiverUserId) : ""),
      giftName: r.giftName || "",
      giftImage: r.giftImage || "",
      giftCoin: r.giftCoin || 0,
      giftCount: r.giftCount || 0,
      giftAmount: r.giftAmount || 0,
      dollarEarning: Number((r.dollarEarning || 0).toFixed(4)),
      receiverEarning: r.receiverEarning || 0,
      date: r.date || (r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US") : ""),
      time: r.createdAt
        ? new Date(r.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
        : "",
      createdAt: r.createdAt,
    }));

    return res.status(200).json({
      status: true,
      message: "Success",
      summary,
      data,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error("giftHistory.allBroadcastData", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
