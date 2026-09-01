const Setting = require("./setting.model");
const Config = require("../../config");
const LiveUser = require("../liveUser/liveUser.model");

// Recalculate every audio room's stored roomLevel against a fresh set of
// thresholds. Called whenever an admin changes (adds/edits/deletes) levels so
// rooms immediately reflect the new config instead of waiting for the next gift.
const recalcAllRoomLevels = async (thresholds) => {
  try {
    const sorted = [...(thresholds || [])].sort((a, b) => a.coins - b.coins);
    const rooms = await LiveUser.find({ audio: true }, { roomTotalCoins: 1, roomLevel: 1 }).lean();
    const ops = [];
    for (const r of rooms) {
      const total = r.roomTotalCoins || 0;
      let newLevel = 0;
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (total >= sorted[i].coins) {
          newLevel = sorted[i].level;
          break;
        }
      }
      if ((r.roomLevel || 0) !== newLevel) {
        ops.push({ updateOne: { filter: { _id: r._id }, update: { $set: { roomLevel: newLevel } } } });
      }
    }
    if (ops.length) await LiveUser.bulkWrite(ops);
    return ops.length;
  } catch (err) {
    console.log("recalcAllRoomLevels error:", err.message);
    return 0;
  }
};

// get setting
exports.getSetting = async (req, res) => {
  try {
    const data = global.settingJSON ? global.settingJSON : null;

    return res.status(200).send({ status: true, message: "Success", setting: data });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" || error });
  }
};

exports.getLiveStatus = async (req, res) => {
  try {
    const isLiveEnabled = global.settingJSON?.isLiveEnabled !== false;
    return res.status(200).send({
      status: true,
      message: "Success",
      isLiveEnabled,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" || error });
  }
};

// update the setting data
exports.update = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    const previousRelationshipCosts = {
      cpInviteCoin: setting.cpInviteCoin || 0,
      cpInviteDiamond: setting.cpInviteDiamond || 0,
      friendInviteCoin: setting.friendInviteCoin || 0,
      friendInviteDiamond: setting.friendInviteDiamond || 0,
      payPerInvite: !!setting.payPerInvite,
    };

    if (req.body.rCoinForDiamond && req.body?.rCoinForDiamond !== "0") {
      //setting.rCoinForDiamond = Math.floor(req.body.rCoinForDiamond);
      setting.rCoinForDiamond = req.body.rCoinForDiamond;
    }

    setting.referralBonus = req.body?.referralBonus ? Math.floor(req.body?.referralBonus) : setting.referralBonus;
    setting.referralCoinBonus = req.body?.referralCoinBonus ? Math.floor(req.body?.referralCoinBonus) : setting.referralCoinBonus;
    setting.agoraKey = req.body?.agoraKey ? req.body?.agoraKey : setting.agoraKey;
    setting.agoraCertificate = req.body.agoraCertificate ? req.body.agoraCertificate : setting.agoraCertificate;
    setting.maxSecondForVideo = req.body.maxSecondForVideo ? Math.floor(req.body.maxSecondForVideo) : setting.maxSecondForVideo;
    setting.privacyPolicyLink = req.body.privacyPolicyLink ? req.body.privacyPolicyLink : setting.privacyPolicyLink;
    setting.privacyPolicyText = req.body.privacyPolicyText ? req.body.privacyPolicyText : setting.privacyPolicyText;

    setting.termsAndConditionLink = req.body.termsAndConditionLink ? req.body.termsAndConditionLink : setting.termsAndConditionLink;
    setting.aboutUsLink = req.body.aboutUsLink ? req.body.aboutUsLink : setting.aboutUsLink;

    setting.chatCharge = req.body.chatCharge ? Math.floor(req.body.chatCharge) : setting.chatCharge;
    setting.maleCallCharge = req.body.maleCallCharge ? Math.floor(req.body.maleCallCharge) : setting.maleCallCharge;
    setting.femaleCallCharge = req.body.femaleCallCharge ? Math.floor(req.body.femaleCallCharge) : setting.femaleCallCharge;
    setting.googlePlayEmail = req.body.googlePlayEmail ? req.body.googlePlayEmail : setting.googlePlayEmail;
    setting.googlePlayKey = req.body.googlePlayKey ? req.body.googlePlayKey : setting.googlePlayKey;
    setting.stripePublishableKey = req.body.stripePublishableKey ? req.body.stripePublishableKey : setting.stripePublishableKey;
    setting.stripeSecretKey = req.body.stripeSecretKey ? req.body.stripeSecretKey : setting.stripeSecretKey;
    setting.resendApiKey = req.body.resendApiKey ? req.body.resendApiKey : setting.resendApiKey;
    setting.version = req.body.version ? req.body.version : setting.version;

    setting.currency = req.body.currency ? req.body.currency : setting.currency; // only currency
    //setting.diamond = req.body.diamond ? Math.floor(req.body.diamond) : setting.diamond;

    setting.minRcoinForCashOut = req.body.minRcoinForCaseOut ? req.body.minRcoinForCaseOut : setting.minRcoinForCashOut;
    setting.rCoinForCashOut = req.body?.rCoinForCaseOut ? req.body?.rCoinForCaseOut : setting.rCoinForCashOut;

    setting.vipDiamond = req.body.vipDiamond ? Math.floor(req.body.vipDiamond) : setting.vipDiamond;
    setting.paymentGateway = req.body.paymentGateway ? req.body.paymentGateway : setting.paymentGateway;
    setting.loginBonus = req.body.loginBonus ? Math.floor(req.body.loginBonus) : setting.loginBonus;
    setting.gameCoin = req.body.gameCoin ? req.body.gameCoin : setting.gameCoin;
    setting.gameRule = req.body.gameRule ? req.body.gameRule : setting.gameRule;
    setting.roulette_gameRule = req.body.roulette_gameRule ? req.body.roulette_gameRule : setting.roulette_gameRule;
    setting.liveDurationTime = req.body?.liveDurationTime ? parseInt(req.body?.liveDurationTime) : 0;
    setting.pkEndTime = req.body.pkEndTime ? req.body.pkEndTime : setting.pkEndTime;
    setting.privateKey = req.body.privateKey ? JSON.parse(req.body.privateKey.trim()) : setting.privateKey;

    setting.locationApiKey = req.body.locationApiKey ? req.body.locationApiKey : setting.locationApiKey;
    setting.callReceiverPercent = req.body.callReceiverPercent ? req.body.callReceiverPercent : setting.callReceiverPercent;
    
    setting.cpInviteCoin = req.body.cpInviteCoin !== undefined ? Math.floor(req.body.cpInviteCoin) : setting.cpInviteCoin;
    setting.cpInviteDiamond = req.body.cpInviteDiamond !== undefined ? Math.floor(req.body.cpInviteDiamond) : setting.cpInviteDiamond;
    setting.friendInviteCoin = req.body.friendInviteCoin !== undefined ? Math.floor(req.body.friendInviteCoin) : setting.friendInviteCoin;
    setting.friendInviteDiamond = req.body.friendInviteDiamond !== undefined ? Math.floor(req.body.friendInviteDiamond) : setting.friendInviteDiamond;
    if (req.body.payPerInvite !== undefined) {
      setting.payPerInvite = req.body.payPerInvite === true || req.body.payPerInvite === "true";
    }

    const relationshipCostsChanged =
      previousRelationshipCosts.cpInviteCoin !== setting.cpInviteCoin ||
      previousRelationshipCosts.cpInviteDiamond !== setting.cpInviteDiamond ||
      previousRelationshipCosts.friendInviteCoin !== setting.friendInviteCoin ||
      previousRelationshipCosts.friendInviteDiamond !== setting.friendInviteDiamond ||
      previousRelationshipCosts.payPerInvite !== setting.payPerInvite;

    if (relationshipCostsChanged) {
      setting.relationshipCostVersion = (setting.relationshipCostVersion || 1) + 1;
    } else if (!setting.relationshipCostVersion) {
      setting.relationshipCostVersion = 1;
    }

    if (req.body.isLiveEnabled !== undefined) {
      setting.isLiveEnabled = req.body.isLiveEnabled === true || req.body.isLiveEnabled === "true";
    }

    setting.agencyCommission = req.body.agencyCommission ? req.body.agencyCommission : setting.agencyCommission;

    // Real-time room gift commission for the chain above the agency. These use
    // `!== undefined` so an admin can deliberately set them back to 0.
    if (req.body.bdCommission !== undefined) {
      setting.bdCommission = Number(req.body.bdCommission) || 0;
    }
    if (req.body.subAdminCommission !== undefined) {
      setting.subAdminCommission = Number(req.body.subAdminCommission) || 0;
    }
    if (req.body.countryManagerCommission !== undefined) {
      setting.countryManagerCommission = Number(req.body.countryManagerCommission) || 0;
    }
    setting.minRcoinForCashOutAgency = req.body?.minRcoinForCashOutAgency ? parseInt(req.body?.minRcoinForCashOutAgency) : setting.minRcoinForCashOutAgency;

    setting.femaleRandomCallRate = req.body?.femaleRandomCallRate ? parseInt(req.body?.femaleRandomCallRate) : setting.femaleRandomCallRate;
    setting.maleRandomCallRate = req.body?.maleRandomCallRate ? parseInt(req.body?.maleRandomCallRate) : setting.maleRandomCallRate;
    setting.bothRandomCallRate = req.body?.bothRandomCallRate ? parseInt(req.body?.bothRandomCallRate) : setting.bothRandomCallRate;
    setting.coinForGameAnnouncement =
      req.body?.coinForGameAnnouncement !== undefined && req.body?.coinForGameAnnouncement !== ""
        ? parseInt(req.body.coinForGameAnnouncement, 10) || 0
        : setting.coinForGameAnnouncement;
    setting.coinForAllRoomAnnouncement =
      req.body?.coinForAllRoomAnnouncement !== undefined && req.body?.coinForAllRoomAnnouncement !== ""
        ? parseInt(req.body.coinForAllRoomAnnouncement, 10) || 0
        : setting.coinForAllRoomAnnouncement;
    setting.luckyGiftGlobalBannerCoin =
      req.body?.luckyGiftGlobalBannerCoin !== undefined && req.body?.luckyGiftGlobalBannerCoin !== ""
        ? parseInt(req.body.luckyGiftGlobalBannerCoin, 10) || 0
        : setting.luckyGiftGlobalBannerCoin;

    if (req.body?.seat12Coins !== undefined && req.body?.seat12Coins !== "") {
      setting.seat12Coins = Math.max(0, parseInt(req.body.seat12Coins, 10) || 0);
    }
    if (req.body?.seat16Coins !== undefined && req.body?.seat16Coins !== "") {
      setting.seat16Coins = Math.max(0, parseInt(req.body.seat16Coins, 10) || 0);
    }
    if (req.body?.seat20Coins !== undefined && req.body?.seat20Coins !== "") {
      setting.seat20Coins = Math.max(0, parseInt(req.body.seat20Coins, 10) || 0);
    }

    await setting.save();

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success!!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// handle setting switch
exports.handleSwitch = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    if (req.query.type === "googlePlay") {
      setting.googlePlaySwitch = !setting.googlePlaySwitch;
    } else if (req.query.type === "stripe") {
      setting.stripeSwitch = !setting.stripeSwitch;
    } else if (req.query.type === "fake") {
      setting.isFake = !setting.isFake;
    } else if (req.query.type === "payPerInvite") {
      setting.payPerInvite = !setting.payPerInvite;
      setting.relationshipCostVersion = (setting.relationshipCostVersion || 1) + 1;
    } else {
      setting.isAppActive = !setting.isAppActive;
    }

    await setting.save();

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// add game
exports.addGame = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    if (!req.body.name || !req.file || !req.body.link) {
      return res.status(200).json({ status: false, message: "Invalid Details" });
    }

    const isGameExists = setting.game.some((game) => game.name.toLowerCase() === req.body.name.toLowerCase());
    if (isGameExists) {
      return res.status(200).json({
        status: false,
        message: "Game with the same name already exists!",
      });
    }

    setting.game.push({
      name: req.body.name,
      image: Config.baseURL + req.file.path,
      link: req.body.link,
      minWinPercent: req.body.minWinPercent,
      maxWinPercent: req.body.maxWinPercent,
    });
    await setting.save();

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success!!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// delete game
exports.deleteGame = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    if (!req.query.gameId) {
      return res.status(200).json({ status: false, message: "Invalid Details !!" });
    }

    const index = setting.game.findIndex((item) => item._id.toString() === req.query.gameId);
    if (index !== -1) setting.game.splice(index, 1);
    await setting.save();

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success!!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// update game
exports.updateGame = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    if (!req.body.gameId) {
      return res.status(200).json({ status: false, message: "Invalid Details !!" });
    }

    const index = setting.game.findIndex((item) => item._id.toString() === req.body.gameId);
    if (index !== -1) {
      setting.game[index].name = req.body.name || setting.game[index].name;
      setting.game[index].image = req.file ? Config.baseURL + req.file.path : setting.game[index].image;
      setting.game[index].link = req.body.link ? req.body.link : setting.game[index].link;
      setting.game[index].minWinPercent = req.body.minWinPercent || setting.game[index].minWinPercent;
      setting.game[index].maxWinPercent = req.body.maxWinPercent || setting.game[index].maxWinPercent;
      await setting.save();
    }

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success!!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// update game
exports.updateGameStatus = async (req, res) => {
  try {
    // req.params.gameId
    const setting = await Setting.findOne({
      "game._id": req.params.gameId,
    });
    if (!setting) return res.status(200).json({ status: false, message: "Game does not Exist!" });

    if (!req.params.gameId) {
      return res.status(200).json({ status: false, message: "Invalid Details !!" });
    }

    const index = setting.game.findIndex((item) => item._id.toString() === req.params.gameId);
    if (index !== -1) {
      setting.game[index].isActive = !setting.game[index].isActive;
      await setting.save();
    }

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Success!!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// get game
exports.getGameSetting = async (req, res) => {
  try {
    const data = global.settingJSON && global.settingJSON.game ? global.settingJSON.game : null;

    return res.status(200).send({
      status: true,
      message: "Success",
      game: data,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: false,
      message: error?.message || "Internal server error",
    });
  }
};

// ─── Room Settings ───────────────────────────────────────────────────────────

// Get room level & reward configuration
exports.getRoomSettings = async (req, res) => {
  try {
    const data = global.settingJSON || {};
    return res.status(200).json({
      status: true,
      message: "Success",
      roomSettings: {
        roomLevelEnabled: data.roomLevelEnabled !== false,
        roomRewardEnabled: data.roomRewardEnabled !== false,
        roomRewardPercentage: data.roomRewardPercentage || 20,
        roomLevelThresholds: data.roomLevelThresholds || [],
        seat12Coins: data.seat12Coins !== undefined ? data.seat12Coins : 5000,
        seat16Coins: data.seat16Coins !== undefined ? data.seat16Coins : 10000,
        seat20Coins: data.seat20Coins !== undefined ? data.seat20Coins : 15000,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error?.message || "Internal server error" });
  }
};

// Update room level & reward configuration
exports.updateRoomSettings = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    const { roomLevelEnabled, roomRewardEnabled, roomRewardPercentage, roomLevelThresholds, seat12Coins, seat16Coins, seat20Coins } = req.body;

    if (roomLevelEnabled !== undefined) {
      setting.roomLevelEnabled = roomLevelEnabled === true || roomLevelEnabled === "true";
    }
    if (roomRewardEnabled !== undefined) {
      setting.roomRewardEnabled = roomRewardEnabled === true || roomRewardEnabled === "true";
    }
    if (roomRewardPercentage !== undefined) {
      const pct = Number(roomRewardPercentage);
      if (pct >= 1 && pct <= 100) {
        setting.roomRewardPercentage = pct;
      }
    }
    if (seat12Coins !== undefined && seat12Coins !== "") {
      setting.seat12Coins = Math.max(0, parseInt(seat12Coins, 10) || 0);
    }
    if (seat16Coins !== undefined && seat16Coins !== "") {
      setting.seat16Coins = Math.max(0, parseInt(seat16Coins, 10) || 0);
    }
    if (seat20Coins !== undefined && seat20Coins !== "") {
      setting.seat20Coins = Math.max(0, parseInt(seat20Coins, 10) || 0);
    }
    if (roomLevelThresholds !== undefined && Array.isArray(roomLevelThresholds)) {
      // Validate, sort by coins, then renumber levels sequentially (1,2,3,...).
      // Renumbering removes gaps left when an admin deletes lower levels — e.g.
      // after deleting levels 1-3, the old "Level 4" tier becomes "Level 1"
      // instead of leaving every room stranded on a non-existent level.
      const validated = roomLevelThresholds
        .filter((t) => t.level && t.coins)
        .map((t) => ({
          coins: Number(t.coins),
          maxMembers: Number(t.maxMembers) || 15,
          maxAdmin: Number(t.maxAdmin) || 5,
          frame: t.frame || "",
          levelIcon: t.levelIcon || "",
        }))
        .sort((a, b) => a.coins - b.coins)
        .map((t, idx) => ({ level: idx + 1, ...t }));
      setting.roomLevelThresholds = validated;

      // Keep every room's stored level in sync with the new threshold config.
      await recalcAllRoomLevels(validated);
    }

    await setting.save();
    updateSettingFile(setting);

    return res.status(200).json({
      status: true,
      message: "Room settings updated successfully!",
      roomSettings: {
        roomLevelEnabled: setting.roomLevelEnabled,
        roomRewardEnabled: setting.roomRewardEnabled,
        roomRewardPercentage: setting.roomRewardPercentage,
        roomLevelThresholds: setting.roomLevelThresholds,
        seat12Coins: setting.seat12Coins,
        seat16Coins: setting.seat16Coins,
        seat20Coins: setting.seat20Coins,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// upload background video
exports.uploadBackgroundVideo = async (req, res) => {
  try {
    const setting = await Setting.findById(req.params.settingId);
    if (!setting) return res.status(200).json({ status: false, message: "Setting data does not Exist!" });

    if (!req.file) {
      return res.status(200).json({ status: false, message: "No video file uploaded!" });
    }

    setting.homeBackgroundVideo = Config.baseURL + req.file.path;
    await setting.save();

    updateSettingFile(setting);

    return res.status(200).json({ status: true, message: "Background video uploaded successfully!", setting });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// upload room level frame
exports.uploadRoomFrame = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(200).json({ status: false, message: "No frame image file uploaded!" });
    }
    const frameUrl = Config.baseURL + req.file.path;
    return res.status(200).json({
      status: true,
      message: "Frame image uploaded successfully!",
      frameUrl,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
