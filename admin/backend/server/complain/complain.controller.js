const mongoose = require("mongoose");
const Complain = require("./complain.model");
const User = require("../user/user.model");
const { deleteFile } = require("../../util/deleteFile");
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");

dayjs.extend(utc); // Extend dayjs with utc plugin
dayjs.extend(timezone);
const { compressImage } = require("../../util/compressImage");

//private key lazy loader
const getAdmin = async () => {
  try {
    return await require("../../util/privateKey");
  } catch (e) {
    return null;
  }
};

//store complain
exports.store = async (req, res) => {
  try {
    if (!req.body.contact || !req.body.message || !req.body.userId) {
      if (req.file) deleteFile(req.file);
      return res.status(200).json({ status: false, message: "Invalid Details!!" });
    }

    const user = await User.findById(req.body.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    if (req.file) {
      // compress image
      compressImage(req.file);
    }

    const complain = new Complain();
    complain.userId = user._id;
    complain.message = req.body.message;
    complain.contact = req.body.contact;
    complain.reportType = req.body.reportType || (req.body.sellerId ? "seller_fraud" : "general");
    complain.sellerId = req.body.sellerId || req.body.sellerUniqueId || "";
    complain.reason = req.body.reason || "";
    complain.trxId = req.body.trxId || "";
    complain.amount = Number(req.body.amount || 0);
    complain.status = "OPEN";
    complain.image = req.file ? req.file.path : "";

    // Resolve seller user if sellerId is provided
    if (complain.sellerId) {
      const CoinSeller = require("../coinSeller/coinSeller.model");
      const ManagementAccount = require("../managementAccount/managementAccount.model");

      const cs = await CoinSeller.findOne({
        $or: [
          mongoose.isValidObjectId(complain.sellerId) ? { _id: complain.sellerId } : null,
          { uniqueId: complain.sellerId },
          { user: mongoose.isValidObjectId(complain.sellerId) ? complain.sellerId : null },
        ].filter(Boolean),
      }).populate("user", "fcmToken name uniqueId isBlock");

      if (cs && cs.user) {
        complain.sellerUser = cs.user._id;
        complain.sellerRole = "coin_seller";

        // Notify seller about dispute
        if (cs.user.fcmToken && !cs.user.isBlock) {
          try {
            const adminPromise = await getAdmin();
            if (adminPromise) {
              await adminPromise.messaging().send({
                token: cs.user.fcmToken,
                notification: {
                  title: "⚠️ Dispute Filed Against You",
                  body: `Buyer @${user.name} reported order/deal: ${complain.reason || "Payment dispute"}. Please review in your Seller Portal.`,
                },
              });
            }
          } catch (e) {
            console.error("Failed to send dispute push to seller:", e.message);
          }
        }
      } else {
        const ma = await ManagementAccount.findOne({
          $or: [
            mongoose.isValidObjectId(complain.sellerId) ? { _id: complain.sellerId } : null,
            { uniqueId: complain.sellerId },
            { user: mongoose.isValidObjectId(complain.sellerId) ? complain.sellerId : null },
          ].filter(Boolean),
        }).populate("user", "fcmToken name uniqueId isBlock");

        if (ma && ma.user) {
          complain.sellerUser = ma.user._id;
          complain.sellerRole = "direct_seller";

          if (ma.user.fcmToken && !ma.user.isBlock) {
            try {
              const adminPromise = await getAdmin();
              if (adminPromise) {
                await adminPromise.messaging().send({
                  token: ma.user.fcmToken,
                  notification: {
                    title: "⚠️ Buyer Dispute Alert",
                    body: `Buyer @${user.name} reported transaction: ${complain.reason || "Payment dispute"}. Check portal and submit resolution proof.`,
                  },
                });
              }
            } catch (e) {
              console.error("Failed to send dispute push to direct seller:", e.message);
            }
          }
        }
      }
    }

    await complain.save();

    return res.status(200).json({
      status: true,
      message: "Success!! Report received and dispatched to Admin and Seller.",
      complain,
    });
  } catch (error) {
    console.log(error);
    if (req.file) deleteFile(req.file);
    return res.status(500).json({ status: false, error: error.message || "server error" });
  }
};

//get user complain [for admin]
exports.complainList = async (req, res) => {
  try {
    if (!req.query.type) return res.status(200).json({ status: false, message: "Type is Required!" });

    let complain;
    if (req.query.type.trim().toLowerCase() === "pending") {
      complain = await Complain.find({
        solved: false,
      })
        .populate("userId", "name image rCoin country uniqueId")
        .populate("sellerUser", "name image country uniqueId")
        .sort({ createdAt: -1 });
    } else if (req.query.type.trim().toLowerCase() === "solved") {
      complain = await Complain.find({
        solved: true,
      })
        .populate("userId", "name image rCoin country uniqueId")
        .populate("sellerUser", "name image country uniqueId")
        .sort({ createdAt: -1 });
    } else {
      complain = await Complain.find()
        .populate("userId", "name image rCoin country uniqueId")
        .populate("sellerUser", "name image country uniqueId")
        .sort({ createdAt: -1 });
    }

    return res.status(200).json({ status: true, message: "Success!!", complain });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//solve complain
exports.solveComplain = async (req, res) => {
  try {
    const complain = await Complain.findById(req.params.complainId)
      .populate("userId", "name image rCoin country fcmToken isBlock")
      .populate("sellerUser", "name image fcmToken isBlock");

    if (!complain) {
      return res.status(200).json({ status: false, message: "Complain does not Exist!!" });
    }

    complain.solved = true;
    complain.status = "RESOLVED";
    await complain.save();

    res.status(200).json({ status: true, message: "Success", complain });

    try {
      const adminPromise = await getAdmin();
      if (adminPromise) {
        if (complain.userId && complain.userId.fcmToken && !complain.userId.isBlock) {
          await adminPromise.messaging().send({
            token: complain.userId.fcmToken,
            notification: {
              title: `Hello, ${complain.userId.name}`,
              body: "Your complain has been reviewed and solved by Master Admin!",
            },
          });
        }
        if (complain.sellerUser && complain.sellerUser.fcmToken && !complain.sellerUser.isBlock) {
          await adminPromise.messaging().send({
            token: complain.sellerUser.fcmToken,
            notification: {
              title: "Dispute Resolved",
              body: "The buyer dispute against you has been verified and marked RESOLVED by Master Admin.",
            },
          });
        }
      }
    } catch (e) {
      console.log("Error sending resolve notification:", e.message);
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "server error" });
  }
};

//get user complain [for android user]
exports.userComplainList = async (req, res) => {
  try {
    let now = dayjs();
    const user = await User.findById(req.query.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!!" });
    }

    const complain = await Complain.find({ userId: user._id }).sort({
      createdAt: -1,
    });

    const complainList = complain.map((data) => ({
      ...data.toObject(),
      time:
        now.diff(data.createdAt, "minute") <= 60 && now.diff(data.createdAt, "minute") >= 0
          ? now.diff(data.createdAt, "minute") + " minutes ago"
          : now.diff(data.createdAt, "hour") >= 24
          ? dayjs(data.createdAt).format("DD MMM, YYYY")
          : now.diff(data.createdAt, "hour") + " hour ago",
    }));

    return res.status(200).json({ status: true, message: "Success!!", complain: complainList });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// Seller dispute desk: list disputes filed against this specific seller
exports.sellerDisputes = async (req, res) => {
  try {
    const { sellerId, userId } = req.query;
    if (!sellerId && !userId) {
      return res.status(200).json({ status: false, message: "sellerId or userId is required" });
    }

    const CoinSeller = require("../coinSeller/coinSeller.model");
    const ManagementAccount = require("../managementAccount/managementAccount.model");

    let matchConditions = [];

    if (sellerId && sellerId !== "undefined") {
      matchConditions.push({ sellerId: String(sellerId) });
      if (mongoose.isValidObjectId(sellerId)) {
        matchConditions.push({ sellerUser: sellerId });
      }

      // Also look up coin seller to get all linked IDs
      try {
        const cs = await CoinSeller.findOne({
          $or: [
            mongoose.isValidObjectId(sellerId) ? { _id: sellerId } : null,
            { uniqueId: sellerId },
            mongoose.isValidObjectId(sellerId) ? { user: sellerId } : null,
          ].filter(Boolean),
        });
        if (cs) {
          if (cs._id) matchConditions.push({ sellerId: String(cs._id) });
          if (cs.uniqueId) matchConditions.push({ sellerId: String(cs.uniqueId) });
          if (cs.user) {
            matchConditions.push({ sellerUser: cs.user });
            matchConditions.push({ sellerId: String(cs.user) });
          }
        }
      } catch (e) {}

      // Also look up management account (direct seller)
      try {
        const ma = await ManagementAccount.findOne({
          $or: [
            mongoose.isValidObjectId(sellerId) ? { _id: sellerId } : null,
            { uniqueId: sellerId },
            mongoose.isValidObjectId(sellerId) ? { user: sellerId } : null,
          ].filter(Boolean),
        });
        if (ma) {
          if (ma._id) matchConditions.push({ sellerId: String(ma._id) });
          if (ma.uniqueId) matchConditions.push({ sellerId: String(ma.uniqueId) });
          if (ma.user) {
            matchConditions.push({ sellerUser: ma.user });
            matchConditions.push({ sellerId: String(ma.user) });
          }
        }
      } catch (e) {}
    }

    if (userId && userId !== "undefined" && mongoose.isValidObjectId(userId)) {
      matchConditions.push({ sellerUser: userId });
      matchConditions.push({ sellerId: String(userId) });
    }

    if (matchConditions.length === 0) {
      return res.status(200).json({ status: true, disputes: [] });
    }

    const disputes = await Complain.find({ $or: matchConditions })
      .populate("userId", "name uniqueId image country mobileNumber")
      .populate("sellerUser", "name uniqueId image country")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      status: true,
      message: "Disputes retrieved successfully",
      disputes: disputes.map((d) => ({
        ...d,
        complainId: d._id,
        buyerName: d.userId?.name || "Unknown Buyer",
        buyerUniqueId: d.userId?.uniqueId || "N/A",
        buyerImage: d.userId?.image || "",
        buyerContact: d.contact || d.userId?.mobileNumber || "",
        buyerProofImage: d.image || "",
      })),
    });
  } catch (error) {
    console.error("Error fetching seller disputes:", error);
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};

// Seller replies with proof / resolution
exports.sellerReply = async (req, res) => {
  try {
    const { complainId, sellerReply } = req.body;
    if (!complainId) {
      if (req.file) deleteFile(req.file);
      if (req.files) {
        Object.values(req.files).flat().forEach(deleteFile);
      }
      return res.status(200).json({ status: false, message: "complainId is required" });
    }

    const complain = await Complain.findById(complainId)
      .populate("userId", "name fcmToken isBlock")
      .populate("sellerUser", "name");

    if (!complain) {
      if (req.file) deleteFile(req.file);
      if (req.files) {
        Object.values(req.files).flat().forEach(deleteFile);
      }
      return res.status(200).json({ status: false, message: "Complain not found" });
    }

    const uploadedFile =
      req.file ||
      (req.files && (req.files.image?.[0] || req.files.sellerProofImage?.[0]));

    if (uploadedFile) {
      compressImage(uploadedFile);
      complain.sellerProofImage = uploadedFile.path;
    } else if (req.body.sellerProofImage) {
      complain.sellerProofImage = req.body.sellerProofImage;
    }

    complain.sellerReply = sellerReply || "Seller submitted resolution proof";
    complain.sellerRepliedAt = new Date();
    complain.status = "SELLER_REPLIED";
    await complain.save();

    // Notify buyer that seller responded with proof
    if (complain.userId && complain.userId.fcmToken && !complain.userId.isBlock) {
      try {
        const adminPromise = await getAdmin();
        if (adminPromise) {
          await adminPromise.messaging().send({
            token: complain.userId.fcmToken,
            notification: {
              title: "Seller Responded to Dispute",
              body: `Seller responded: "${complain.sellerReply}". Proof attached. Master Admin is reviewing.`,
            },
          });
        }
      } catch (e) {
        console.error("Failed to notify buyer:", e.message);
      }
    }

    return res.status(200).json({
      status: true,
      message: "Reply and proof submitted successfully",
      complain,
    });
  } catch (error) {
    console.error("Error in sellerReply:", error);
    if (req.file) deleteFile(req.file);
    if (req.files) {
      Object.values(req.files).flat().forEach(deleteFile);
    }
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};
