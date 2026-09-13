const PkGiftHistory = require("./pkGiftHistory.model");
const mongoose = require("mongoose");
const PkBattleHistory = require("../pkBattle/pkBattleHistory.model");
const { getHostPkRecord } = require("../pkBattle/pkBattle.service");

exports.get = async (req, res) => {
  try {
    if (!req.query.liveStreamingId1 || !req.query.liveStreamingId2) {
      return res.status(200).json({ status: false, message: "Invalid Details" });
    }

    const [list1, list2] = await Promise.all([
      PkGiftHistory.aggregate([
        {
          $match: {
            liveStreamingId: new mongoose.Types.ObjectId(req.query.liveStreamingId1),
          },
        },
        { $group: { _id: "$userId", data: { $push: "$$ROOT" } } },
        {
          $lookup: {
            from: "users",
            localField: "data.userId",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: false } },
        {
          $project: {
            image: "$user.image",
            name: "$user.name",
            country: "$user.country",
            _id: "$user._id",
            count: { $size: "$data" },
          },
        },
        { $sort: { count: -1 } },
      ]),
      PkGiftHistory.aggregate([
        {
          $match: {
            liveStreamingId: new mongoose.Types.ObjectId(req.query.liveStreamingId2),
          },
        },
        { $group: { _id: "$userId", data: { $push: "$$ROOT" } } },
        {
          $lookup: {
            from: "users",
            localField: "data.userId",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: false } },
        {
          $project: {
            image: "$user.image",
            name: "$user.name",
            country: "$user.country",
            _id: "$user._id",
            count: { $size: "$data" },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const data = {
      mainHostList: list1,
      geustHostList: list2,
    };

    return res.status(200).json({ status: true, message: "Success", data });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

exports.hostAnalytics = async (req, res) => {
  try {
    const { userId } = req.query;
    const User = require("../user/user.model");

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid host userId is required" });
    }

    const host = await User.findOne({ _id: userId, isHost: true }).select("name uniqueId").lean();
    if (!host) {
      return res.status(200).json({ status: false, message: "Host user not found" });
    }

    const battles = await PkBattleHistory.find({
      $or: [{ host1Id: host._id }, { host2Id: host._id }],
    })
      .sort({ endedAt: -1 })
      .limit(50)
      .lean();

    let victories = 0;
    let defeats = 0;
    let draws = 0;
    let streak = 0;
    let streakBroken = false;
    let coinsEarned = 0;

    const recentMatches = battles.map((battle) => {
      const record = getHostPkRecord(battle, host._id);
      if (record.result === "VICTORY") victories += 1;
      else if (record.result === "DEFEAT") defeats += 1;
      else draws += 1;

      if (!streakBroken) {
        if (record.result === "VICTORY") streak += 1;
        else streakBroken = true;
      }

      coinsEarned += record.myScore;

      return {
        vs: record.vs,
        vsUniqueId: record.vsUniqueId,
        vsImage: record.vsImage,
        myScore: String(record.myScore),
        opScore: String(record.opScore),
        result: record.result,
        coin: `+${Number(record.myScore || 0).toLocaleString()} rCoins`,
        mvp: record.won ? host.name || "Host" : record.vs,
        date: battle.endedAt,
        duration: battle.endedBy || "TIMER",
      };
    });

    return res.status(200).json({
      status: true,
      message: "Host analytics retrieved successfully",
      analytics: {
        totalBattles: `${battles.length} Battles`,
        victories: String(victories),
        defeats,
        draws,
        activeStreak: streak > 0 ? `${streak} win streak` : "No win streak",
        totalGiftsEarned: coinsEarned,
        totalCoinsEarned: coinsEarned,
        recentMatches,
      },
    });
  } catch (error) {
    console.error("Error in hostAnalytics:", error);
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};
