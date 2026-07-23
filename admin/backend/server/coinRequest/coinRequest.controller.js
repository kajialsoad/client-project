const mongoose = require("mongoose");
const CoinRequest = require("./coinRequest.model");
const CoinSeller = require("../coinSeller/coinSeller.model");
const CoinSellerHistory = require("../coinSellerHistory/coinSellerhistory.model");

const TYPES = ["BUY", "SELL", "RECHARGE"];

// App-facing: raise a coin request (Buy / Sell / Recharge).
exports.create = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }
    const type = String(req.body.type || "").toUpperCase();
    if (!TYPES.includes(type)) {
      return res.status(200).json({ status: false, message: "type must be BUY, SELL or RECHARGE" });
    }
    const amount = Number(req.body.amount) || 0;
    if (amount <= 0) {
      return res.status(200).json({ status: false, message: "amount must be greater than 0" });
    }

    const doc = await CoinRequest.create({
      user: userId,
      roleType: req.body.roleType || "",
      type,
      amount,
      dollarAmount: Number(req.body.dollarAmount) || 0,
      note: (req.body.note || "").trim(),
      status: "PENDING",
    });

    return res.status(200).json({
      status: true,
      message: "Request submitted successfully",
      data: doc,
    });
  } catch (error) {
    console.error("coinRequest.create", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// App-facing: a user's own request history (optionally filtered by type).
exports.myRequests = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }
    const query = { user: userId };
    if (req.query.type) query.type = String(req.query.type).toUpperCase();
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const data = await CoinRequest.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.status(200).json({ status: true, data });
  } catch (error) {
    console.error("coinRequest.myRequests", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Admin: list all requests (paginated, filter by type/status/search).
exports.index = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.start) || Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const query = {};
    if (req.query.type) query.type = String(req.query.type).toUpperCase();
    if (req.query.status) query.status = String(req.query.status).toUpperCase();

    const [rows, total] = await Promise.all([
      CoinRequest.find(query)
        .populate("user", "name uniqueId image")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      CoinRequest.countDocuments(query),
    ]);
    return res.status(200).json({ status: true, data: rows, total });
  } catch (error) {
    console.error("coinRequest.index", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Admin: approve or reject a request (record only, no balance mutation here).
exports.updateStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(200).json({ status: false, message: "Invalid id" });
    }
    const status = String(req.body.status || "").toUpperCase();
    if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(200).json({ status: false, message: "Invalid status" });
    }
    const request = await CoinRequest.findById(req.params.id);
    if (!request) {
      return res.status(200).json({ status: false, message: "Request not found" });
    }

    const wasApproved = request.status === "APPROVED";
    request.status = status;
    request.reviewNote = req.body.reviewNote ?? request.reviewNote;
    request.reviewedAt = new Date();
    await request.save();

    // Client flow: when Master Admin APPROVES a BUY request (after receiving
    // external payment), auto-credit the coins to the seller's CoinSeller pool.
    // Guarded so approving an already-approved request never double-credits.
    if (request.type === "BUY" && status === "APPROVED" && !wasApproved) {
      try {
        const amount = Math.abs(Number(request.amount) || 0);
        if (amount > 0 && request.user) {
          const coinSeller = await CoinSeller.findOne({
            user: request.user,
            isDelete: false,
          });
          if (coinSeller) {
            await Promise.all([
              CoinSeller.updateOne(
                { _id: coinSeller._id },
                { $inc: { coin: amount } }
              ),
              CoinSellerHistory.create({
                coinSeller: coinSeller._id,
                coin: amount,
                isIncome: true,
                date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
              }),
            ]);
          } else {
            console.warn(
              "coinRequest.updateStatus: no CoinSeller pool for user",
              String(request.user)
            );
          }
        }
      } catch (creditError) {
        console.error("coinRequest BUY auto-credit error", creditError);
      }
    }

    return res.status(200).json({
      status: true,
      message: `Request marked as ${status}`,
      data: request,
    });
  } catch (error) {
    console.error("coinRequest.updateStatus", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
