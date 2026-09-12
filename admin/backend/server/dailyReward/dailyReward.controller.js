const DailyReward = require("./dailyReward.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");
const mongoose = require("mongoose");
const dayjs = require("dayjs");

const REWARD_LADDER = [
  { day: 1, reward: 5, label: "5 💎" },
  { day: 2, reward: 10, label: "10 💎" },
  { day: 3, reward: 15, label: "15 💎" },
  { day: 4, reward: 25, label: "25 💎" },
  { day: 5, reward: 50, label: "50 💎" },
  { day: 6, reward: 100, label: "100 💎" },
  { day: 7, reward: 200, label: "200 💎 + Lucky Box" },
];

const SPIN_COST = 10;

exports.status = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const user = await User.findById(userId).select("diamond name uniqueId");
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const todayStr = dayjs().format("YYYY-MM-DD");
    const yesterdayStr = dayjs().subtract(1, "day").format("YYYY-MM-DD");

    let record = await DailyReward.findOne({ user: userId });
    if (!record) {
      record = new DailyReward({
        user: userId,
        lastClaimDate: "",
        streak: 0,
      });
      await record.save();
    }

    const isClaimedToday = record.lastClaimDate === todayStr;

    // If missed yesterday and not claimed today, next claim starts at Day 1
    let effectiveStreak = record.streak;
    if (!isClaimedToday && record.lastClaimDate && record.lastClaimDate !== yesterdayStr) {
      effectiveStreak = 0;
    }

    const nextStreakDay = isClaimedToday ? effectiveStreak : (effectiveStreak % 7) + 1;
    const todayRewardObj = REWARD_LADDER.find((r) => r.day === nextStreakDay) || REWARD_LADDER[0];

    const ladderWithStatus = REWARD_LADDER.map((item) => ({
      ...item,
      isClaimed: isClaimedToday ? item.day <= effectiveStreak : item.day < nextStreakDay,
      isCurrent: item.day === nextStreakDay,
    }));

    return res.status(200).json({
      status: true,
      message: "Daily reward status fetched",
      userDiamonds: user.diamond || 0,
      streak: effectiveStreak,
      isClaimedToday,
      nextStreakDay,
      todayReward: todayRewardObj.reward,
      ladder: ladderWithStatus,
    });
  } catch (error) {
    console.error("Error in dailyReward.status:", error);
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};

exports.claim = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const todayStr = dayjs().format("YYYY-MM-DD");
    const yesterdayStr = dayjs().subtract(1, "day").format("YYYY-MM-DD");

    let record = await DailyReward.findOne({ user: userId });
    if (!record) {
      record = new DailyReward({ user: userId, lastClaimDate: "", streak: 0 });
    }

    if (record.lastClaimDate === todayStr) {
      return res.status(200).json({
        status: false,
        message: "You have already claimed today's login reward!",
      });
    }

    // Advance streak or reset if gap
    let newStreak = 1;
    if (record.lastClaimDate === yesterdayStr) {
      newStreak = (record.streak % 7) + 1;
    }

    const rewardObj = REWARD_LADDER.find((r) => r.day === newStreak) || REWARD_LADDER[0];
    const rewardDiamonds = rewardObj.reward;

    // Atomically credit user diamonds
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { diamond: rewardDiamonds } },
      { new: true }
    );

    // Record wallet ledger transaction
    const wallet = new Wallet({
      userId: userId,
      diamond: rewardDiamonds,
      type: 13, // Daily Login Reward
      isIncome: true,
      otherUserId: null,
      date: dayjs().format("YYYY-MM-DD, HH:mm:ss"),
    });
    await wallet.save();

    record.streak = newStreak;
    record.lastClaimDate = todayStr;
    record.totalClaimedDiamonds = (record.totalClaimedDiamonds || 0) + rewardDiamonds;
    record.history.unshift({
      date: todayStr,
      streakDay: newStreak,
      diamondsEarned: rewardDiamonds,
      type: "daily_checkin",
      prizeName: `Day ${newStreak} Reward (+${rewardDiamonds} 💎)`,
    });
    if (record.history.length > 50) record.history = record.history.slice(0, 50);
    await record.save();

    return res.status(200).json({
      status: true,
      message: `🎉 Successfully claimed Day ${newStreak} reward: +${rewardDiamonds} Diamonds!`,
      streak: newStreak,
      diamondsEarned: rewardDiamonds,
      userDiamonds: updatedUser.diamond,
    });
  } catch (error) {
    console.error("Error in dailyReward.claim:", error);
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};

exports.spinWheel = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    if ((user.diamond || 0) < SPIN_COST) {
      return res.status(200).json({
        status: false,
        message: `Insufficient diamonds! A wheel spin costs ${SPIN_COST} Diamonds.`,
      });
    }

    // Weighted prizes
    const prizes = [
      { name: "Won +15 Diamonds! 💎", diamonds: 15, weight: 35 },
      { name: "Won +20 Diamonds! 💎", diamonds: 20, weight: 30 },
      { name: "Won +30 Diamonds! 💎", diamonds: 30, weight: 15 },
      { name: "Won +50 Diamonds! 💎", diamonds: 50, weight: 10 },
      { name: "Won +100 Diamonds! 💎", diamonds: 100, weight: 7 },
      { name: "Mega Jackpot +500 Diamonds! 👑", diamonds: 500, weight: 3 },
    ];

    const totalWeight = prizes.reduce((acc, p) => acc + p.weight, 0);
    let randomNum = Math.random() * totalWeight;
    let selectedPrize = prizes[0];

    for (const p of prizes) {
      if (randomNum < p.weight) {
        selectedPrize = p;
        break;
      }
      randomNum -= p.weight;
    }

    const netChange = selectedPrize.diamonds - SPIN_COST;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { diamond: netChange } },
      { new: true }
    );

    // Record wallet ledger: spin cost & win
    await new Wallet({
      userId: userId,
      diamond: netChange,
      type: 14, // Lucky Wheel Spin
      isIncome: netChange >= 0,
      otherUserId: null,
      date: dayjs().format("YYYY-MM-DD, HH:mm:ss"),
    }).save();

    // Log history
    await DailyReward.findOneAndUpdate(
      { user: userId },
      {
        $push: {
          history: {
            $each: [
              {
                date: dayjs().format("YYYY-MM-DD"),
                streakDay: 0,
                diamondsEarned: selectedPrize.diamonds,
                type: "lucky_wheel",
                prizeName: selectedPrize.name,
                createdAt: new Date(),
              },
            ],
            $slice: 50,
          },
        },
      },
      { upsert: true }
    );

    return res.status(200).json({
      status: true,
      message: selectedPrize.name,
      prize: selectedPrize.name,
      wonDiamonds: selectedPrize.diamonds,
      spinCost: SPIN_COST,
      userDiamonds: updatedUser.diamond,
    });
  } catch (error) {
    console.error("Error in spinWheel:", error);
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};

exports.history = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const record = await DailyReward.findOne({ user: userId }).lean();
    return res.status(200).json({
      status: true,
      history: record?.history || [],
    });
  } catch (error) {
    return res.status(500).json({ status: false, message: error.message || "Server error" });
  }
};
