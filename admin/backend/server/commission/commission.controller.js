const mongoose = require("mongoose");

const CommissionLedger = require("./commissionLedger.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const { findUserByUniqueId } = require("../../util/findUserByUniqueId");

const ok = (res, payload) => res.status(200).json({ status: true, ...payload });
const fail = (res, message, code = 200) =>
  res.status(code).json({ status: false, message });

/** Earnings ledger of one management account (BD / Sub Admin / CM income page). */
exports.myEarnings = async (req, res) => {
  try {
    const accountId = req.query.accountId;
    if (!mongoose.isValidObjectId(accountId)) {
      return fail(res, "A valid account is required");
    }

    const account = await ManagementAccount.findById(accountId)
      .select("name profileId roleType walletCoin coinLimit dollar roomType")
      .lean();
    if (!account) return fail(res, "Account not found");

    const filter = { account: accountId };
    if (req.query.source) filter.source = req.query.source;

    const [rows, totals] = await Promise.all([
      CommissionLedger.find(filter)
        .populate("hostUser", "name uniqueId")
        .sort({ createdAt: -1 })
        .limit(Number(req.query.limit) || 100)
        .lean(),
      CommissionLedger.aggregate([
        { $match: { account: new mongoose.Types.ObjectId(accountId) } },
        { $group: { _id: "$source", coin: { $sum: "$coin" } } },
      ]),
    ]);

    const earned = { GIFT: 0, SETTLEMENT: 0 };
    for (const row of totals) earned[row._id] = row.coin;

    return ok(res, {
      data: {
        account,
        totals: {
          giftCommission: earned.GIFT,
          salaryShare: earned.SETTLEMENT,
          total: earned.GIFT + earned.SETTLEMENT,
          walletCoin: account.walletCoin || 0,
        },
        rows,
      },
    });
  } catch (error) {
    console.error("commission.myEarnings", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/**
 * A BD / Sub Admin / Country Manager sends coins from its own wallet to an app
 * user. The sender's walletCoin is the spendable balance and coinLimit caps a
 * single transfer when the admin has set one.
 */
exports.transferCoinToUser = async (req, res) => {
  try {
    const accountId = req.body.accountId;
    const uniqueId = String(req.body.uniqueId || "").trim();
    const amount = Math.floor(Number(req.body.amount) || 0);

    if (!mongoose.isValidObjectId(accountId)) {
      return fail(res, "A valid account is required");
    }
    if (!uniqueId) return fail(res, "Please enter the user ID");
    if (amount <= 0) return fail(res, "Enter a valid amount");

    const account = await ManagementAccount.findById(accountId).select(
      "roleType walletCoin coinLimit isActive name profileId"
    );
    if (!account || account.isActive === false) {
      return fail(res, "Your account was not found or is inactive");
    }
    if (!["bd", "sub_admin", "country_manager", "direct_seller"].includes(account.roleType)) {
      return fail(res, "This role cannot transfer coins");
    }
    if (account.coinLimit > 0 && amount > account.coinLimit) {
      return fail(res, `A single transfer cannot exceed your limit of ${account.coinLimit}`);
    }
    if ((account.walletCoin || 0) < amount) {
      return fail(res, "Insufficient wallet balance for this transfer");
    }

    const receiver = await findUserByUniqueId(
      uniqueId,
      "name uniqueId diamond isBlock"
    );
    if (!receiver) return fail(res, `No app user found with the ID ${uniqueId}.`);
    if (receiver.isBlock) return fail(res, "This user is blocked by admin");

    // Deduct first with a guard so two concurrent transfers cannot overdraw.
    const deducted = await ManagementAccount.updateOne(
      { _id: account._id, walletCoin: { $gte: amount } },
      { $inc: { walletCoin: -amount } }
    );
    if (!deducted.modifiedCount) {
      return fail(res, "Insufficient wallet balance for this transfer");
    }

    try {
      await User.updateOne({ _id: receiver._id }, { $inc: { diamond: amount } });
      await Wallet.create({
        userId: receiver._id,
        diamond: amount,
        type: 8, // admin/hierarchy credit
        isIncome: true,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      });
    } catch (creditError) {
      // Give the coins back so the sender is never silently debited.
      await ManagementAccount.updateOne(
        { _id: account._id },
        { $inc: { walletCoin: amount } }
      );
      throw creditError;
    }

    // Real-time balance refresh for the receiver's app screen.
    try {
      if (global.io) {
        global.io.in("globalRoom:" + receiver._id.toString()).emit("coinBalanceUpdate", {
          userId: receiver._id.toString(),
          diamond: (receiver.diamond || 0) + amount,
          added: amount,
          from: account.profileId || account.name || "",
        });
      }
    } catch (emitError) {
      console.error("transferCoinToUser emit error", emitError);
    }

    const fresh = await ManagementAccount.findById(account._id)
      .select("walletCoin coinLimit")
      .lean();

    return ok(res, {
      message: `${amount} coins sent to ${receiver.name || uniqueId}.`,
      data: {
        walletCoin: fresh?.walletCoin || 0,
        receiver: { name: receiver.name, uniqueId: receiver.uniqueId },
      },
    });
  } catch (error) {
    console.error("commission.transferCoinToUser", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Admin oversight: every commission credit across the platform. */
exports.adminList = async (req, res) => {
  try {
    const filter = {};
    if (req.query.source) filter.source = req.query.source;
    if (req.query.role) filter.role = req.query.role;

    const rows = await CommissionLedger.find(filter)
      .populate("account", "name profileId roleType")
      .populate("hostUser", "name uniqueId")
      .populate("agency", "name agencyCode")
      .sort({ createdAt: -1 })
      .limit(Number(req.query.limit) || 200)
      .lean();

    return ok(res, { data: rows });
  } catch (error) {
    console.error("commission.adminList", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};
