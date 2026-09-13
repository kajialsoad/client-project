const User = require("./user.model");
const Follower = require("../follower/follower.model");
const VIPPlan = require("../vipPlan/vipPlan.model");
const Wallet = require("../wallet/wallet.model");
const ExternalGameTransaction = require("./externalGameTransaction.model");
const Level = require("../level/level.model");
const Flag = require("../flag/flag.model");
const Purchase = require("../purchase/purchase.model");
const LiveUser = require("../liveUser/liveUser.model");
const Svga = require("../svga/svga.model");
const Frame = require("../avatarFrame/avatarFrame.model");
const { findActiveRewardEntitlement } = require("../relationship/relationshipReward.helper");

const mongoose = require("mongoose");
const EXTERNAL_GAME_TOKEN = "bdfhg45hjfgjh";

//fs
const fs = require("fs");

//config
const config = require("../../config");

//moment
const moment = require("moment");

const arrayShuffle = require("shuffle-array");
const { compressImage } = require("../../util/compressImage");

const { deleteFile, deleteFiles } = require("../../util/deleteFile");

const userFunction = async (user, data) => {
  user.name = data.name ? data.name : user.name;
  user.gender = data.gender ? data.gender : user.gender;
  user.age = data.age ? data.age : user.age;
  user.image = data.image === "" ? (data.gender.toLowerCase() === "female" ? `${config.baseURL}storage/female.png` : `${config.baseURL}storage/male.png`) : data.image;
  user.country = data.country;
  user.ip = data.ip;
  user.identity = data.identity;
  user.loginType = data.loginType;
  user.username = data.username ? data.username.trim() : user.username;
  user.email = data.email;
  user.fcmToken = data.fcmToken;
  user.lastLogin = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

  await user.save();
  return user;
};

const checkSvga = async (userId, res) => {
  try {
    console.log("check SVGA", Date.now());

    const user = await User.findById(userId);
    if (!user) return user;

    if (user.isVIP) {
      return user;
    }

    let purchase;
    if (user.liveJoinSvga) {
      const selectedSvga = await Svga.findById(user.liveJoinSvga).select("rewardManaged");
      if (selectedSvga?.rewardManaged) {
        purchase = await findActiveRewardEntitlement(user._id, "svga", user.liveJoinSvga);
      } else {
        purchase = await Purchase.exists({
          userId: user._id,
          svga: user.liveJoinSvga,
        });
      }

      if (!purchase) {
        user.liveJoinSvga = null;
      }
    }

    if (user.avatarFrame) {
      const selectedFrame = await Frame.findById(user.avatarFrame).select("rewardManaged");
      if (selectedFrame?.rewardManaged) {
        purchase = await findActiveRewardEntitlement(user._id, "frame", user.avatarFrame);
      } else {
        purchase = await Purchase.exists({
          userId: user._id,
          frame: user.avatarFrame,
        });
      }

      if (!purchase) {
        user.avatarFrame = null;
        user.avatarFrameImage = "";
      }
    }

    await user.save();
    return user;
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error });
  }
};

const recalculateUserLevel = async (userId) => {
  try {
    const [user, levels] = await Promise.all([
      User.findById(userId).lean(),
      Level.find().sort({ coin: 1 }).lean(),
    ]);
    if (!user) return user;

    let matchedLevel = levels[0]?._id || null;
    for (const data of levels) {
      if ((user.spentCoin || 0) >= data.coin) {
        matchedLevel = data._id;
      }
    }

    return await User.findByIdAndUpdate(
      userId,
      { $set: { level: matchedLevel } },
      { new: true }
    ).populate("level liveJoinSvga avatarFrame");
  } catch (error) {
    console.log(error);
    return null;
  }
};

const updateLevel = async (userId, res) => {
  try {
    const user_ = await recalculateUserLevel(userId);
    if (!user_) return user_;
    return user_;
  } catch (error) {
    console.log(error);
    if (res) {
      return res.status(500).json({ status: false, error: error.message || "Server Error" });
    }
    return null;
  }
};

exports.recalculateUserLevel = recalculateUserLevel;

//get users list
exports.index = async (req, res) => {
  try {
    const start = req.query.start ? parseInt(req.query.start) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;

    let matchQuery = {};
    if (req.query.search != "ALL") {
      matchQuery = {
        $or: [
          { username: { $regex: req.query.search, $options: "i" } },
          { name: { $regex: req.query.search, $options: "i" } },
          { gender: { $regex: req.query.search, $options: "i" } },
          { country: { $regex: req.query.search, $options: "i" } },
          { searchUniqueId: { $regex: req.query.search, $options: "i" } },
        ],
      };
    }

    // let query;
    // if (req.query.type === "Fake") {
    //   query = {
    //     isFake: true,
    //   };
    // } else {
    //   query = {
    //     isFake: false,
    //   };
    // }

    let dateFilterQuery = {};
    if (req.query.startDate !== "ALL" && req.query.endDate !== "ALL") {
      const parseDate = (dateString) => {
        const [year, month, day] = dateString.split(/[-/]/).map(Number);
        return new Date(Date.UTC(year, month - 1, day));
      };

      const sDate = parseDate(req.query.startDate);
      const eDate = parseDate(req.query.endDate);

      dateFilterQuery = {
        analyticDate: {
          $gte: sDate,
          $lte: eDate,
        },
      };
    }

    const user = await User.aggregate([
      /* ───────── existing stages – unchanged ───────── */
      { $addFields: { searchUniqueId: { $toString: "$uniqueId" } } },
      { $match: { ...matchQuery, isFake: false } },
      {
        $addFields: {
          analyticDate: {
            $toDate: { $arrayElemAt: [{ $split: ["$analyticDate", ", "] }, 0] },
          },
        },
      },
      { $match: dateFilterQuery },
    
      /* level POPULATE (unchanged) */
      {
        $lookup: {
          from: "levels",
          localField: "level",
          foreignField: "_id",
          as: "level",
        },
      },
      { $unwind: { path: "$level", preserveNullAndEmptyArrays: true } },
    
      /* ────────────────────────────────────────────────
         NEW ► populate the badges array (many-to-many)
         ──────────────────────────────────────────────── */
      {
        /* grab the full badge docs whose _id appears
           inside any element of   badges[].badge */
        $lookup: {
          from: "badges",
          localField: "badges.badge",
          foreignField: "_id",
          as: "badgesPop",
        },
      },
      {
        /* rebuild badges so each entry contains the full
           badge object + its assignedAt timestamp          */
        $addFields: {
          badges: {
            $map: {
              input: "$badges",
              as:    "b",
              in: {
                assignedAt: "$$b.assignedAt",
                badge: {
                  /* first element of badgesPop having same _id */
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$badgesPop",
                        as:   "p",
                        cond: { $eq: ["$$p._id", "$$b.badge"] },
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      },
      { $project: { badgesPop: 0 } },              // drop helper field
        /* ────────── NEW: populate assigned exclusive frame ────────── */
// ────────── NEW: populate assigned exclusive frame ──────────
{
  $lookup: {
    from: "tags",
    localField: "tags.tag",
    foreignField: "_id",
    as: "tagsPop",
  }
},
{
  $addFields: {
    tags: {
      $map: {
        input: "$tags",
        as: "t",
        in: {
          assignedAt: "$$t.assignedAt",
          tag: {
            $arrayElemAt: [
              {
                $filter: {
                  input: "$tagsPop",
                  as: "tp",
                  cond: { $eq: ["$$tp._id", "$$t.tag"] }
                }
              },
              0
            ]
          }
        }
      }
    }
  }
},
{
  $project: { tagsPop: 0 }
},
{
  $lookup: {
    from: "avatarframes",
    let: { uid: "$_id" },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [
              { $eq: ["$exclusive",   true]    }, // still must be exclusive
              { $in: ["$$uid",        "$exclusiveFor"] },
              { $eq: ["$isDelete",    false]   } // NEW: exclude deleted frames
            ]
          }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          image: 1,
          diamond: 1,
          validationTag: 1
        }
      }
    ],
    as: "assignedFrameArr"
  }
},
{
  $addFields: {
    assignedFrames: "$assignedFrameArr" 
  }
},
  { $project: { assignedFrameArr: 0 } },
    
      /* sort & facet (unchanged) */
      { $sort: { analyticDate: -1 } },
      {
        $facet: {
          user: [
            { $skip: (start - 1) * limit },
            { $limit: limit },
          ],
          gender: [
            { $group: { _id: { $toLower: "$gender" }, gender: { $sum: 1 } } },
          ],
          pageInfo: [
            { $group: { _id: null, totalRecord: { $sum: 1 } } },
          ],
          onlineUsersCount: [
            { $match: { isOnline: true } },
            { $group: { _id: null, count: { $sum: 1 } } },
          ],
        },
      },
    ]);
    

    if (!user) {
      return res.status(200).json({ status: false, message: "Data not found!" });
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      total: user[0].pageInfo.length > 0 ? user[0].pageInfo[0].totalRecord : 0,
      activeUser: user[0].onlineUsersCount.length > 0 ? user[0].onlineUsersCount[0].count : 0,
      maleFemale: user[0].gender,
      user: user[0].user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//get type wise fake data
exports.getFakeData = async (req, res) => {
  try {
    const start = req.query.start ? parseInt(req.query.start) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;

    let matchQuery = {};
    if (req.query.search != "ALL") {
      matchQuery = {
        $or: [
          { username: { $regex: req.query.search, $options: "i" } },
          { name: { $regex: req.query.search, $options: "i" } },
          { gender: { $regex: req.query.search, $options: "i" } },
          { country: { $regex: req.query.search, $options: "i" } },
        ],
      };
    }

    let dateFilterQuery = {};

    if (req.query.startDate !== "ALL" && req.query.endDate !== "ALL") {
      sDate = req.query.startDate + "T00:00:00.000Z";
      eDate = req.query.endDate + "T00:00:00.000Z";

      dateFilterQuery = {
        analyticDate: {
          $gte: new Date(sDate),
          $lte: new Date(eDate),
        },
      };
    }

    if (req.query.fakeDataType === "fakeLiveVideo") {
      const [totalRecord, user] = await Promise.all([
        User.countDocuments({
          ...matchQuery,
          isFake: true,
          fakeDataType: 0,
        }),
        User.aggregate([
          {
            $match: { ...matchQuery, isFake: true, fakeDataType: 0 },
          },
          {
            $addFields: {
              analyticDate: {
                $toDate: {
                  $arrayElemAt: [{ $split: ["$analyticDate", ", "] }, 0],
                },
              },
            },
          },
          {
            $match: dateFilterQuery,
          },
          {
            $lookup: {
              from: "levels",
              localField: "level",
              foreignField: "_id",
              as: "level",
            },
          },
          {
            $unwind: {
              path: "$level",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $sort: { analyticDate: -1 },
          },
          { $skip: (start - 1) * limit }, //how many records you want to skip
          { $limit: limit },
        ]),
      ]);

      return res.status(200).json({
        status: true,
        message: "Success",
        total: totalRecord,
        user: user,
      });
    } else if (req.query.fakeDataType === "fakePkLiveVideo") {
      const [totalRecord, user] = await Promise.all([
        User.countDocuments({
          ...matchQuery,
          isFake: true,
          fakeDataType: 1,
        }),
        User.aggregate([
          {
            $match: { ...matchQuery, isFake: true, fakeDataType: 1 },
          },
          {
            $addFields: {
              analyticDate: {
                $toDate: {
                  $arrayElemAt: [{ $split: ["$analyticDate", ", "] }, 0],
                },
              },
            },
          },
          {
            $match: dateFilterQuery,
          },
          {
            $lookup: {
              from: "levels",
              localField: "level",
              foreignField: "_id",
              as: "level",
            },
          },
          {
            $unwind: {
              path: "$level",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $sort: { analyticDate: -1 },
          },
          { $skip: (start - 1) * limit }, //how many records you want to skip
          { $limit: limit },
        ]),
      ]);
      return res.status(200).json({
        status: true,
        message: "Success",
        total: totalRecord,
        user: user,
      });
    } else if (req.query.fakeDataType === "fakeAudioLive") {
      const [totalRecord, user] = await Promise.all([
        User.countDocuments({
          ...matchQuery,
          isFake: true,
          fakeDataType: 2,
        }),
        User.aggregate([
          {
            $match: { ...matchQuery, isFake: true, fakeDataType: 2 },
          },
          {
            $addFields: {
              analyticDate: {
                $toDate: {
                  $arrayElemAt: [{ $split: ["$analyticDate", ", "] }, 0],
                },
              },
            },
          },
          {
            $match: dateFilterQuery,
          },
          {
            $lookup: {
              from: "levels",
              localField: "level",
              foreignField: "_id",
              as: "level",
            },
          },
          {
            $unwind: {
              path: "$level",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $sort: { analyticDate: -1 },
          },
          { $skip: (start - 1) * limit }, //how many records you want to skip
          { $limit: limit },
        ]),
      ]);

      return res.status(200).json({
        status: true,
        message: "Success",
        total: totalRecord,
        user: user,
      });
    } else {
      return res.status(200).json({ status: false, message: "fakeDataType must be passed valid." });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//get popular user by its follower count
exports.getPopularUser = async (req, res) => {
  try {
    if (!req.query.userId) {
      return res.status(200).json({ status: false, message: "userId is required" });
    }

    const [user, followerIds] = await Promise.all([User.findById(req.query.userId), Follower.find({ fromUserId: req.query.userId }).distinct("toUserId")]);

    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const top_users = await User.find({ _id: { $nin: followerIds } })
      .sort({
        followers: -1,
      })
      .limit(10);

    return res.status(200).json({ status: true, message: "Success!!", top_users });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//user signup and login
exports.loginSignup = async (req, res) => {
  try {
    if (!req.body.identity || !req.body.email) return res.status(200).json({ status: false, message: "Oops ! Invalid details!!", user: {} });

    if (!settingJSON) {
      return res.status(200).json({ status: false, message: "Setting does not found." });
    }

    let userQuery, userNameExist, flag;
    // Check if user exists by email FIRST to link accounts even if Firebase UID (identity) changes
    userQuery = await User.findOne({
      email: req.body.email.trim(),
    }).populate("level liveJoinSvga avatarFrame");

    if (userQuery) {
      console.log("with email login / updating identity");

      if (userQuery.isBlock) {
        console.log("user is blocked in loginSignup:  ", userQuery.isBlock);
        return res.status(200).json({ status: false, message: "You are blocked by admin!" });
      }

      // Update identity with new Firebase UID
      userQuery.identity = req.body.identity || userQuery.identity;
      userQuery.fcmToken = req.body.fcmToken || userQuery.fcmToken;
      userQuery.lastLogin = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      await userQuery.save();

      const {
        resolveUserPortalRoles,
        portalRoleUserUpdate,
      } = require("../../util/resolveUserPortalRoles");
      const resolved = await resolveUserPortalRoles(userQuery._id);
      const roleUpdate = portalRoleUserUpdate(resolved);

      const data = {
        ...userQuery._doc,
        ...roleUpdate,
        isHost: userQuery.isHost !== false,
        enableToLive: userQuery.enableToLive !== false,
        svgaImage: userQuery?.liveJoinSvga?.image,
        isRegularUser: resolved.isRegularUser,
        portalRoles: resolved.roles,
        primaryManagementRole: resolved.primaryManagementRole,
      };

      return res.status(200).json({ status: true, message: "Success", user: data });
    }

    console.log("New user");

    [userNameExist, flag] = await Promise.all([
      User.exists({
        username: { $regex: new RegExp(`^${req.body.username}$`, "i") },
      }),
      Flag.findOne({ name: req.body?.country.trim() }),
    ]);

    if (req.body.username) {
      if (userNameExist) {
        return res.status(200).json({
          status: false,
          message: "Username already taken!",
          user: {},
        });
      }
    }

    const newUser = new User();
    const randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let referralCode = "";
    for (let i = 0; i < 8; i++) {
      referralCode += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
    }

    newUser.countryFlagImage = flag?.flag;
    newUser.referralCode = referralCode;
    newUser.analyticDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    newUser.diamond += settingJSON ? settingJSON.loginBonus : 0;

    var digits = Math.floor(Math.random() * 1005101) + 10000000;
    newUser.uniqueId = digits;

    const user = await userFunction(newUser, req.body);

    const user_ = await updateLevel(user._id);

    res.status(200).json({ status: true, message: "Success", user: user_ });

    if (settingJSON && settingJSON.loginBonus > 0) {
      const income = new Wallet();
      income.userId = user._id;
      income.diamond = settingJSON ? settingJSON.loginBonus : 0;
      income.type = 5;
      income.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      await income.save();
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Internal Server Error",
      user: {},
    });
  }
};

exports.updateFcmToken = async (req, res) => {
  try {
    const userId = String(req.body?.userId || "").trim();
    const fcmToken = String(req.body?.fcmToken || "").trim();

    if (!userId || !fcmToken) {
      return res.status(200).json({ status: false, message: "userId and fcmToken are required." });
    }

    const user = await User.findById(userId).populate("level liveJoinSvga avatarFrame");
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not exist.", user: {} });
    }

    if (user.isBlock) {
      return res.status(200).json({ status: false, message: "You are blocked by admin!" });
    }

    if (user.fcmToken !== fcmToken) {
      user.fcmToken = fcmToken;
      await user.save();
    }

    return res.status(200).json({ status: true, message: "FCM token updated successfully." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// Rewrites a stored portal login URL so its origin always matches the currently
// configured portal base, while keeping the original path and query (?id=...).
// Returns "" for empty/invalid values so the app shows "link not available"
// instead of trying to load an unreachable address.
const rebasePortalUrl = (storedUrl, configuredBase) => {
  const raw = (storedUrl || "").trim();
  if (!raw || raw.toLowerCase() === "null" || raw.toLowerCase() === "undefined") {
    return "";
  }
  if (!configuredBase) return raw;

  try {
    const stored = new URL(raw);
    const base = new URL(configuredBase);
    if (stored.origin === base.origin) return raw;

    // Preserve the base path (e.g. "/") plus whatever path the record carried.
    const basePath = base.pathname.endsWith("/") ? base.pathname : `${base.pathname}/`;
    const storedPath = stored.pathname.replace(/^\/+/, "");
    return `${base.origin}${basePath}${storedPath}${stored.search}`;
  } catch (err) {
    // Not a parseable absolute URL — leave it untouched rather than guessing.
    return raw;
  }
};

//get profile of user who login
exports.getProfile = async (req, res) => {
  try {
    const user = await updateLevel(req.query.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!", user: {} });
    }

    if (user.isBlock) {
      console.log("user is blocked in get profile:  ", user.isBlock);
      return res.status(200).json({ status: false, message: "You are blocked by admin!" });
    }

    const {
      resolveUserPortalRoles,
      portalRoleUserUpdate,
    } = require("../../util/resolveUserPortalRoles");
    const resolved = await resolveUserPortalRoles(user._id);

    // Keep stored flags aligned with live role records so My Profile never
    // shows panels from stale booleans left after promotions.
    const roleUpdate = portalRoleUserUpdate(resolved);
    const needsSync =
      Boolean(user.isAgency) !== roleUpdate.isAgency ||
      Boolean(user.isHost) !== roleUpdate.isHost ||
      Boolean(user.isCoinSeller) !== roleUpdate.isCoinSeller ||
      Boolean(user.isBD) !== roleUpdate.isBD ||
      Boolean(user.isReseller) !== roleUpdate.isReseller ||
      Boolean(user.isSubAdmin) !== roleUpdate.isSubAdmin ||
      Boolean(user.isCountryManager) !== roleUpdate.isCountryManager;
    if (needsSync) {
      await User.updateOne({ _id: user._id }, { $set: roleUpdate });
    }

    let data = {
      ...user?._doc,
      ...roleUpdate,
      svgaImage: user?.liveJoinSvga?.image,
      // Portal URLs are stored in the DB at creation time, so records made on a
      // dev machine keep pointing at a LAN address (e.g. 192.168.x.x:5002) and
      // fail to load in the app's WebView. Rebase them onto the configured
      // portal host at read time so old records stay usable.
      agencyLoginString: rebasePortalUrl(
        roleUpdate.agencyLoginString || user?.agencyLoginString,
        config.AGENCY_PATH
      ),
      hostLoginString: rebasePortalUrl(
        roleUpdate.hostLoginString || user?.hostLoginString,
        config.HOST_PATH
      ),
      bdLoginString: rebasePortalUrl(
        roleUpdate.bdLoginString || user?.bdLoginString,
        config.BD_PATH
      ),
      coinSellerLoginString: rebasePortalUrl(
        roleUpdate.coinSellerLoginString || user?.coinSellerLoginString,
        config.COINSELLER_PATH
      ),
      resellerLoginString: rebasePortalUrl(
        roleUpdate.resellerLoginString || user?.resellerLoginString,
        config.RESELLER_PATH
      ),
      subAdminLoginString: rebasePortalUrl(
        roleUpdate.subAdminLoginString || user?.subAdminLoginString,
        config.PHONE_PANEL_PATH
      ),
      countryManagerLoginString: rebasePortalUrl(
        roleUpdate.countryManagerLoginString || user?.countryManagerLoginString,
        config.PHONE_PANEL_PATH
      ),
      userPanelLoginString: resolved.loginStrings.userPanelLoginString,
      isRegularUser: resolved.isRegularUser,
      portalRoles: resolved.roles,
      primaryManagementRole: resolved.primaryManagementRole,
    };

    return res.status(200).json({ status: true, message: "Success", user: data });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Server Error",
      user: "",
    });
  }
};

//update profile of user
exports.updateProfile = async (req, res) => {
  try {
    const [user, flag, userNameExist] = await Promise.all([
      User.findById(req.body.userId).populate("level liveJoinSvga avatarFrame"),
      Flag.findOne({ name: req.body?.country?.trim() }),
      User.exists({
        _id: { $ne: new mongoose.Types.ObjectId(req.body.userId) },
        username: { $regex: new RegExp(`^${req.body.username}$`, "i") },
      }),
    ]);

    if (!user) {
      deleteFiles(req.files);
      return res.status(200).json({
        status: false,
        message: "User does not Exist!",
        user: {},
      });
    }

    if (req.files && req.files.image) {
      var image_ = user.image.split("storage");
      if (image_[1] !== "/male.png" && image_[1] !== "/female.png") {
        if (fs.existsSync("storage" + image_[1])) {
          fs.unlinkSync("storage" + image_[1]);
        }
      }

      compressImage(req.files.image[0]);
      user.image = config.baseURL + req.files.image[0].path;
    }

    if (req.body?.username) {
      if (userNameExist) {
        return res.status(200).json({
          status: false,
          message: "Username already taken!",
          user: {},
        });
      }

      user.username = req.body.username.trim();
    }

    if (req.body.country) {
      user.country = req.body.country;
      if (flag) {
        user.countryFlagImage = flag.flag ? flag.flag : user.countryFlagImage;
      }
    }

    user.coverImage = req.files.coverImage ? config.baseURL + req.files.coverImage[0].path : user.coverImage;
    user.name = req.body.name;
    user.bankDetails = req.body.bankDetails ? req.body.bankDetails : user.bankDetails;
    user.bio = req.body.bio;
    user.gender = req.body.gender;
    user.age = req.body.age;
    await user.save();

    res.status(200).json({ status: true, message: "Success", user });

    const liveUser = await LiveUser.findOne({ liveUserId: user._id, audio: true });

    if (liveUser) {
      liveUser.name = user?.name;
      liveUser.image = user?.image;
      await liveUser.save();
    }
  } catch (error) {
    deleteFiles(req.files);
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Server Error",
      user: {},
    });
  }
};

//get all countries and flags
exports.getCountries = async (req, res) => {
  try {
    const flags = await Flag.find().sort({ name: 1 });
    return res.status(200).json({ status: true, message: "Success", countries: flags });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//get user profile of post[feed]
exports.getProfileUser = async (req, res) => {
  try {
    let query;
    if (req.body.profileUserId) {
      query = {
        _id: req.body.profileUserId,
      };
    } else {
      query = {
        username: req.body.username,
      };
    }

    const [user, profileUser] = await Promise.all([
      User.findById(req.body.userId),
      User.findOne({ ...query })
        .populate("level")
        .select("name username gender age image country uniqueId bio followers following video post level isVIP coverImage loginType avatarFrameImage countryFlagImage isAgency isHost isCoinSeller"),
    ]);

    if (!user) return res.status(200).json({ status: false, message: "User does not Exist!" });

    if (!profileUser) return res.status(200).json({ status: false, message: "User does not Exist!" });

    var isFollow = false;
    const isFollowExist = await Follower.exists({
      fromUserId: user._id,
      toUserId: profileUser._id,
    });

    if (isFollowExist) {
      isFollow = true;
    }

    return res.status(200).json({
      status: true,
      message: "Success",
      user: { ...profileUser._doc, userId: profileUser._id, isFollow },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//search user by name and username
exports.search = async (req, res) => {
  try {
    const [user, response] = await Promise.all([
      User.findById(req.body.userId),
      User.aggregate([
        {
          $match: {
            $and: [
              { _id: { $ne: new mongoose.Types.ObjectId(req.body.userId) } },
              { isBlock: false },
              { gender: { $ne: "" } },
              {
                $or: [{ name: { $regex: req.body.value, $options: "i" } }, { username: { $regex: req.body.value, $options: "i" } }],
              },
            ],
          },
        },
        {
          $lookup: {
            from: "followers",
            let: { toUserIds: "$_id" },
            as: "isFollow",
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$toUserId", "$$toUserIds"] },
                      {
                        $eq: ["$fromUserId", new mongoose.Types.ObjectId(req.body.userId)],
                      },
                    ],
                  },
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: "levels",
            localField: "level",
            foreignField: "_id",
            as: "level",
          },
        },
        {
          $unwind: {
            path: "$level",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $addFields: {
            isFollow: { $gt: [{ $size: "$isFollow" }, 0] },
          },
        },
        {
          $project: {
            _id: 1,
            userId: "$_id",
            name: 1,
            username: 1,
            gender: 1,
            age: 1,
            image: 1,
            country: 1,
            bio: 1,
            followers: 1,
            following: 1,
            video: 1,
            post: 1,
            level: 1,
            isVIP: 1,
            isFollow: 1,
          },
        },
        { $skip: req.body.start ? parseInt(req.body.start) : 0 },
        { $limit: req.body.limit ? parseInt(req.body.limit) : 20 },
      ]),
    ]);

    if (!user) return res.status(200).json({ status: false, message: "User does not Exist!" });

    return res.status(200).json({ status: true, message: "Success!!", user: response });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.coinAdd = async (req, res) => {
  try {
    if (!req.query.userId || !req.query.coin) {
      return res.status(200).json({ status: false, message: "Invalid details !!" });
    }

    const user = await User.findOne({ _id: req.query.userId });
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not found !!" });
    }

    user.diamond += parseInt(req.query.coin);

    const wallet = new Wallet();
    wallet.type = 9;
    wallet.userId = user._id;
    wallet.diamond = parseInt(req.query.coin);
    wallet.isIncome = true;
    wallet.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

    await Promise.all([user.save(), wallet.save()]);

    return res.status(200).json({ status: true, message: "Success!!", user });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//check referral code is valid and add referral bonus
exports.referralCode = async (req, res) => {
  try {
    if (!req.body.userId || !req.body.referralCode) return res.status(200).json({ status: false, message: "Invalid Details!!", user: {} });

    const [user, referralCodeUser] = await Promise.all([User.findById(req.body.userId).populate("level liveJoinSvga avatarFrame"), User.findOne({ referralCode: req.body.referralCode })]);

    if (!settingJSON) {
      return res.status(200).json({ status: false, message: "Setting does not found." });
    }

    if (!user) return res.status(200).json({ status: false, message: "User does not Exist!!", user: {} });

    if (user.referralCode === req.body.referralCode.trim())
      return res.status(200).json({
        status: false,
        message: "You can't use your own Referral Code!",
        user: {},
      });

    if (!referralCodeUser)
      return res.status(200).json({
        status: false,
        message: "Referral Code is not Exist!!",
        user: {},
      });

    if (!user.isReferral) {
      user.isReferral = true;
      user.diamond += settingJSON ? settingJSON.referralBonus : 0;

      referralCodeUser.rCoin += settingJSON ? settingJSON.referralBonus : 0;
      referralCodeUser.referralCount += 1;

      let walletData = [
        {
          userId: referralCodeUser._id,
          rCoin: settingJSON ? settingJSON.referralBonus : 0,
          type: 6,
          otherUserId: user._id,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        },
        {
          userId: user._id,
          diamond: settingJSON ? settingJSON.referralBonus : 0,
          type: 6,
          otherUserId: referralCodeUser._id,
          date: new Date().toLocaleString("en-US", {
            timeZone: "Asia/Kolkata",
          }),
        },
      ];

      await Promise.all([user.save(), referralCodeUser.save(), Wallet.insertMany(walletData)]);

      return res.status(200).json({ status: true, message: "Success", user });
    }

    return res.status(200).json({
      status: false,
      message: "User already used a Referral Code!",
      user: {},
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//block unblock user
exports.blockUnblock = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(200).json({ status: false, message: "User does not Exist!" });

    if (user.isDemo) {
      return res.status(200).json({ status: false, message: "This is demo user , can't block!!" });
    }
    user.isBlock = !user.isBlock;
    await user.save();

    return res.status(200).json({ status: true, message: "Success!!", user });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//online the user
exports.userIsOnline = async (req, res) => {
  try {
    const user = await User.findById(req.body.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    user.isOnline = true;
    user.isBusy = false;
    await user.save();

    return res.status(200).json({ status: true, message: "Success!!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//offline the user
exports.offlineUser = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (user) {
      user.isOnline = false;
      user.isBusy = false;
      user.token = null;
      user.channel = null;
      await user.save();

      const liveUser = await LiveUser.find({ liveUserId: user._id });
      for (let index = 0; index < liveUser.length; index++) {
        const element = liveUser[index];
        if (element) {
          if (element.audio) {
            element.isHostExists = false;
            await element.save();
          } else {
            await element.deleteOne();
          }
        }
      }
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//get random match for call
exports.randomMatch = async (req, res) => {
  try {
    let gender, fakeUser;
    if (req.query.type) {
      const typeLower = req.query.type.toLowerCase();
      if (typeLower === "male" || typeLower === "female") {
        gender = new RegExp(`^${typeLower}$`, "i");
      }
    }

    const [user, UserData, users] = await Promise.all([
      User.findById(req.query.userId),
      User.find({
        isFake: true,
        ...(gender && { gender }),
      })
        .populate("level")
        .select("name username gender age image country bio followers following video isFake post level isVIP loginType avatarFrameImage countryFlagImage link"),
      User.find({
        _id: { $ne: req.query.userId },
        isOnline: true,
        isBusy: false,
        isFake: false,
        ...(gender && { gender }),
      })
        .populate("level")
        .select("name username gender age image country bio followers following video isFake post level isVIP loginType avatarFrameImage countryFlagImage link"),
    ]);

    if (!user) return res.status(200).json({ status: false, message: "User does not Exist!" });

    if (!settingJSON) {
      return res.status(200).json({ status: false, message: "Setting does not found." });
    }

    if (settingJSON.isFake) {
      fakeUser = await arrayShuffle(UserData);
    }

    const shuffleUser = await arrayShuffle(users);
    let userResult =
      shuffleUser.length > 0
        ? {
            ...shuffleUser[0]._doc,
            userId: shuffleUser[0]._id,
            isFake: shuffleUser[0].isFake,
          }
        : settingJSON.isFake
        ? {
            ...fakeUser[0]?._doc,
            userId: fakeUser[0]?._id,
            isFake: fakeUser[0]?.isFake,
          }
        : {};

    return res.status(200).json({
      status: userResult.userId ? true : false,
      message: userResult.userId ? "Success!" : "No one is Match!",
      user: userResult,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//admin add or less the rCoin or diamond of user through admin
exports.addLessRcoinDiamond = async (req, res) => {
  try {
    const user = await User.findById(req.body.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    if ((req.body.rCoin && parseInt(req.body.rCoin) === user.rCoin) || (req.body.diamond && parseInt(req.body.diamond) === user.diamond)) {
      return res.status(200).json({ status: true, message: "Success", user });
    }

    const wallet = new Wallet();

    if (!Number.isNaN(Number(req.body.rCoin))) {
      if (user.rCoin > Number(req.body.rCoin)) {
        wallet.isIncome = false;
        wallet.rCoin = user.rCoin - Number(req.body.rCoin);
      } else {
        wallet.isIncome = true;
        wallet.rCoin = Number(req.body.rCoin) - user.rCoin;
      }
      user.rCoin = Number(req.body.rCoin);
    }

    if (!Number.isNaN(Number(req.body.diamond))) {
      if (user.diamond > Number(req.body.diamond)) {
        wallet.isIncome = false;
        wallet.diamond = user.diamond - Number(req.body.diamond);
      } else {
        wallet.isIncome = true;
        wallet.diamond = Number(req.body.diamond) - user.diamond;
      }

      user.diamond = Number(req.body.diamond);
    }

    wallet.userId = user._id;
    wallet.type = 8;
    wallet.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

    await Promise.all([user.save(), wallet.save()]);

    return res.status(200).json({ status: true, message: "Success", user });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.relationshipInviteCharge = async (req, res) => {
  try {
    const { userId, relationType, paymentType, amount, slotIndex } = req.body;

    if (!userId) {
      return res.status(200).json({ status: false, message: "userId is required" });
    }

    const normalizedRelationType = String(relationType || "").trim().toLowerCase();
    const normalizedPaymentType = String(paymentType || "").trim().toLowerCase();

    if (!["cp", "friend"].includes(normalizedRelationType)) {
      return res.status(200).json({ status: false, message: "relationType must be cp or friend" });
    }

    if (!["coin", "diamond"].includes(normalizedPaymentType)) {
      return res.status(200).json({ status: false, message: "paymentType must be coin or diamond" });
    }

    const liveSetting = global.settingJSON || (typeof settingJSON !== "undefined" ? settingJSON : null);
    if (!liveSetting) {
      return res.status(200).json({ status: false, message: "Setting does not found." });
    }

    const expectedAmount =
      normalizedRelationType === "cp"
        ? normalizedPaymentType === "coin"
          ? Number(liveSetting.cpInviteCoin || 0)
          : Number(liveSetting.cpInviteDiamond || 0)
        : normalizedPaymentType === "coin"
        ? Number(liveSetting.friendInviteCoin || 0)
        : Number(liveSetting.friendInviteDiamond || 0);

    const requestedAmount = Number(amount);
    if (Number.isFinite(requestedAmount) && requestedAmount >= 0 && requestedAmount !== expectedAmount) {
      return res.status(200).json({
        status: false,
        message: "Invite cost has changed. Please refresh and try again.",
        expectedAmount,
      });
    }

    const user = await User.findById(userId).populate("level liveJoinSvga avatarFrame");
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    if (expectedAmount <= 0) {
      return res.status(200).json({
        status: true,
        message: "Invite is free",
        user,
        chargedAmount: 0,
        paymentType: normalizedPaymentType,
      });
    }

    const wallet = new Wallet({
      userId: user._id,
      type: 21,
      isIncome: false,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    if (normalizedPaymentType === "coin") {
      const currentCoin = Number(user.rCoin || 0);
      if (currentCoin < expectedAmount) {
        return res.status(200).json({ status: false, message: "Insufficient Coin balance!" });
      }

      user.rCoin = currentCoin - expectedAmount;
      wallet.rCoin = expectedAmount;
    } else {
      const currentDiamond = Number(user.diamond || 0);
      if (currentDiamond < expectedAmount) {
        return res.status(200).json({ status: false, message: "Insufficient Diamond balance!" });
      }

      user.diamond = currentDiamond - expectedAmount;
      wallet.diamond = expectedAmount;
    }

    await Promise.all([user.save(), wallet.save()]);

    return res.status(200).json({
      status: true,
      message: "Relationship invite charged successfully",
      user,
      chargedAmount: expectedAmount,
      paymentType: normalizedPaymentType,
      relationType: normalizedRelationType,
      slotIndex: Number(slotIndex || 0),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//check user plan is expired or not
exports.checkPlan = async (req, res) => {
  try {
    const user = await User.findById(req.query.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not exist!!" });
    }

    if (user.plan.planStartDate !== null && user.plan.planId !== null) {
      const plan = await VIPPlan.findById(user.plan.planId);
      if (!plan) {
        return res.status(200).json({ status: false, message: "Plan does not exist!!" });
      }

      if (plan.validityType.toLowerCase() === "day") {
        const diffTime = moment(new Date()).diff(moment(new Date(user.plan.planStartDate)), "day");
        if (diffTime > plan.validity) {
          user.isVIP = false;
          user.isStealth = false;
          user.hideWallet = false;
          user.plan.planStartDate = null;
          user.plan.planId = null;
        }
      }
      if (plan.validityType.toLowerCase() === "month") {
        const diffTime = moment(new Date()).diff(moment(new Date(user.plan.planStartDate)), "month");
        if (diffTime >= plan.validity) {
          user.isVIP = false;
          user.isStealth = false;
          user.hideWallet = false;
          user.plan.planStartDate = null;
          user.plan.planId = null;
        }
      }
      if (plan.validityType.toLowerCase() === "year") {
        const diffTime = moment(new Date()).diff(moment(new Date(user.plan.planStartDate)), "year");
        if (diffTime >= plan.validity) {
          user.isVIP = false;
          user.isStealth = false;
          user.hideWallet = false;
          user.plan.planStartDate = null;
          user.plan.planId = null;
        }
      }
      await user.save();
    }

    if (user.liveJoinSvga || user.avatarFrame) {
      checkSvga(user._id);
    }

    return res.status(200).json({ status: true, message: "Success!!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error });
  }
};

exports.userUniqueId = async (req, res) => {
  try {
    const user = await User.find();

    user.map(async (res) => {
      var digits = Math.floor(Math.random() * 1005101) + 10000000;
      res.uniqueId = digits;
      await res.save();
    });

    return res.status(200).json({ status: true, message: "Success!!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//switch for enable diseble user live or not
exports.switchForEnableLiveUser = async (req, res) => {
  try {
    if (!req?.query?.userId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const user = await User.findById(req?.query?.userId);
    if (!user) {
      return res.status(200).send({ status: false, message: "user not exists" });
    }

    user.enableToLive = !user.enableToLive;
    await user.save();

    return res.status(200).send({ status: true, message: "success!!", user });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//switch for block the user for game
exports.switchForGameBlock = async (req, res) => {
  try {
    if (!req?.query?.userId) {
      return res.status(200).send({ status: false, message: "Invalid details" });
    }

    const user = await User.findById(req?.query?.userId);
    if (!user) {
      return res.status(200).send({ status: false, message: "user not exists" });
    }

    user.gameBlock = !user.gameBlock;
    await user.save();

    return res.status(200).send({ status: true, message: "success!!", user });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: false, message: "Internal server error" });
  }
};

//add fake user for admin
exports.AddFakeUser = async (req, res) => {
  try {
    if (!req.query.fakeDataType) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "fakeDataType must be requried." });
    }

    const [userNameExist, flag, level] = await Promise.all([
      User.findOne({ username: { $regex: new RegExp(`^${req.body.username}$`, "i") } }),
      Flag.findOne({ name: req.body?.country?.trim() }),
      Level.find({}).sort({ coin: 1 }),
    ]);

    if (userNameExist) {
      deleteFiles(req.files);
      return res.status(200).json({
        status: false,
        message: "Username already taken!",
        user: {},
      });
    }

    const user = new User();

    const randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let referralCode = "";
    for (let i = 0; i < 8; i++) {
      referralCode += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
    }
    user.referralCode = referralCode;
    user.name = req.body.name;
    user.gender = req.body.gender;
    user.age = req.body.age;

    if (req.query.fakeDataType == 0) {
      if (req.body.imageType == 0) {
        user.image = req.body.image ? req.body.image : null;
        user.imageType = req.body.imageType;
      }

      if (req.body.imageType == 1) {
        user.image = req.files.image ? config.baseURL + req.files.image[0].path : null;
        user.imageType = req.body.imageType;
      }

      if (req.body.linkType == 0) {
        user.link = req.body.link ? req.body.link : null;
        user.linkType = req.body.linkType;
      }

      if (req.body.linkType == 1) {
        user.link = req.files.link ? config.baseURL + req.files.link[0].path : null;
        user.linkType = req.body.linkType;
      }

      user.fakeDataType = 0;
    } else if (req.query.fakeDataType == 1) {
      if (req.body.imageType == 0) {
        user.image = req.body.image ? req.body.image : null;
        user.imageType = req.body.imageType;
      }

      if (req.body.imageType == 1) {
        user.imageType = req.body.imageType;

        if (req?.files?.pkImageArray) {
          const pkImageArrayData = [];

          await req?.files?.pkImageArray.map(async (data) => {
            await pkImageArrayData.push(config.baseURL + data.path);
          });

          user.pkImageArray = pkImageArrayData;
        }
      }

      if (req.body.linkType == 0) {
        user.link = req.body.link ? req.body.link : null;
        user.linkType = req.body.linkType;
      }

      if (req.body.linkType == 1) {
        console.log("linkType 1");

        user.linkType = req.body.linkType;

        if (req?.files?.pkVideoArray) {
          const pkVideoArrayData = [];

          await req?.files?.pkVideoArray.map(async (data) => {
            await pkVideoArrayData.push(config.baseURL + data.path);
          });

          user.pkVideoArray = pkVideoArrayData;
        }
      }

      user.fakeDataType = 1;
    } else if (req.query.fakeDataType == 2) {
      if (req.body.imageType == 0) {
        user.image = req.body.image ? req.body.image : null;
        user.imageType = req.body.imageType;
      }

      if (req.body.imageType == 1) {
        user.image = req.files.image ? config.baseURL + req.files.image[0].path : null;
        user.imageType = req.body.imageType;
      }

      user.roomName = req?.body?.roomName ? req?.body?.roomName.trim() : user.roomName;
      user.roomWelcome = req?.body?.roomWelcome ? req?.body?.roomWelcome.trim() : user.roomWelcome;
      user.roomImage = req.files.roomImage ? config?.baseURL + req.files.roomImage[0].path : user.roomImage;

      user.fakeDataType = 2;
    } else {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "fakeDataType must be passed valid." });
    }

    user.bio = req.body.bio ? req.body.bio : null;
    user.country = req.body.country;
    user.countryFlagImage = flag?.flag;
    user.ip = req.body.ip ? req.body.ip : null;
    user.identity = req.body.identity ? req.body.identity : null;
    user.loginType = 3;
    user.analyticDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    user.username = req.body.username.trim();
    user.email = req.body.email;
    user.level = level.length && level[0]?._id;
    user.isFake = true;
    await user.save();

    return res.status(200).send({
      status: true,
      message: "Success",
      user,
    });
  } catch (error) {
    deleteFiles(req.files);
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//update fake user for admin
exports.updateFakeUser = async (req, res) => {
  try {
    const [user, userNameExist, flag, level] = await Promise.all([
      User.findOne({ _id: req.query.userId, isFake: true }),
      User.exists({
        _id: { $ne: new mongoose.Types.ObjectId(req.query.userId) },
        username: { $regex: new RegExp(`^${req.body?.username}$`, "i") },
      }),
      Flag.findOne({ name: req.body?.country?.trim() }),
      Level.find({}).sort({ coin: 1 }),
    ]);

    if (!user) {
      deleteFiles(req.files);
      return res.status(200).json({
        status: false,
        message: "user dose not found.",
        user: {},
      });
    }

    if (userNameExist) {
      deleteFiles(req.files);
      return res.status(200).json({
        status: false,
        message: "Username Already Exists !!.",
        user: {},
      });
    }

    user.analyticDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    user.name = req.body.name ? req.body.name : user.name;
    user.gender = req.body.gender ? req.body.gender : user.gender;
    user.age = req.body.age ? req.body.age : user.age;
    user.bio = req.body.bio ? req.body.bio : user.bio;

    if ((req.body.image && req.body.imageType == 0) || (req.files.image && req.body.imageType == 1)) {
      if (user.imageType == 1) {
        var image_ = user.image?.split("storage");
        if (image_) {
          if (fs.existsSync("storage" + image_[1])) {
            fs.unlinkSync("storage" + image_[1]);
          }
        }
      }

      if (req.body.imageType == 0) {
        user.image = req.body?.image;
      } else {
        user.image = config.baseURL + req.files?.image[0].path;
      }

      user.imageType = req.body.imageType;
    }

    if ((req.body.link && req.body.linkType == 0) || (req.files.link && req.body.linkType == 1)) {
      if (user.linkType == 1) {
        var link_ = user.link?.split("storage");
        if (link_) {
          if (fs.existsSync("storage" + link_[1])) {
            fs.unlinkSync("storage" + link_[1]);
          }
        }
      }

      if (req.body.linkType == 0) {
        user.link = req.body?.link;
      } else {
        user.link = config.baseURL + req.files?.link[0].path;
      }

      user.linkType = req.body.linkType;
    }

    if (req.query.fakeDataType == 1) {
      if (req?.files?.pkVideoArray) {
        //for delete existing pkVideoArray
        if (user.pkVideoArray.length > 0) {
          for (var i = 0; i < user.pkVideoArray.length; i++) {
            const pkVideoArray = user.pkVideoArray[i].split("storage");
            if (pkVideoArray) {
              if (fs.existsSync("storage" + pkVideoArray[1])) {
                fs.unlinkSync("storage" + pkVideoArray[1]);
              }
            }
          }
        }

        var pkVideoArrayData = [];

        await req?.files?.pkVideoArray.map(async (data) => {
          await pkVideoArrayData.push(config.baseURL + data.path);
        });

        user.pkVideoArray = pkVideoArrayData;
      }

      if (req?.files?.pkImageArray) {
        //for delete existing pkImageArray
        if (user.pkImageArray.length > 0) {
          for (var i = 0; i < user.pkImageArray.length; i++) {
            const pkImageArray = user.pkImageArray[i].split("storage");
            if (pkImageArray) {
              if (fs.existsSync("storage" + pkImageArray[1])) {
                fs.unlinkSync("storage" + pkImageArray[1]);
              }
            }
          }
        }

        var pkImageArrayData = [];

        await req?.files?.pkImageArray.map(async (data) => {
          await pkImageArrayData.push(config.baseURL + data.path);
        });

        user.pkImageArray = pkImageArrayData;
      }
    }

    if (req.body.country) {
      user.country = req.body.country;
      user.countryFlagImage = flag?.flag;
    }

    user.username = req.body.username ? req.body.username.trim() : user.username;
    user.email = req.body.email ? req.body.email.trim() : user.email;

    user.roomName = req?.body?.roomName ? req?.body?.roomName.trim() : user.roomName;
    user.roomWelcome = req?.body?.roomWelcome ? req?.body?.roomWelcome.trim() : user.roomWelcome;

    if (req.files.roomImage) {
      const roomImage = user?.roomImage?.split("storage");
      if (roomImage) {
        if (fs.existsSync("storage" + roomImage[1])) {
          fs.unlinkSync("storage" + roomImage[1]);
        }
      }

      user.roomImage = req.files.roomImage ? config?.baseURL + req.files.roomImage[0].path : user.roomImage;
    }

    await user.save();

    return res.status(200).send({
      status: true,
      message: "Success",
      user,
    });
  } catch (error) {
    deleteFiles(req.files);
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

//get all users with only uniqueId (for create coinSeller dropdown)
exports.getUsersUniqueId = async (req, res) => {
  try {
    const start = req.query.start ? parseInt(req.query.start) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;

    if (req.query.search) {
      const users = await User.aggregate([
        { $addFields: { searchUniqueId: { $toString: "$uniqueId" } } },
        {
          $match: { isFake: false },
        },
        {
          $match: {
            searchUniqueId: { $regex: req.query.search, $options: "i" },
          },
        },
        {
          $project: {
            uniqueId: 1,
            image: 1,
          },
        },
      ]);

      return res.status(200).json({ status: true, message: "Success", data: users });
    } else {
      const users = await User.find({ isFake: false })
        .select("uniqueId image")
        .skip((start - 1) * limit)
        .limit(limit);

      return res.status(200).json({ status: true, message: "Success", data: users });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getUsersUniqueIdForAgency = async (req, res) => {
  try {
    if (req.query.search) {
      const users = await User.aggregate([
        { $addFields: { searchUniqueId: { $toString: "$uniqueId" } } },
        {
          $match: {
            searchUniqueId: { $regex: req.query.search, $options: "i" },
            isHost: false,
            isAgency: false,
          },
        },
        {
          $project: {
            uniqueId: 1,
            image: 1,
          },
        },
      ]);

      return res.status(200).json({ status: true, message: "Success", data: users });
    } else {
      const users = [];

      return res.status(200).json({ status: true, message: "Success", data: users });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Internal Server Error",
    });
  }
};


const Badge = require("../badge/badge.model");   // ⬅️  one-time import at top



exports.assignBadge = async (req, res) => {
  try {
    const { userId, badgeId, action = "add" } = req.body;   // add | remove | clear
    if (!userId) return res.status(200).json({ status:false, message:"userId is required" });

    const [user, badge] = await Promise.all([
      User.findById(userId),
      badgeId ? Badge.findById(badgeId) : null,
    ]);
    if (!user)   return res.status(200).json({ status:false, message:"User not found" });
    if (badgeId && !badge) return res.status(200).json({ status:false, message:"Badge not found" });

    /* clear EVERY badge */
    if (action === "clear") {
      user.badges = [];
      await user.save();
      return res.status(200).json({ status:true, message:"All badges cleared", user });
    }

    /* remove ONE badge */
    if (action === "remove") {
      user.badges = user.badges.filter((b) => b.badge.toString() !== badgeId);
      await user.save();
      return res.status(200).json({ status:true, message:"Badge removed", user });
    }

    /* add ONE badge (if not already assigned) */
    const exists = user.badges.some((b) => b.badge.toString() === badgeId);
    if (!exists) user.badges.push({ badge: badge._id });
    await user.save();

    return res.status(200).json({ status:true, message:"Success", user });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ status:false, error: err.message || "Server Error" });
  }
};



exports.getUserBadges = async (req, res) => {
  try {
    /* ① read the id no matter how it is sent */
    const uniqueId = req.query.uniqueId || req.params.uniqueId;

    if (!uniqueId)
      return res
        .status(200)
        .json({ status: false, message: "uniqueId is required" });

    /* ② search & populate the badges with name, image, description (and _id by default) */
    const user = await User.findOne({ uniqueId })
      .populate("badges.badge", "name image description")
      .select("badges");

    if (!user)
      return res
        .status(200)
        .json({ status: false, message: "User not found" });

    // ───────────────────────────────────────────────────────
    // sort in-place: oldest assignedAt first
    user.badges.sort((a, b) => {
      // ensure we compare Date objects
      const da = new Date(a.assignedAt);
      const db = new Date(b.assignedAt);
      return da - db;
    });
    // ───────────────────────────────────────────────────────

    return res.status(200).json({
      status: true,
      message: "Success",
      badges: user.badges, // now ordered oldest→newest
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ status: false, error: err.message || "Server Error" });
  }
};




const Tag = require("../tags/tag.model");

const findExternalGameUser = async (userid) => {
  if (!userid && userid !== 0) return null;

  const normalizedUserId = String(userid).trim();

  // Only treat a 24-char hex string as Mongo ObjectId.
  if (/^[a-fA-F0-9]{24}$/.test(normalizedUserId) && mongoose.Types.ObjectId.isValid(normalizedUserId)) {
    const objectIdUser = await User.findById(normalizedUserId);
    if (objectIdUser) return objectIdUser;
  }

  return User.findOne({
    $or: [
      { identity: normalizedUserId },
      { uniqueId: Number(userid) || -1 },
    ],
  });
};

const getExternalGameAuthError = (token) => {
  if (!token) return "token is required";
  if (String(token) !== EXTERNAL_GAME_TOKEN) return "invalid token";
  return null;
};

const buildExternalGameUserPayload = (user) => ({
  id: user._id,
  uniqueId: user.uniqueId,
  name: user.name,
  username: user.username,
  image: user.image,
  diamond: user.diamond,
  gameBlock: user.gameBlock,
  isBlock: user.isBlock,
});

exports.userIntegration = async (req, res) => {
  try {
    const { token, userid, username, avater, balance } = req.body;

    const authError = getExternalGameAuthError(token);
    if (authError) {
      return res.status(200).json({ status: false, message: authError });
    }

    const user = await findExternalGameUser(userid);

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    if (user.isBlock || user.gameBlock) {
      return res.status(200).json({ status: false, message: "User is blocked for game access" });
    }

    return res.status(200).json({
      status: true,
      data: "successfull",
      user: buildExternalGameUserPayload(user),
    });
  } catch (error) {
    console.error("User Integration Error:", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getExternalGames = async (req, res) => {
  try {
    const apiBaseURL = config.baseURL.endsWith("/") ? config.baseURL.slice(0, -1) : config.baseURL;

    return res.status(200).json({
      status: true,
      data: [
        {
          id: 5,
          name: "Lucky Fruit",
          curl: "https://lucky-fruit.vercel.app",
          token: EXTERNAL_GAME_TOKEN,
          integration_mode: "api",
          games_api: "https://funint.site/api/games",
          user_integration_api: "https://funint.site/api/user-integration",
          wallet_api: `${apiBaseURL}/user/external-game/wallet`,
          verify_api: `${apiBaseURL}/user/external-game/verify`,
          history_api: `${apiBaseURL}/user/external-game/history`,
        }
      ]
    });
  } catch (error) {
    console.error("Get Games Error:", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.externalGameVerify = async (req, res) => {
  try {
    const { token, userid, username, avater, balance, transaction_id, game_id, game_name } = req.body;

    const authError = getExternalGameAuthError(token);
    if (authError) {
      return res.status(200).json({ status: false, message: authError });
    }

    const user = await findExternalGameUser(userid);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    if (user.isBlock || user.gameBlock) {
      return res.status(200).json({ status: false, message: "User is blocked for game access" });
    }

    const verifyTransactionId = transaction_id || `verify-${user.uniqueId}-${Date.now()}`;
    await ExternalGameTransaction.create({
      userId: user._id,
      uniqueId: user.uniqueId,
      transactionId: verifyTransactionId,
      token: String(token),
      gameId: game_id ? String(game_id) : "",
      gameName: game_name || "Lucky Fruit",
      action: "VERIFY",
      amount: 0,
      beforeBalance: user.diamond,
      afterBalance: user.diamond,
      detail: "External game verify",
      providerRequest: { userid, username, avater, balance },
      providerResponse: { status: true },
    });

    return res.status(200).json({
      status: true,
      message: "User verified successfully",
      data: {
        userid: user.uniqueId,
        name: user.name,
        username: user.username,
        avatar: user.image,
        balance: user.diamond,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(200).json({ status: true, message: "Duplicate verify ignored" });
    }
    console.error("External Game Verify Error:", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.externalGameWallet = async (req, res) => {
  try {
    const {
      token,
      userid,
      amount = 0,
      action,
      transaction_id,
      game_id = "",
      game_name = "Lucky Fruit",
      detail = "",
    } = req.body;

    const authError = getExternalGameAuthError(token);
    if (authError) {
      return res.status(200).json({ status: false, message: authError });
    }

    if (!userid) {
      return res.status(200).json({ status: false, message: "userid is required" });
    }

    if (!transaction_id) {
      return res.status(200).json({ status: false, message: "transaction_id is required" });
    }

    const normalizedAction = String(action || "").trim().toUpperCase();
    if (!["BET", "WIN", "ROLLBACK"].includes(normalizedAction)) {
      return res.status(200).json({ status: false, message: "action must be BET, WIN or ROLLBACK" });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(200).json({ status: false, message: "amount must be greater than 0" });
    }

    const duplicate = await ExternalGameTransaction.findOne({ transactionId: String(transaction_id) });
    if (duplicate) {
      return res.status(200).json({
        status: true,
        message: "Duplicate transaction ignored",
        data: {
          balance: duplicate.afterBalance,
          transaction_id: duplicate.transactionId,
          action: duplicate.action,
        },
      });
    }

    const user = await findExternalGameUser(userid);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    if (user.isBlock || user.gameBlock) {
      return res.status(200).json({ status: false, message: "User is blocked for game access" });
    }

    const beforeBalance = Number(user.diamond || 0);
    let afterBalance = beforeBalance;
    let isIncome = true;

    if (normalizedAction === "BET") {
      if (beforeBalance < numericAmount) {
        await ExternalGameTransaction.create({
          userId: user._id,
          uniqueId: user.uniqueId,
          transactionId: String(transaction_id),
          token: String(token),
          gameId: String(game_id),
          gameName: game_name,
          action: normalizedAction,
          amount: numericAmount,
          beforeBalance,
          afterBalance: beforeBalance,
          status: "FAILED",
          detail: detail || "Insufficient balance",
          providerRequest: req.body,
          providerResponse: { status: false, message: "Insufficient balance" },
        });

        return res.status(200).json({
          status: false,
          message: "Insufficient balance",
          data: { balance: beforeBalance },
        });
      }

      afterBalance = beforeBalance - numericAmount;
      isIncome = false;
    } else {
      afterBalance = beforeBalance + numericAmount;
      isIncome = true;
    }

    user.diamond = afterBalance;

    const wallet = new Wallet({
      userId: user._id,
      diamond: numericAmount,
      isIncome,
      type: 20,
      note: `${game_name} ${normalizedAction}${detail ? ` - ${detail}` : ""}`.trim(),
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    const transaction = new ExternalGameTransaction({
      userId: user._id,
      uniqueId: user.uniqueId,
      transactionId: String(transaction_id),
      token: String(token),
      gameId: String(game_id),
      gameName: game_name,
      action: normalizedAction,
      amount: numericAmount,
      beforeBalance,
      afterBalance,
      status: "SUCCESS",
      detail,
      providerRequest: req.body,
      providerResponse: { status: true, balance: afterBalance },
    });

    await Promise.all([user.save(), wallet.save(), transaction.save()]);

    return res.status(200).json({
      status: true,
      message: "Wallet updated successfully",
      data: {
        userid: user.uniqueId,
        transaction_id: transaction_id,
        action: normalizedAction,
        amount: numericAmount,
        before_balance: beforeBalance,
        current_balance: afterBalance,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      const duplicate = await ExternalGameTransaction.findOne({ transactionId: String(req.body.transaction_id) });
      return res.status(200).json({
        status: true,
        message: "Duplicate transaction ignored",
        data: {
          balance: duplicate?.afterBalance ?? 0,
          transaction_id: req.body.transaction_id,
        },
      });
    }

    console.error("External Game Wallet Error:", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.externalGameHistory = async (req, res) => {
  try {
    const { uniqueId, page = 1, limit = 20 } = req.query;

    if (!uniqueId) {
      return res.status(200).json({ status: false, message: "uniqueId is required" });
    }

    const user = await User.findOne({ uniqueId: Number(uniqueId) }, "_id uniqueId name diamond");
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const query = { userId: user._id };

    const [total, history] = await Promise.all([
      ExternalGameTransaction.countDocuments(query),
      ExternalGameTransaction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
    ]);

    return res.status(200).json({
      status: true,
      message: "Success",
      data: {
        user: {
          uniqueId: user.uniqueId,
          name: user.name,
          balance: user.diamond,
        },
        total,
        page: Number(page),
        limit: Number(limit),
        history,
      },
    });
  } catch (error) {
    console.error("External Game History Error:", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.assignTag = async (req, res) => {
  try {
    const { userId, tagId, action = "add" } = req.body;

    if (!userId)
      return res.status(200).json({ status:false, message:"userId is required" });

    const [user, tag] = await Promise.all([
      User.findById(userId),
      tagId ? Tag.findById(tagId) : null,
    ]);

    if (!user)
      return res.status(200).json({ status:false, message:"User not found" });
    if (tagId && !tag)
      return res.status(200).json({ status:false, message:"Tag not found" });

    if (action === "clear") {
      user.tags = [];
      await user.save();
      return res.status(200).json({ status:true, message:"All tags cleared", user });
    }

    if (action === "remove") {
      user.tags = user.tags.filter((t) => t.tag.toString() !== tagId);
      await user.save();
      return res.status(200).json({ status:true, message:"Tag removed", user });
    }

    const exists = user.tags.some((t) => t.tag.toString() === tagId);
    if (!exists) user.tags.push({ tag: tag._id, assignedAt: new Date() });


    await user.save();
    return res.status(200).json({ status:true, message:"Success", user });
  } catch (err) {
    return res.status(500).json({ status:false, error: err.message });
  }
};



exports.getUserTags = async (req, res) => {
  try {
    const uniqueId = req.query.uniqueId || req.params.uniqueId;
    if (!uniqueId)
      return res.status(200).json({ status: false, message: "uniqueId is required" });

    const user = await User.findOne({ uniqueId })
      .populate("tags.tag", "name image description")
      .select("tags");

    if (!user)
      return res.status(200).json({ status: false, message: "User not found" });

    user.tags.sort((a, b) => new Date(a.assignedAt) - new Date(b.assignedAt));

    return res.status(200).json({
      status: true,
      message: "Success",
      tags: user.tags,
    });
  } catch (err) {
    return res.status(500).json({ status:false, error: err.message });
  }
};





/* ------------------------------------------------------------------
   ADJUST a user’s DIAMOND balance  – POST /user/coinAdjust
   ------------------------------------------------------------------ */
   exports.coinAdjust = async (req, res) => {
    try {
      const { uniqueId, diamondDelta = 0, detail = "" } = req.body;
  
      if (!uniqueId)      return res.status(200).json({ status:false, message:"uniqueId is required" });
      if (!diamondDelta)  return res.status(200).json({ status:false, message:"diamondDelta cannot be 0" });
  
      // 1) locate user
      const user = await User.findOne({ uniqueId });
      if (!user) return res.status(200).json({ status:false, message:"User not found" });
  
      // 2) apply delta – never below zero
      const newDiamond = Math.max(user.diamond + Number(diamondDelta), 0);
  
      // 3) write ledger row (Wallet)
      const wallet = new Wallet({
        userId   : user._id,
        diamond  : Math.abs(diamondDelta),
        isIncome : diamondDelta > 0,
        type     : 10,                 // your custom code for “admin adjust”
        note     : detail,
        date     : new Date().toLocaleString("en-US", { timeZone:"Asia/Kolkata" }),
      });
  
      // 4) save
      user.diamond = newDiamond;
      await Promise.all([ user.save(), wallet.save() ]);
  
      return res.status(200).json({ status:true, message:"Success", user });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status:false, error:err.message || "Server Error" });
    }
  };
  
  
  /* ------------------------------------------------------------------
     DIAMOND history – GET /user/coinHistory?uniqueId=&page=&limit=
     ------------------------------------------------------------------ */
  exports.coinHistory = async (req, res) => {
    try {
      const { uniqueId, page = 1, limit = 20 } = req.query;
      if (!uniqueId) return res.status(200).json({ status:false, message:"uniqueId is required" });
  
      const user = await User.findOne({ uniqueId }, "_id");
      if (!user) return res.status(200).json({ status:false, message:"User not found" });
  
      const skip = (Number(page) - 1) * Number(limit);
  
      const [ total, rows ] = await Promise.all([
        Wallet.countDocuments({ userId: user._id, type: 10 }),
        Wallet.find({ userId: user._id, type: 10 }, { diamond:1, isIncome:1, note:1, date:1 })
              .sort({ date: -1 })
              .skip(skip)
              .limit(Number(limit))
              .lean(),
      ]);
  
      return res.status(200).json({
        status  : true,
        message : "Success",
        total,
        page    : Number(page),
        limit   : Number(limit),
        history : rows,
      });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ status:false, error:err.message || "Server Error" });
    }
  };
  

  // ✅ Update UniqueId
exports.updateUniqueId = async (req, res) => {
  try {
    const { userId, newUniqueId } = req.body;

    if (!userId || !newUniqueId) {
      return res.status(400).json({ success: false, message: "User ID and new uniqueId are required" });
    }

    // Check if uniqueId already exists
    const existingUser = await User.findOne({ uniqueId: newUniqueId });
    if (existingUser && existingUser._id.toString() !== userId) {
      return res.status(400).json({ success: false, message: "UniqueId already taken" });
    }

    // Update uniqueId
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { uniqueId: newUniqueId },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "UniqueId updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating uniqueId:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};



// ✅ Update Username
exports.updateUsername = async (req, res) => {
  try {
    const { userId, newUsername } = req.body;

    if (!userId || !newUsername) {
      return res.status(400).json({ success: false, message: "User ID and new username are required" });
    }

    // Check if username already exists
    const existingUser = await User.findOne({ username: newUsername });
    if (existingUser && existingUser._id.toString() !== userId) {
      return res.status(400).json({ success: false, message: "Username already taken" });
    }

    // Update username
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { username: newUsername },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Username updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating username:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Lookup user details by uniqueId for Admin auto-fill (e.g. Country Manager / SubAdmin / BD creation)
exports.lookupByUniqueId = async (req, res) => {
  try {
    const rawId = req.query.uniqueId || req.params.uniqueId;
    const uniqueId = Number(rawId);
    if (!rawId || isNaN(uniqueId)) {
      return res.status(200).json({ status: false, message: "Valid uniqueId is required" });
    }

    const user = await User.findOne({ uniqueId, isFake: false })
      .select("name email country phoneNumber mobileNumber city address uniqueId image")
      .lean();

    if (!user) {
      return res.status(200).json({ status: false, message: "User not found with this Unique ID" });
    }

    return res.status(200).json({
      status: true,
      message: "User found",
      data: {
        name: user.name || "",
        email: user.email || "",
        country: user.country || "Bangladesh",
        phoneNumber: user.phoneNumber || user.mobileNumber || "",
        city: user.city || "",
        address: user.address || "",
        uniqueId: user.uniqueId,
      },
    });
  } catch (error) {
    console.error("lookupByUniqueId error:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal server error" });
  }
};

// Purchase or renew a seat mode subscription (monthly: 30 days)
exports.purchaseSeatMode = async (req, res) => {
  try {
    const { userId, seatCount } = req.body;
    if (!userId || !seatCount) {
      return res.status(200).json({ status: false, message: "Invalid parameters" });
    }

    const count = parseInt(seatCount);
    if (![12, 16, 20].includes(count)) {
      if (count === 8) {
        return res.status(200).json({ status: true, message: "8 seat mode is free to use." });
      }
      return res.status(200).json({ status: false, message: "Invalid seat count." });
    }

    const prices = {
      12: global.settingJSON?.seat12Coins !== undefined ? Number(global.settingJSON.seat12Coins) : 5000,
      16: global.settingJSON?.seat16Coins !== undefined ? Number(global.settingJSON.seat16Coins) : 10000,
      20: global.settingJSON?.seat20Coins !== undefined ? Number(global.settingJSON.seat20Coins) : 15000,
    };

    const cost = prices[count] !== undefined ? prices[count] : 5000;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found!" });
    }

    // Check user coin balance (rCoin)
    if ((user.rCoin || 0) < cost) {
      return res.status(200).json({
        status: false,
        message: `Insufficient coins. You need ${cost} Coins for ${count} seat mode.`,
      });
    }

    // Check if user already has an active purchase for this seat mode
    let purchase = await Purchase.findOne({
      userId: user._id,
      seatCount: count,
      time: { $gt: new Date() },
    });

    let newExpiry;
    if (purchase) {
      newExpiry = moment(purchase.time).add(30, "days").toDate();
      purchase.time = newExpiry;
      await purchase.save();
    } else {
      newExpiry = moment().add(30, "days").toDate();
      purchase = new Purchase({
        userId: user._id,
        seatCount: count,
        time: newExpiry,
      });
      await purchase.save();
    }

    // Deduct coins
    user.rCoin -= cost;
    user.spentCoin = (user.spentCoin || 0) + cost;
    await user.save();

    // Log wallet outgoing
    const wallet = new Wallet();
    wallet.userId = user._id;
    wallet.rCoin = cost;
    wallet.isIncome = false;
    wallet.type = 13;
    wallet.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    await wallet.save();

    const daysLeft = Math.max(1, Math.ceil((newExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

    return res.status(200).json({
      status: true,
      message: `Successfully unlocked ${count} Seat Mode for 30 Days!`,
      seatCount: count,
      expireAt: newExpiry.toISOString(),
      daysLeft,
      user,
    });
  } catch (error) {
    console.error("purchaseSeatMode error:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal server error" });
  }
};

// Get purchased / active seat modes for a user
exports.getPurchasedSeatModes = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!userId) {
      return res.status(200).json({ status: false, message: "userId is required" });
    }

    const purchases = await Purchase.find({
      userId,
      seatCount: { $in: [12, 16, 20] },
      time: { $gt: new Date() },
    }).lean();

    const unlockedSeats = [8]; // 8 is always free
    const seatPlans = [];

    purchases.forEach((p) => {
      if (p.seatCount && !unlockedSeats.includes(p.seatCount)) {
        unlockedSeats.push(p.seatCount);
      }
      const daysLeft = Math.max(1, Math.ceil((new Date(p.time).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
      seatPlans.push({
        seatCount: p.seatCount,
        expireAt: p.time,
        daysLeft,
      });
    });

    return res.status(200).json({
      status: true,
      message: "Success",
      unlockedSeats,
      seatPlans,
      prices: {
        8: 0,
        12: global.settingJSON?.seat12Coins !== undefined ? Number(global.settingJSON.seat12Coins) : 5000,
        16: global.settingJSON?.seat16Coins !== undefined ? Number(global.settingJSON.seat16Coins) : 10000,
        20: global.settingJSON?.seat20Coins !== undefined ? Number(global.settingJSON.seat20Coins) : 15000,
      },
    });
  } catch (error) {
    console.error("getPurchasedSeatModes error:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal server error" });
  }
};

