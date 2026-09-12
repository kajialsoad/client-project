const mongoose = require("mongoose");
const CoinRequest = require("./coinRequest.model");
const CoinSeller = require("../coinSeller/coinSeller.model");
const CoinSellerHistory = require("../coinSellerHistory/coinSellerhistory.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const User = require("../user/user.model");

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

    // Resolve incoming ID if it points to a CoinSeller or ManagementAccount
    let resolvedUserId = userId;
    const directUser = await User.exists({ _id: userId });
    if (!directUser) {
      const cs = await CoinSeller.findById(userId).select("user uniqueId").lean();
      if (cs && cs.user) {
        resolvedUserId = cs.user;
      } else if (cs && cs.uniqueId) {
        const u = await User.findOne({ uniqueId: cs.uniqueId }).select("_id").lean();
        if (u) resolvedUserId = u._id;
      } else {
        const ma = await ManagementAccount.findById(userId).select("user").lean();
        if (ma && ma.user) {
          resolvedUserId = ma.user;
        }
      }
    }

    // RECHARGE: optional receiver; if missing, defaults to seller's own pool.
    let receiverUserId = null;
    if (type === "RECHARGE" && req.body.receiverUserId) {
      if (!mongoose.isValidObjectId(req.body.receiverUserId)) {
        return res.status(200).json({ status: false, message: "Invalid receiverUserId" });
      }
      receiverUserId = req.body.receiverUserId;
    }

    // Resolve target seller if provided
    let targetSeller = null;
    let targetDirectSeller = null;
    let sellerUser = null;
    const sellerParam = req.body.sellerId || req.body.targetSellerId || req.query.sellerId;
    if (sellerParam) {
      if (mongoose.isValidObjectId(sellerParam)) {
        const cs = await CoinSeller.findById(sellerParam).select("_id user").lean();
        if (cs) {
          targetSeller = cs._id;
          sellerUser = cs.user;
        } else {
          const ma = await ManagementAccount.findById(sellerParam).select("_id user roleType").lean();
          if (ma) {
            targetDirectSeller = ma._id;
            sellerUser = ma.user;
          }
        }
      } else {
        const cs = await CoinSeller.findOne({ uniqueId: sellerParam }).select("_id user").lean();
        if (cs) {
          targetSeller = cs._id;
          sellerUser = cs.user;
        }
      }
    }

    const doc = await CoinRequest.create({
      user: resolvedUserId,
      roleType: req.body.roleType || "",
      type,
      amount,
      dollarAmount: Number(req.body.dollarAmount) || 0,
      bdtAmount: Number(req.body.bdtAmount) || 0,
      targetSeller,
      targetDirectSeller,
      sellerUser,
      paymentMethod: (req.body.paymentMethod || "bKash").trim(),
      trxId: (req.body.trxId || "").trim(),
      receiverUserId,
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

// Seller-facing: get orders directed to this seller
exports.sellerRequests = async (req, res) => {
  try {
    const sellerId = req.query.sellerId || req.query.coinSellerId || req.query.userId;
    const status = req.query.status ? String(req.query.status).toUpperCase() : null;

    let filter = {};
    if (sellerId) {
      if (mongoose.isValidObjectId(sellerId)) {
        const sellerObjId = new mongoose.Types.ObjectId(sellerId);
        filter.$or = [
          { targetSeller: sellerObjId },
          { targetDirectSeller: sellerObjId },
          { sellerUser: sellerObjId },
        ];
      } else {
        const cs = await CoinSeller.findOne({ uniqueId: sellerId }).select("_id user").lean();
        if (cs) {
          filter.$or = [{ targetSeller: cs._id }, { sellerUser: cs.user }];
        }
      }
    }

    if (status && ["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      filter.status = status;
    }

    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const requests = await CoinRequest.find(filter)
      .populate("user", "name uniqueId image country mobile")
      .populate("targetSeller", "uniqueId mobileNumber coin")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      status: true,
      message: "Success",
      data: requests,
    });
  } catch (error) {
    console.error("coinRequest.sellerRequests", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Seller-facing: confirm order and release coins to buyer
exports.releaseCoins = async (req, res) => {
  try {
    const requestId = req.body.requestId || req.body.id;
    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(200).json({ status: false, message: "Valid requestId is required" });
    }

    const request = await CoinRequest.findById(requestId);
    if (!request) {
      return res.status(200).json({ status: false, message: "Order request not found" });
    }

    if (request.status === "APPROVED") {
      return res.status(200).json({ status: false, message: "This order has already been completed" });
    }

    // Resolve seller pool
    let seller = null;
    if (request.targetSeller) {
      seller = await CoinSeller.findOne({ _id: request.targetSeller, isDelete: false });
    }
    if (!seller && req.body.sellerId && mongoose.isValidObjectId(req.body.sellerId)) {
      seller = await CoinSeller.findOne({ _id: req.body.sellerId, isDelete: false });
    }
    if (!seller && request.sellerUser) {
      seller = await CoinSeller.findOne({ user: request.sellerUser, isDelete: false });
    }
    if (!seller) {
      seller = await CoinSeller.findOne({ isActive: true, isDelete: false });
    }

    if (!seller) {
      return res.status(200).json({ status: false, message: "Seller account not found" });
    }

    const amount = Number(request.amount) || 0;
    if (amount <= 0) {
      return res.status(200).json({ status: false, message: "Invalid coin amount" });
    }

    if (seller.coin < amount) {
      return res.status(200).json({
        status: false,
        message: `Insufficient seller coin balance! You have ${seller.coin.toLocaleString()} coins, need ${amount.toLocaleString()}.`,
      });
    }

    // Deduct coins from seller, credit diamonds to buyer
    const buyerUserId = request.user;
    const buyer = await User.findById(buyerUserId);
    if (!buyer) {
      return res.status(200).json({ status: false, message: "Buyer user account not found" });
    }

    seller.coin -= amount;
    seller.spendCoin = (seller.spendCoin || 0) + amount;
    await seller.save();

    buyer.diamond = (buyer.diamond || 0) + amount;
    buyer.purchasedCoin = (buyer.purchasedCoin || 0) + amount;
    await buyer.save();

    const nowDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

    // Record in CoinSellerHistory
    await CoinSellerHistory.create({
      coinSeller: seller._id,
      user: buyer._id,
      coin: amount,
      isIncome: false,
      date: nowDate,
    });

    // Record in Wallet
    const Wallet = require("../wallet/wallet.model");
    await Wallet.create({
      type: 12, // offline / coin seller recharge
      userId: buyer._id,
      diamond: amount,
      date: nowDate,
    });

    request.status = "APPROVED";
    request.reviewedAt = new Date();
    request.reviewNote = `Released by seller ${seller.uniqueId || seller._id}`;
    await request.save();

    // FCM Notification to buyer
    if (buyer.fcmToken) {
      try {
        const adminPromise = await require("../../util/privateKey");
        await adminPromise.messaging().send({
          token: buyer.fcmToken,
          notification: {
            title: "Coins Received! 🎉",
            body: `You have received ${amount.toLocaleString()} diamonds from seller.`,
          },
          data: {
            type: "coin_received",
            amount: String(amount),
          },
        });
      } catch (err) {
        console.warn("FCM error on coin release:", err.message);
      }
    }

    return res.status(200).json({
      status: true,
      message: `${amount.toLocaleString()} diamonds successfully released to ${buyer.name || "buyer"}!`,
      data: {
        requestId: request._id,
        sellerBalance: seller.coin,
        buyerId: buyer._id,
        amount,
      },
    });
  } catch (error) {
    console.error("coinRequest.releaseCoins", error);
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
    // Single type=BUY|SELL|RECHARGE, or types=BUY,RECHARGE for Master Admin pages.
    if (req.query.types) {
      const list = String(req.query.types)
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter((t) => TYPES.includes(t));
      if (list.length) query.type = { $in: list };
    } else if (req.query.type) {
      query.type = String(req.query.type).toUpperCase();
    }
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

    // Safety fallback: if any record has an unpopulated user, resolve it on the fly
    for (const row of rows) {
      if (!row.user || !row.user.name) {
        const rawUserId = row.user?._id || row.user;
        if (rawUserId && mongoose.isValidObjectId(rawUserId)) {
          const directUser = await User.findById(rawUserId).select("name uniqueId image").lean();
          if (directUser) {
            row.user = directUser;
          } else {
            const cs = await CoinSeller.findById(rawUserId).populate("user", "name uniqueId image").lean();
            if (cs && cs.user) {
              row.user = cs.user;
            } else {
              const ma = await ManagementAccount.findById(rawUserId).populate("user", "name uniqueId image").lean();
              if (ma && ma.user) {
                row.user = ma.user;
              } else if (ma && ma.name) {
                row.user = { name: ma.name, uniqueId: ma.username || ma.profileId || "—" };
              }
            }
          }
        }
      }
    }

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

    // When Master Admin APPROVES a request, auto-adjust the seller's CoinSeller
    // pool. BUY/RECHARGE add coins (after external payment), SELL deducts coins
    // (cash-out). Guarded so re-approving never double-adjusts.
    if (status === "APPROVED" && !wasApproved && request.user) {
      try {
        const amount = Math.abs(Number(request.amount) || 0);
        if (amount > 0) {
          const coinSeller = await CoinSeller.findOne({
            user: request.user,
            isDelete: false,
          });
          const nowDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
          if (!coinSeller) {
            console.warn(
              "coinRequest.updateStatus: no CoinSeller pool for user",
              String(request.user)
            );
          } else if (request.type === "SELL") {
            // Deduct from pool only if the seller has enough coins.
            const upd = await CoinSeller.updateOne(
              { _id: coinSeller._id, coin: { $gte: amount } },
              { $inc: { coin: -amount } }
            );
            if (upd.modifiedCount > 0) {
              await CoinSellerHistory.create({
                coinSeller: coinSeller._id,
                coin: amount,
                isIncome: false,
                date: nowDate,
              });
            } else {
              request.reviewNote =
                (request.reviewNote ? request.reviewNote + " | " : "") +
                "Auto-deduct skipped: insufficient seller balance";
              await request.save();
            }
          } else if (request.type === "RECHARGE" && request.receiverUserId) {
            // RECHARGE with receiver: deduct from seller pool, credit receiver's rCoin.
            const User = require("../user/user.model");
            const upd = await CoinSeller.updateOne(
              { _id: coinSeller._id, coin: { $gte: amount } },
              { $inc: { coin: -amount } }
            );
            if (upd.modifiedCount > 0) {
              await Promise.all([
                User.updateOne({ _id: request.receiverUserId }, { $inc: { rCoin: amount } }),
                CoinSellerHistory.create({
                  coinSeller: coinSeller._id,
                  coin: amount,
                  isIncome: false,
                  date: nowDate,
                }),
              ]);
            } else {
              request.reviewNote =
                (request.reviewNote ? request.reviewNote + " | " : "") +
                "RECHARGE blocked: insufficient seller balance";
              await request.save();
            }
          } else {
            // BUY or RECHARGE without receiver -> credit the seller's pool.
            await Promise.all([
              CoinSeller.updateOne({ _id: coinSeller._id }, { $inc: { coin: amount } }),
              CoinSellerHistory.create({
                coinSeller: coinSeller._id,
                coin: amount,
                isIncome: true,
                date: nowDate,
              }),
            ]);
          }
        }
      } catch (creditError) {
        console.error("coinRequest auto-balance error", creditError);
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
