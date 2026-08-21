const ReferralSetting = require("./referralSetting.model");

exports.getSettings = async (req, res) => {
  try {
    let settings = await ReferralSetting.findOne();
    if (!settings) {
      settings = await ReferralSetting.create({
        isEnabled: true,
        milestoneRewards: [
          { count: 1, coinReward: 100, diamondReward: 0, title: "Invite 1 Friend" },
          { count: 5, coinReward: 500, diamondReward: 0, title: "Invite 5 Friends" },
          { count: 10, coinReward: 1500, diamondReward: 50, badgeReward: "VIP Supporter", title: "Invite 10 Friends + Badge" },
        ],
        dailyInviteLimit: 50,
        hourlyInviteLimit: 15,
        preventSameDevice: true,
        preventSameIp: true,
        requireMinActiveMinutes: 5,
      });
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      data: settings,
    });
  } catch (error) {
    console.error("referralSetting.getSettings", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { isEnabled, milestoneRewards, dailyInviteLimit, hourlyInviteLimit, preventSameDevice, preventSameIp, requireMinActiveMinutes } = req.body;

    let settings = await ReferralSetting.findOne();
    if (!settings) {
      settings = new ReferralSetting();
    }

    if (isEnabled !== undefined) settings.isEnabled = isEnabled;
    if (milestoneRewards) settings.milestoneRewards = milestoneRewards;
    if (dailyInviteLimit !== undefined) settings.dailyInviteLimit = Number(dailyInviteLimit);
    if (hourlyInviteLimit !== undefined) settings.hourlyInviteLimit = Number(hourlyInviteLimit);
    if (preventSameDevice !== undefined) settings.preventSameDevice = preventSameDevice;
    if (preventSameIp !== undefined) settings.preventSameIp = preventSameIp;
    if (requireMinActiveMinutes !== undefined) settings.requireMinActiveMinutes = Number(requireMinActiveMinutes);

    await settings.save();

    return res.status(200).json({
      status: true,
      message: "Referral settings updated successfully",
      data: settings,
    });
  } catch (error) {
    console.error("referralSetting.updateSettings", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
