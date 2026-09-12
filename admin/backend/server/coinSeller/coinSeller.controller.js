const CoinSeller = require("./coinSeller.model");

//import model
const User = require("../user/user.model");
const CoinSellerHistory = require("../coinSellerHistory/coinSellerhistory.model");
const Wallet = require("../wallet/wallet.model");
const Block = require("../block/block.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const { findUserByUniqueId } = require("../../util/findUserByUniqueId");

//private key
const admin = require("../../util/privateKey");

//mongoose
const mongoose = require("mongoose");

//create coinSeller of the particular user
exports.create = async (req, res) => {
  try {
    if (!req.query.uniqueId || !req.query.coin || parseInt(req.query.coin) < 0) {
      return res.status(200).json({
        status: false,
        message: "Oops ! Invalid details.",
      });
    }

    let [user, coinSeller] = await Promise.all([
      findUserByUniqueId(req.query.uniqueId),
      CoinSeller.findOne({
        $or: [
          { uniqueId: Number(req.query.uniqueId) },
          { uniqueId: String(req.query.uniqueId || "").trim() },
        ],
      }),
    ]);

    if (!user) {
      return res.status(200).json({ status: false, message: "User does not found." });
    }

    if (coinSeller) {
      return res.status(200).json({
        status: false,
        message: "coinSeller is already exists with that uniqueId.",
      });
    }

    coinSeller = await CoinSeller.create({
      user: user._id,
      uniqueId: user.uniqueId,
      coin: parseInt(req.query.coin),
      mobileNumber: req.query.mobileNumber,
      countryCode: req.query.countryCode,
    });

    const [data] = await Promise.all([
      CoinSeller.findById(coinSeller._id).populate("user", "name image uniqueId"),

      CoinSellerHistory.create({
        coinSeller: coinSeller?._id,
        isIncome: true,
        coin: parseInt(req.query.coin),
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),

      User.updateOne({ _id: user._id }, { $set: { isCoinSeller: true, coinSellerLoginString: require("../../config").COINSELLER_PATH + "?id=" + coinSeller._id } }),
    ]);

    return res.status(200).json({
      status: true,
      message: "Success",
      data: data,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/**
 * User App / phone-panel: Direct Seller (or Sub Admin / CM) adds a Coin Seller
 * by app User ID. App-key protected — no admin JWT required.
 */
exports.panelCreate = async (req, res) => {
  try {
    const accountId = req.body.accountId || req.query.accountId;
    const uniqueId = String(req.body.uniqueId || req.query.uniqueId || "").trim();
    const mobileNumber = String(req.body.mobileNumber || req.query.mobileNumber || "").trim();

    if (!mongoose.isValidObjectId(accountId)) {
      return res.status(200).json({ status: false, message: "A valid parent account is required" });
    }
    if (!uniqueId) {
      return res.status(200).json({ status: false, message: "Please enter the user ID" });
    }

    let parent = await ManagementAccount.findById(accountId).select("roleType isActive");
    if (!parent && mongoose.isValidObjectId(accountId)) {
      parent = await ManagementAccount.findOne({ user: accountId }).select("roleType isActive");
    }

    // Coin Seller portal: nest new sellers under the same Direct Seller parent.
    let parentDirectSeller = null;
    if (!parent) {
      const callerSeller = await CoinSeller.findById(accountId).select(
        "parentDirectSeller isActive isDelete"
      );
      if (callerSeller && callerSeller.isDelete !== true && callerSeller.isActive !== false) {
        parentDirectSeller = callerSeller.parentDirectSeller || null;
        parent = { roleType: "coinseller", isActive: true, _id: callerSeller._id };
      }
    }

    if (!parent || parent.isActive === false) {
      return res.status(200).json({ status: false, message: "Your account was not found or is inactive" });
    }
    if (
      !["direct_seller", "sub_admin", "country_manager", "coinseller"].includes(
        parent.roleType
      )
    ) {
      return res.status(200).json({
        status: false,
        message: "Only Direct Seller, Sub Admin, Country Manager or Coin Seller can add a Coin Seller.",
      });
    }

    const user = await findUserByUniqueId(
      uniqueId,
      "name uniqueId image isBlock isCoinSeller"
    );
    if (!user) {
      return res.status(200).json({ status: false, message: `No app user found with the ID ${uniqueId}.` });
    }
    if (user.isBlock) {
      return res.status(200).json({ status: false, message: "This user is blocked by admin" });
    }

    const existing = await CoinSeller.findOne({
      $or: [{ uniqueId: user.uniqueId }, { user: user._id }],
      isDelete: false,
    });
    if (existing) {
      return res.status(200).json({
        status: false,
        message: "This user is already a Coin Seller.",
      });
    }

    if (parent.roleType === "direct_seller") {
      parentDirectSeller = parent._id;
    }

    const coinSeller = await CoinSeller.create({
      user: user._id,
      uniqueId: user.uniqueId,
      coin: 0,
      mobileNumber,
      parentDirectSeller,
    });

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          isCoinSeller: true,
          coinSellerLoginString:
            require("../../config").COINSELLER_PATH + "?id=" + coinSeller._id,
        },
      }
    );

    const data = await CoinSeller.findById(coinSeller._id).populate(
      "user",
      "name image uniqueId"
    );

    return res.status(200).json({
      status: true,
      message: `${user.name || uniqueId} is now a Coin Seller.`,
      data,
    });
  } catch (error) {
    console.log("coinSeller.panelCreate", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//coin given by admin to the particular coinSeller
exports.coinByadmin = async (req, res) => {
  try {
    if (!req.query.coinSellerId || !req.query.coin) {
      return res.status(200).json({ status: false, message: "oops ! Invalid details." });
    }

    const coinSellerId = new mongoose.Types.ObjectId(req.query.coinSellerId);
    const coin = Math.abs(req.query.coin);

    if (isNaN(coin) || coin <= 0) {
      return res.status(200).json({ status: false, message: "Coin value must be greater than 0." });
    }

    const [coinSeller, updatedCoinSeller] = await Promise.all([
      CoinSeller.findById(coinSellerId).populate("user", "name image uniqueId"),
      CoinSeller.findOneAndUpdate({ _id: coinSellerId }, { $inc: { coin: coin } }, { new: true }).populate("user", "name image uniqueId"),
      CoinSellerHistory.create({
        coinSeller: coinSellerId,
        coin: coin,
        isIncome: coin < 0 ? false : true,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),
    ]);

    if (!coinSeller) {
      return res.status(200).json({
        status: false,
        message: "CoinSeller does not found.",
      });
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      data: updatedCoinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//coin less by admin to the particular coinSeller
exports.coinLessByAdmin = async (req, res) => {
  try {
    if (!req.query.coinSellerId || !req.query.coin) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details." });
    }

    const coinSellerId = new mongoose.Types.ObjectId(req.query.coinSellerId);
    const coin = Math.abs(req.query.coin);
    if (isNaN(coin) || coin <= 0) {
      return res.status(200).json({ status: false, message: "Coin value must be greater than 0." });
    }

    const coinSeller = await CoinSeller.findById(coinSellerId).populate("user", "name image uniqueId");

    if (!coinSeller) {
      return res.status(200).json({
        status: false,
        message: "CoinSeller not found.",
      });
    }

    if (coinSeller.coin < coin) {
      return res.status(200).json({
        status: false,
        message: `Insufficient balance. Current balance: ${coinSeller.coin}`,
      });
    }

    const [updatedCoinSeller] = await Promise.all([
      CoinSeller.findOneAndUpdate({ _id: coinSellerId, coin: { $gte: coin } }, { $inc: { coin: -coin } }, { new: true }).populate("user", "name image uniqueId"),
      CoinSellerHistory.create({
        coinSeller: coinSellerId,
        coin: coin,
        isIncome: false,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),
    ]);

    return res.status(200).json({
      status: true,
      message: "Coins deducted successfully.",
      data: updatedCoinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//coin seller active or not
exports.activeOrNot = async (req, res) => {
  try {
    if (!req.query.coinSellerId) {
      return res.status(200).json({
        status: false,
        message: "coinSellerId must be provided.",
      });
    }

    const coinSellerId = new mongoose.Types.ObjectId(req.query.coinSellerId);

    const coinSeller = await CoinSeller.findById(coinSellerId);
    if (!coinSeller) {
      return res.status(200).json({
        status: false,
        message: "CoinSeller not found.",
      });
    }

    const updatedCoinSeller = await CoinSeller.findOneAndUpdate({ _id: coinSellerId }, { isActive: !coinSeller.isActive }, { new: true }).populate("user", "name image uniqueId");

    await User.findOneAndUpdate({ _id: coinSeller.user }, { isCoinSeller: !coinSeller.isActive });

    return res.status(200).json({
      status: true,
      message: "Success",
      coinSeller: updatedCoinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//mobilenumber update
exports.editMobileNumber = async (req, res) => {
  try {
    if (!req.query.coinSellerId) {
      return res.status(200).json({
        status: false,
        message: "coinSellerId must be provided.",
      });
    }

    const coinSellerId = new mongoose.Types.ObjectId(req.query.coinSellerId);

    const coinSeller = await CoinSeller.findById(coinSellerId).populate("user", "name image uniqueId");
    if (!coinSeller) {
      return res.status(200).json({
        status: false,
        message: "CoinSeller not found.",
      });
    }

    coinSeller.mobileNumber = req.query.mobileNumber ? req.query.mobileNumber : coinSeller.mobileNumber;
    coinSeller.countryCode = req.query.countryCode ? req.query.countryCode : coinSeller.countryCode;
    await coinSeller.save();

    return res.status(200).json({
      status: true,
      message: "Success",
      coinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//get all coinSeller
exports.getAll = async (req, res) => {
  try {
    const start = req.query.start ? parseInt(req.query.start) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    var pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            {
              $project: {
                name: 1,
                image: 1,
                uniqueId: 1,
              },
            },
          ],
        },
      },
      { $unwind: "$user" },
      {
        $addFields: {
          uniqueId: { $toString: "$uniqueId" },
          "user.uniqueId": { $toString: "$uniqueId" },
        },
      },
    ];
    if (req.query.search !== "ALL") {
      const searchRegex = new RegExp(req.query.search, "i");
      pipeline.push(
        {
          $addFields: {
            uniqueId: { $toString: "$uniqueId" },
          },
        },
        {
          $match: {
            // "user.name" : searchRegex
            $or: [{ "user.name": searchRegex }, { uniqueId: searchRegex }, { mobileNumber: searchRegex }],
          },
        }
      );
    }

    pipeline.push(
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $skip: (start - 1) * limit,
      },
      {
        $limit: limit,
      }
    );

    const [total, coinSeller] = await Promise.all([
      CoinSeller.countDocuments(),
      CoinSeller.aggregate(pipeline),
      // CoinSeller.find()
      //   .populate("user", "name image uniqueId")
      //   .skip((start - 1) * limit)
      //   .limit(limit)
      //   .sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      status: true,
      message: "Success",
      total: total,
      coinSeller: coinSeller.filter((item) => item.user !== null), //if user does not exist
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//coin purchased from coinSeller by user (client)
exports.coinByCoinSeller = async (req, res) => {
  if (!req.body.uniqueId || !req.body.coinSellerId || !req.body.coin || parseInt(req.body.coin) <= 0) {
    return res.status(200).json({ status: false, message: "Oops ! Invalid details." });
  }

  const coinSellerId = new mongoose.Types.ObjectId(req.body.coinSellerId);
  const coin = Number(req.body.coin);

  const [coinSeller, user] = await Promise.all([
    CoinSeller.findOne({ _id: coinSellerId, isDelete: false }),
    User.findOne({ uniqueId: req.body.uniqueId }), //_id of user who purchased coin from coinSeller
  ]);

  if (!user) {
    return res.status(200).json({ status: false, message: "user does not found." });
  }

  if (!coinSeller) {
    return res.status(200).json({ status: false, message: "CoinSeller does not found." });
  }

  if (!coinSeller.isActive) {
    return res.status(200).json({ status: false, message: "coinSeller does not active." });
  }

  if (coinSeller.coin < coin) {
    return res.status(200).json({ status: false, message: "you don't have enough coin." });
  } else {
    const [updatedCoinSeller, updatedUser] = await Promise.all([
      CoinSeller.findOneAndUpdate(
        { _id: coinSellerId },
        {
          $inc: {
            spendCoin: coin,
            coin: -coin,
          },
        },
        { new: true }
      ),

      User.findOneAndUpdate(
        { _id: user._id },
        {
          $inc: {
            diamond: coin,
            purchasedCoin: coin,
          },
        },
        { new: true }
      ),

      CoinSellerHistory.create({
        coinSeller: coinSeller._id,
        user: user._id,
        coin: coin,
        isIncome: false,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),

      Wallet.create({
        type: 12,
        userId: user._id,
        diamond: coin,
        date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }),
    ]);

    res.status(200).json({
      status: true,
      message: "Coin has been purchased by user from coinSeller.",
      data: updatedCoinSeller,
    });

    if (user && user.fcmToken && user.fcmToken !== null) {
      const adminPromise = await admin;

      const payload = {
        token: user.fcmToken,
        notification: {
          body: `You have received ${coin} diamonds through offline recharge.`,
          title: "Hoo Hoo !Got Coins",
        },
        data: {
          data: "",
          type: "aa",
        },
      };

      adminPromise
        .messaging()
        .send(payload)
        .then((response) => {
          console.log("Successfully sent with response: ", response);
        })
        .catch((error) => {
          console.log("Error sending message:      ", error);
        });
    }
  }
};

const formatCompact = (value) => {
  const amount = Number(value) || 0;
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(Math.round(amount));
};

const flagFromSeller = (countryCode, country) => {
  const digits = String(countryCode || "").replace(/\D/g, "");
  const name = String(country || "").toLowerCase();
  if (digits === "880" || name.includes("bangladesh")) return "🇧🇩";
  if (digits === "91" || name.includes("india")) return "🇮🇳";
  if (digits === "92" || name.includes("pakistan")) return "🇵🇰";
  if (digits === "977" || name.includes("nepal")) return "🇳🇵";
  if (digits === "94" || name.includes("sri lanka")) return "🇱🇰";
  if (digits === "62" || name.includes("indonesia")) return "🇮🇩";
  if (digits === "63" || name.includes("philippines")) return "🇵🇭";
  if (digits === "60" || name.includes("malaysia")) return "🇲🇾";
  if (digits === "66" || name.includes("thailand")) return "🇹🇭";
  if (digits === "971" || name.includes("emirates") || name.includes("uae")) return "🇦🇪";
  if (digits === "966" || name.includes("saudi")) return "🇸🇦";
  if (digits === "1" && (name.includes("united states") || name.includes("usa"))) return "🇺🇸";
  return "";
};

//get isActive coinSeller (client)
exports.index = async (req, res) => {
  try {
    const userId = req.query.userId;

    if (!userId) {
      return res.status(200).json({
        status: false,
        message: "User ID is required",
      });
    }

    const [user, blockedUserIds] = await Promise.all([
      User.findById(userId).select("_id").lean(),
      Block.distinct("toUserId", { userId: userId }),
    ]);

    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const sellers = await CoinSeller.aggregate([
      { $match: { isActive: true, isDelete: false } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $match: {
          "user._id": { $nin: blockedUserIds },
        },
      },
      {
        $lookup: {
          from: CoinSellerHistory.collection.name,
          let: { sellerId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$coinSeller", "$$sellerId"] } } },
            {
              $group: {
                _id: null,
                totalOrders: {
                  $sum: { $cond: [{ $eq: ["$isIncome", false] }, 1, 0] },
                },
                totalGmv: {
                  $sum: {
                    $cond: [
                      { $eq: ["$isIncome", false] },
                      { $ifNull: ["$coin", 0] },
                      0,
                    ],
                  },
                },
                gmv7Days: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$isIncome", false] },
                          { $gte: ["$createdAt", sevenDaysAgo] },
                        ],
                      },
                      { $ifNull: ["$coin", 0] },
                      0,
                    ],
                  },
                },
              },
            },
          ],
          as: "stats",
        },
      },
      {
        $unwind: {
          path: "$stats",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          uniqueId: { $toString: { $ifNull: ["$uniqueId", ""] } },
          coin: 1,
          spendCoin: 1,
          countryCode: 1,
          mobileNumber: 1,
          userId: "$user._id",
          name: "$user.name",
          image: "$user.image",
          country: "$user.country",
          isOnline: { $ifNull: ["$isOnline", true] },
          sellRate: { $ifNull: ["$sellRate", 0] },
          buyRate: { $ifNull: ["$buyRate", 0] },
          bKash: { $ifNull: ["$bKash", ""] },
          nagad: { $ifNull: ["$nagad", ""] },
          createdAt: 1,
          updatedAt: 1,
          totalOrders: { $ifNull: ["$stats.totalOrders", 0] },
          totalGmv: { $ifNull: ["$stats.totalGmv", 0] },
          gmv7DaysValue: { $ifNull: ["$stats.gmv7Days", 0] },
        },
      },
    ]);

    const coinSeller = sellers.map((seller) => {
      const totalOrders = Number(seller.totalOrders) || 0;
      const coin = Number(seller.coin) || 0;
      return {
        ...seller,
        countryFlag: flagFromSeller(seller.countryCode, seller.country),
        country: seller.country || "",
        coinVolume: formatCompact(coin),
        accountBalance: formatCompact(coin),
        orderCount: formatCompact(totalOrders),
        gmv7Days: formatCompact(seller.gmv7DaysValue),
        gmvTotal: formatCompact(seller.totalGmv),
        successRate: totalOrders > 0 ? "100%" : "0%",
        isVerified: true,
        isOnline: seller.isOnline !== false,
        sellRate: Number(seller.sellRate) || 0,
        buyRate: Number(seller.buyRate) || 0,
        bKash: seller.bKash || "",
        nagad: seller.nagad || "",
      };
    });

    return res.status(200).json({
      status: true,
      message: "Success",
      coinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/** Update P2P merchant settings (online status, rates, bKash, nagad) */
exports.update = async (req, res) => {
  try {
    const id = req.body.coinSellerId || req.query.coinSellerId || req.body._id;
    let seller = null;

    if (id && mongoose.isValidObjectId(id)) {
      seller = await CoinSeller.findById(id);
    } else if (req.body.userId && mongoose.isValidObjectId(req.body.userId)) {
      seller = await CoinSeller.findOne({ user: req.body.userId, isDelete: false });
    } else if (req.auth && req.auth._id) {
      seller = await CoinSeller.findOne({ user: req.auth._id, isDelete: false });
    }

    if (!seller) {
      seller = await CoinSeller.findOne({ isActive: true, isDelete: false });
    }

    if (!seller) {
      return res.status(200).json({ status: false, message: "Coin Seller not found." });
    }

    if (req.body.isOnline !== undefined) seller.isOnline = Boolean(req.body.isOnline);
    if (req.body.sellRate !== undefined) seller.sellRate = Number(req.body.sellRate);
    if (req.body.buyRate !== undefined) seller.buyRate = Number(req.body.buyRate);
    if (req.body.bKash !== undefined) seller.bKash = String(req.body.bKash).trim();
    if (req.body.nagad !== undefined) seller.nagad = String(req.body.nagad).trim();
    if (req.body.mobileNumber !== undefined) seller.mobileNumber = String(req.body.mobileNumber).trim();
    if (req.body.countryCode !== undefined) seller.countryCode = String(req.body.countryCode).trim();

    await seller.save();

    return res.status(200).json({
      status: true,
      message: "P2P settings updated successfully",
      data: seller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//get user who become coinSeller (client)
exports.getCoinSellerUser = async (req, res) => {
  try {
    const coinSeller = await CoinSeller.findOne({
      user: req.query.userId,
      isActive: true,
      isDelete: false,
    });

    return res.status(200).json({
      status: true,
      message: "Success",
      data: coinSeller,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/** Phone panel: load coin seller by document id */
exports.getById = async (req, res) => {
  try {
    const id = req.query.coinSellerId || req.params.id;
    if (!id) {
      return res.status(200).json({ status: false, message: "coinSellerId required" });
    }
    const coinSeller = await CoinSeller.findById(id).populate(
      "user",
      "name image uniqueId"
    );
    if (!coinSeller) {
      return res.status(200).json({ status: false, message: "Coin seller not found" });
    }
    return res.status(200).json({
      status: true,
      message: "Success",
      data: {
        ...coinSeller.toObject(),
        _id: coinSeller._id,
        name: coinSeller.user?.name || coinSeller.name || "Coin Seller",
        image: coinSeller.user?.image || "",
        profileId: coinSeller.uniqueId || "",
        isActive: coinSeller.isActive !== false,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};
