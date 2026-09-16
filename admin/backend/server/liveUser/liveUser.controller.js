const LiveUser = require("./liveUser.model");
const User = require("../user/user.model");
const Follower = require("../follower/follower.model");
const LiveStreamingHistory = require("../liveStreamingHistory/liveStreamingHistory.model");
const FansRanking = require("../fansRanking/fansRanking.model");
const Wallet = require("../wallet/wallet.model");
const Agency = require("../agency/agency.model");
const Setting = require("../setting/setting.model");
const { startWorkSession, endWorkSession } = require("../salary/salary.service");
const { sendFavoriteLiveNotification } = require("../notification/liveNotification.service");
const { assertCanGoLive } = require("../permission/permission.service");

const mongoose = require("mongoose");
const { RtcTokenBuilder, RtcRole } = require("agora-access-token");

//private key
const admin = require("../../util/privateKey");

//momemt
const moment = require("moment");

const config = require("../../config");

const trackHostWorkStart = async (userId, liveStreamingId, isAudio) => {
  try {
    await startWorkSession({
      userId,
      roomType: isAudio ? 1 : 0,
      roomId: String(liveStreamingId),
    });
  } catch (error) {
    console.error("trackHostWorkStart error:", error);
  }
};

const trackHostWorkEnd = async (userId, liveStreamingId, isAudio, reason = "HOST_END") => {
  try {
    await endWorkSession({
      userId,
      roomType: isAudio ? 1 : 0,
      roomId: liveStreamingId ? String(liveStreamingId) : undefined,
      reason,
    });
  } catch (error) {
    console.error("trackHostWorkEnd error:", error);
  }
};

const LiveUserFunction = async (user, data) => {
  user.name = data.name;
  user.country = data.country;
  user.image = data.image;
  user.token = data.token;
  user.channel = data.channel;
  user.rCoin = Math.min(Math.floor(data.rCoin || 0), 2000000000);
  user.diamond = data.diamond;
  user.username = data.username;
  user.isVIP = data.isVIP;
  user.liveUserId = data._id;
  user.countryFlagImage = data.countryFlagImage;
  user.age = data.age;
  user.avatarFrameImage = data.avatarFrameImage;
  user.uniqueId = data.uniqueId;

  await user.save();
  return user;
};

const getActiveViewerCount = (liveUser) => {
  if (!liveUser || !Array.isArray(liveUser.view)) return 0;
  return liveUser.view.filter((viewer) => viewer?.isAdd === true).length;
};

const getParticipantCount = (liveUser) => {
  const activeViewerCount = getActiveViewerCount(liveUser);
  const hostCount = liveUser?.isHostExists ? 1 : 0;
  return activeViewerCount + hostCount;
};

// ✅ NEW: Check if user can join room (Host override)
const canUserJoinRoom = (room, userId) => {
  // Host ALWAYS can join, even if room is inactive
  if (room.liveUserId && room.liveUserId.toString() === userId.toString()) {
    return true;
  }
  
  // Regular users can only join if room is active
  return room.isActive === true;
};

exports.generateToken = async (req, res) => {
  try {
    if (!req.query.channelName) {
      return res.status(200).json({ status: false, message: "Invalid Details !" });
    }

    if (!settingJSON) return res.status(200).json({ status: false, message: "Setting Not Found" });

    const role = RtcRole.PUBLISHER;
    const account = "0";
    const expirationTimeInSeconds = 24 * 3600;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithAccount(settingJSON.agoraKey, settingJSON.agoraCertificate, req.query.channelName, account, role, privilegeExpiredTs);

    return res.status(200).json({ status: true, message: "Success", token });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.getLiveUserByAdmin = async (req, res) => {
  try {
    /* -------- pagination params ------------------------------------ */
    const page   = Math.max(parseInt(req.query.page  , 10) || 1, 1);
    const limit  = Math.max(parseInt(req.query.limit , 10) || 10, 1);
    const skip   = (page - 1) * limit;

    const raw    = (req.query.search || "").trim();
    const search = raw && raw !== "ALL" ? raw : null;

    /* -------- build $match ----------------------------------------- */
    const match = {};
    if (search) {
      const isDigits = /^\d+$/.test(search);          // only 0-9 ?

      match.$or = [
        { "liveUserId.name": { $regex: search, $options: "i" } },

        isDigits
          /* uniqueId begins with the typed digits (^ anchor) */
          ? {
              $expr: {
                $regexMatch: {
                  input : { $toString: "$liveUserId.uniqueId" },
                  regex : `^${search}`,
                },
              },
            }
          /* alpha-numeric → contains match */
          : {
              $expr: {
                $regexMatch: {
                  input : { $toString: "$liveUserId.uniqueId" },
                  regex : search,
                  options: "i",
                },
              },
            },
      ];
    }

    /* -------- aggregation ----------------------------------------- */
    const pipeline = [
      { $match: { isActive: true } },
      {
        $lookup: {
          from        : "users",
          localField  : "liveUserId",
          foreignField: "_id",
          as          : "liveUserId",
        },
      },
      { $unwind: "$liveUserId" },
      Object.keys(match).length ? { $match: match } : null,
      {
        $project: {
          _id                    : 1,
          "liveUserId.name"      : 1,
          "liveUserId.uniqueId"  : 1,
          "liveUserId.gender"    : 1,
          "liveUserId.rCoin"     : 1,
          "liveUserId.country"   : 1,
          "liveUserId.level"     : 1,
          "liveUserId.followers" : 1,
          "liveUserId.following" : 1,
        },
      },
      { $sort: { _id: -1 } },
      {
        $facet: {
          data : [ { $skip: skip }, { $limit: limit } ],
          total: [ { $count: "count" } ],
        },
      },
    ].filter(Boolean);

    const [agg]    = await LiveUser.aggregate(pipeline);
    const liveUser = agg.data;
    const total    = agg.total[0]?.count || 0;

    return res.json({
      status : true,
      message: "Success",
      liveUser,
      meta   : {
        totalCount : total,
        totalPages : Math.ceil(total / limit),
        currentPage: page,
        perPage    : limit,
      },
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ status: false, error: err.message || "Server Error" });
  }
};




// --- new simpler version ---
exports.liveStreamingCutByAdmin = async (req, res) => {
  try {
    const liveUserId = req.query.liveUserId || req.body.liveUserId;
    if (!liveUserId) {
      return res.status(400).json({ status: false, message: "liveUserId is required" });
    }

    const liveUser = await LiveUser.findById(liveUserId);
    
    // Set global live enabled to false
    if (global.settingJSON) {
      global.settingJSON.isLiveEnabled = false;
      const Setting = require("../setting/setting.model");
      await Setting.updateOne({}, { isLiveEnabled: false });
    }

    // Broadcast the global change to all connected clients
    if (global.io) {
      global.io.emit("admin_end_live", { isLiveEnabled: false });
    }

    if (!liveUser) {
      return res.status(200).json({ status: false, message: "liveUser not found" });
    }

    // Deactivate the specific room instead of deleting it
    liveUser.isActive = false;
    await liveUser.save();
    await trackHostWorkEnd(
      liveUser.liveUserId,
      liveUser.liveStreamingId,
      liveUser.audio,
      "ADMIN_END"
    );

    if (global.io) {
      global.io.emit("room_state_update", { liveUser, action: "inactive" });
    }

    if (liveUser.liveStreamingId) {
      await LiveStreamingHistory.updateOne(
        { _id: liveUser.liveStreamingId },
        { $set: { endTime: new Date(), momentEndTime: moment().format("YYYY-MM-DD HH:mm:ss") } }
      );
    }

    return res.status(200).json({ status: true, message: "Live stream ended by admin and global live system disabled", liveId: liveUserId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status:false, error: err.message || "Server Error" });
  }
};









exports.liveTime = async (req, res) => {
  try {
    if (!req.query.liveUserId || !req.query.liveStreamingId) {
      return res.status(500).json({ status: false, message: "Invalid Details !!" });
    }

    const liveUser = await LiveUser.findOne({
      liveUserId: req.query.liveUserId,
      liveStreamingId: req.query.liveStreamingId,
    });

    if (!liveUser) {
      return res.status(200).json({ status: false, message: "liveUser does not exist !!" });
    }

    if (liveUser) {
      liveUser.time = moment().add(1, "minutes").unix();
      await liveUser.save();
    }

    return res.status(200).json({ status: true, message: "Success" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.updateRoomImage = async (req, res) => {
  try {
    if (!req.file || !req.body.liveUserId) {
      return res.status(200).json({
        status: false,
        message: "liveUserId and roomImage must be requried.",
      });
    }

    const liveUser = await LiveUser.findOne({ liveUserId: req.body.liveUserId });
    if (!liveUser) {
      return res.status(200).json({ status: false, message: "liveUser does not found." });
    }

    liveUser.roomImage = req.file ? config?.baseURL + req?.file?.path : "";
    await liveUser.save();

    res.status(200).json({
      status: true,
      message: "roomImage has been updated.",
    });

    const socket = await io.in(liveUser.liveStreamingId.toString()).fetchSockets();
    socket?.length ? socket[0].join(liveUser.liveStreamingId.toString()) : console.log("socket not able to join in roomImage API");
    console.log("socket in handleRoomImage API:   ", socket.length);

    const xyz = io.sockets.adapter.rooms.get(liveUser.liveStreamingId.toString());
    console.log("fetched in handleRoomImage API:  ", xyz);

    io.in(liveUser.liveStreamingId.toString()).emit("roomImage", liveUser.roomImage);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

exports.updatePrivateCode = async (req, res) => {
  try {
    if (!req.query.privateCode || !req.query.liveUserId) {
      return res.status(200).json({
        status: false,
        message: "liveUserId and privateCode must be requried.",
      });
    }

    const liveUser = await LiveUser.findOne({ liveUserId: req.query.liveUserId });
    if (!liveUser) {
      return res.status(200).json({ status: false, message: "liveUser does not found." });
    }

    liveUser.privateCode = Number(req.query.privateCode);
    await liveUser.save();

    liveUser.view = liveUser.view.filter((item) => item.isAdd === true).length;

    return res.status(200).json({
      status: true,
      message: "PrivateCode has been updated.",
      liveUser: {
        ...liveUser.toObject(),
        view: liveUser.view[0],
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

exports.userIsLive = async (req, res) => {
  try {
    if (!req.body.userId || !req.body.channel) {
      return res.status(200).json({ status: false, message: "Invalid Details!" });
    }

    const role = RtcRole.PUBLISHER;
    const uid = req.body.agoraUID ? req.body.agoraUID : 0;
    const expirationTimeInSeconds = 24 * 3600;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    if (!settingJSON) {
      return res.status(200).json({ status: false, message: "Setting Not Found" });
    }

    const userId = new mongoose.Types.ObjectId(req.body.userId);

    const isAudioLive = req.body?.audio === true
      || req.body?.audio === "true"
      || req.body?.audio === "1"
      || req.body?.audio === undefined
      || req.body?.audio === null
      || req.body?.audio === "";

    let [user, token, existsLiveUser, liveStreamingHistory] = await Promise.all([
      User.findById(userId),
      RtcTokenBuilder.buildTokenWithUid(settingJSON.agoraKey, settingJSON.agoraCertificate, req.body?.channel, uid, role, privilegeExpiredTs),
      LiveUser.findOne({ liveUserId: userId, audio: isAudioLive }),
      LiveStreamingHistory({
        audio: isAudioLive,
        userId: userId,
        momentStartTime: moment(new Date()).format("HH:mm:ss"),
        startTime: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
      }).save(),
    ]);

    if (!user) {
      return res.status(200).json({ status: false, message: "User does not Exist!" });
    }

    try {
      await assertCanGoLive(userId);
    } catch (permissionError) {
      return res.status(200).json({
        status: false,
        message: permissionError.message || "Live streaming is disabled for this account",
      });
    }

    user.isOnline = true;
    user.isBusy = true;
    user.token = token;
    user.channel = req.body.channel;
    await user.save();

    if (!isAudioLive) {
      // For video live, clean up all previous liveUser documents for this user to prevent duplicates
      await LiveUser.deleteMany({ liveUserId: userId });
    }

    if (existsLiveUser && isAudioLive && existsLiveUser.audio) {
      console.log("come in exis audio liveUser");

      existsLiveUser.token = token;
      existsLiveUser.channel = req.body.channel;
      existsLiveUser.liveStreamingId = liveStreamingHistory._id;
      existsLiveUser.name = user.name;
      existsLiveUser.country = user.country;
      existsLiveUser.image = user.image;
      existsLiveUser.rCoin = Math.min(Math.floor(user.rCoin || 0), 2000000000);
      existsLiveUser.diamond = user.diamond;
      existsLiveUser.username = user.username;
      existsLiveUser.isVIP = user.isVIP;
      existsLiveUser.countryFlagImage = user.countryFlagImage;
      existsLiveUser.age = user.age;
      existsLiveUser.avatarFrameImage = user.avatarFrameImage;
      existsLiveUser.uniqueId = user.uniqueId;
      existsLiveUser.expiration_date = null;
      existsLiveUser.agoraUID = req?.body?.agoraUID;
      existsLiveUser.roomName = req?.body?.roomName || existsLiveUser.roomName;
      existsLiveUser.roomWelcome = req?.body?.roomWelcome || existsLiveUser.roomWelcome;
      existsLiveUser.roomImage = req.file ? config?.baseURL + req?.file?.path : existsLiveUser.roomImage;
      existsLiveUser.privateCode = req?.body?.privateCode || existsLiveUser.privateCode;
      existsLiveUser.isPublic = req?.body?.isPublic || existsLiveUser.isPublic;
      existsLiveUser.isHostExists = true;
      existsLiveUser.isActive = true;
      if (!existsLiveUser.members) existsLiveUser.members = [];
      const ownerAlreadyMember = existsLiveUser.members.some((m) => m.toString() === userId.toString());
      if (!ownerAlreadyMember) {
        existsLiveUser.members.push(userId);
      }
      await existsLiveUser.save();
      await trackHostWorkStart(userId, existsLiveUser.liveStreamingId, true);

      if (global.io) {
        global.io.emit("room_state_update", { liveUser: existsLiveUser, action: "active" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        liveUser: {
          ...existsLiveUser._doc,
          view: getParticipantCount(existsLiveUser),
        },
      });
    }

    console.log("AFTER =========================", req.body);

    const createLiveUser = new LiveUser();

    createLiveUser.roomName = req?.body?.roomName ? req?.body?.roomName : "";
    createLiveUser.roomWelcome = req?.body?.roomWelcome ? req?.body?.roomWelcome : "";
    createLiveUser.privateCode = req?.body?.privateCode ? Number(req?.body?.privateCode) : 0;
    createLiveUser.roomImage = req.file ? config?.baseURL + req?.file?.path : "";
    createLiveUser.background = req.body.background || createLiveUser.background;
    createLiveUser.isPublic = req.body.isPublic;
    createLiveUser.audio = isAudioLive;
    createLiveUser.liveStreamingId = liveStreamingHistory._id;
    createLiveUser.agoraUID = req.body.agoraUID;
    createLiveUser.filter = req.body?.filter;
    
    // Set isHostExists to true when room is created
    createLiveUser.isHostExists = true;

    createLiveUser.time = moment().add(1, "minutes").unix();

    if (isAudioLive) {
      console.log("Audio Live");

      createLiveUser.expiration_date = null;
      createLiveUser.members = [userId];
    } else {
      console.log("Any Other Live");

      const createdAt = new Date();
      const expirationDate = new Date(createdAt.getTime() + 2 * 60 * 60 * 1000);
      createLiveUser.expiration_date = expirationDate;
    }

    let LiveUserData;
    LiveUserData = await LiveUserFunction(createLiveUser, user);
    await trackHostWorkStart(userId, liveStreamingHistory._id, isAudioLive);

    if (global.io) {
      global.io.emit("room_state_update", { liveUser: createLiveUser, action: "active" });
    }

    res.status(200).json({
      status: true,
      message: "Success",
      liveUser: { ...createLiveUser._doc, view: getParticipantCount(createLiveUser) },
    });

    await sendFavoriteLiveNotification({
      hostUserId: user._id,
      title: `${user?.name} is Live`,
      data: {
        data: JSON.stringify({
          _id: LiveUserData._id,
          liveUserId: LiveUserData.liveUserId,
          name: LiveUserData.name,
          country: LiveUserData.country,
          image: LiveUserData.image,
          token: LiveUserData.token,
          channel: LiveUserData.channel,
          rCoin: LiveUserData.rCoin,
          diamond: LiveUserData.diamond,
          username: LiveUserData.username,
          isVIP: LiveUserData.isVIP,
          age: LiveUserData.age,
          liveStreamingId: LiveUserData.liveStreamingId,
          view: String(getParticipantCount(LiveUserData)),
        }),
        type: "LIVE",
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

exports.fakeLiveUser = async (req, res) => {
  try {
    if (settingJSON.isFake) {
      const fakeUser = await User.find({ isFake: true, isBlock: false })
        .select("_id name country isFake fakeDataType image link  pkVideoArray pkImageArray age isVIP avatarFrameImage countryFlagImage username diamond rCoin channel roomName roomWelcome roomImage")
        .skip(req.query.start ? parseInt(req.query.start) : 0)
        .limit(req.query.limit ? parseInt(req.query.limit) : 20);

      const fakeUserList = fakeUser.map((data) => ({
        ...data._doc,
        agoraUID: null,
        liveStreamingId: String(data._id),
        liveUserId: String(data._id),
        isFake: true,
        token: null,
        seat: [],
        background: null,
        isPkMode: data.fakeDataType == 1 ? true : false,
        audio: data.fakeDataType == 2 ? true : false,
        view: Math.floor(30 + (100 - 6) * Math.random()),
      }));

      return res.status(200).json({
        status: true,
        message: "FakeData get SuccessFully!!",
        users: fakeUserList,
      });
    } else {
      return res.status(200).json({
        status: true,
        message: "FakeData Switch is off!",
        users: [],
      });
    }
  } catch {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Internal Server Error",
      user: "",
    });
  }
};

// ── Cluster-safe room-level thresholds cache ─────────────────────────────────
// In PM2 cluster mode each worker has its own global.settingJSON, so an admin
// frame change only updates the worker that handled the request. To keep every
// worker in sync without a restart, each worker keeps a short-lived cache and
// refreshes it from the DB (the single source of truth) in the background.
let _roomThresholdsCache = (global.settingJSON && global.settingJSON.roomLevelThresholds) || [];
let _roomThresholdsAt = 0;
let _roomThresholdsRefreshing = false;
const ROOM_THRESHOLDS_TTL_MS = 30 * 1000;

const refreshRoomThresholds = async () => {
  if (_roomThresholdsRefreshing) return;
  _roomThresholdsRefreshing = true;
  try {
    const setting = await Setting.findOne({}, { roomLevelThresholds: 1 }).lean();
    if (setting && Array.isArray(setting.roomLevelThresholds)) {
      _roomThresholdsCache = setting.roomLevelThresholds;
      // keep this worker's global copy in sync as well
      if (global.settingJSON) global.settingJSON.roomLevelThresholds = setting.roomLevelThresholds;
    }
    _roomThresholdsAt = Date.now();
  } catch (err) {
    console.log("refreshRoomThresholds error:", err.message);
  } finally {
    _roomThresholdsRefreshing = false;
  }
};

// Returns the cached thresholds immediately and triggers a non-blocking refresh
// when the cache is stale, so feed requests never wait on the DB.
const getRoomThresholds = () => {
  if (Date.now() - _roomThresholdsAt > ROOM_THRESHOLDS_TTL_MS) {
    refreshRoomThresholds();
  }
  return _roomThresholdsCache;
};

// Resolve the frame to show for a given room level. Admins may only configure
// a frame for some levels (e.g. Level 1) and leave higher levels as "No Frame".
// In that case a higher-level room should keep showing the frame from the
// highest configured level at or below its own level, instead of showing none.
const resolveRoomFrame = (roomLevel, thresholds) => {
  if (!Array.isArray(thresholds) || thresholds.length === 0) return "";
  // A level-0 room is still progressing toward level 1, so treat it as level 1
  // for frame purposes (mirrors resolveRoomLevelIcon's effectiveLevel logic).
  const effectiveLevel = roomLevel > 0 ? roomLevel : 1;
  // Exact level match first.
  const exact = thresholds.find((t) => t.level === effectiveLevel);
  if (exact && exact.frame) return exact.frame;
  // Fall back to the highest configured level <= effectiveLevel that has a frame.
  const lower = thresholds
    .filter((t) => t.level <= effectiveLevel && t.frame)
    .sort((a, b) => b.level - a.level);
  if (lower.length) return lower[0].frame;
  // As a last resort, use the lowest configured frame so a fresh room still
  // shows a custom frame.
  const anyWithFrame = thresholds
    .filter((t) => t.frame)
    .sort((a, b) => a.level - b.level);
  return anyWithFrame.length ? anyWithFrame[0].frame : "";
};

// Resolve the per-level icon image for a room, mirroring resolveRoomFrame.
// A level-0 room is treated as level 1 so a fresh room still shows the icon.
const resolveRoomLevelIcon = (roomLevel, thresholds) => {
  if (!Array.isArray(thresholds) || thresholds.length === 0) return "";
  const effectiveLevel = roomLevel > 0 ? roomLevel : 1;
  const exact = thresholds.find((t) => t.level === effectiveLevel);
  if (exact && exact.levelIcon) return exact.levelIcon;
  const lower = thresholds
    .filter((t) => t.level <= effectiveLevel && t.levelIcon)
    .sort((a, b) => b.level - a.level);
  if (lower.length) return lower[0].levelIcon;
  const anyWithIcon = thresholds
    .filter((t) => t.levelIcon)
    .sort((a, b) => a.level - b.level);
  return anyWithIcon.length ? anyWithIcon[0].levelIcon : "";
};

const attachRoomFrames = (list) => {
  if (!list || !Array.isArray(list)) return [];
  const thresholds = getRoomThresholds();
  return list.map((item) => {
    const data = item._doc || item;
    const isAudio = data.audio === true;
    const levelFrame = isAudio ? resolveRoomFrame(data.roomLevel, thresholds) : "";
    const levelIcon = isAudio ? resolveRoomLevelIcon(data.roomLevel, thresholds) : "";

    if (item._doc) {
      return {
        ...item._doc,
        roomLevelFrame: levelFrame,
        roomLevelIcon: levelIcon,
      };
    } else {
      return {
        ...item,
        roomLevelFrame: levelFrame,
        roomLevelIcon: levelIcon,
      };
    }
  });
};

async function buildFakeFeedRooms({ audioOnly = false } = {}) {
  if (!settingJSON?.isFake) {
    return [];
  }

  const query = { isFake: true, isBlock: false };
  if (audioOnly) {
    query.fakeDataType = 2;
  }

  const fakeUser = await User.find(query)
    .select("_id name country isFake fakeDataType image link pkVideoArray pkImageArray age isVIP avatarFrameImage countryFlagImage username diamond rCoin channel roomName roomWelcome roomImage")
    .limit(20);

  return fakeUser.map((data) => ({
    ...data._doc,
    agoraUID: null,
    liveStreamingId: String(data._id),
    liveUserId: String(data._id),
    token: null,
    seat: [],
    background: null,
    isPkMode: data.fakeDataType == 1,
    audio: data.fakeDataType == 2,
    isFake: true,
    view: Math.floor(30 + 94 * Math.random()),
  }));
}

exports.getLiveUser = async (req, res) => {
  try {
    if (!req.query.userId || !req.query.type) {
      return res.status(200).json({ status: false, message: "type and userId must be passed." });
    }

    const userId = new mongoose.Types.ObjectId(req.query.userId);
    const start = req.query.start ? parseInt(req.query.start) : 0;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    const activeRoomMatch = {
      isPublic: true,
      $or: [
        { isPkMode: true },
        { audio: false },
        {
          audio: true,
          isActive: true,
          $or: [
            { isHostExists: true },
            { view: { $elemMatch: { isAdd: true } } },
          ],
        },
      ],
    };
    const roomListFields = {
      view: {
        $add: [
          {
            $size: {
              $filter: {
                input: "$view",
                as: "item",
                cond: { $eq: ["$$item.isAdd", true] },
              },
            },
          },
          { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] },
        ],
      },
      isFake: false,
      link: null,
      pkVideoArray: [],
      pkImageArray: [],
      mineSort: { $cond: [{ $eq: ["$liveUserId", userId] }, 0, 1] },
    };
    const viewedByCurrentUser = {
      $or: [
        { "view.userId": req.query.userId },
        { "view.userId": userId },
      ],
    };

    if (["Mine", "MineRecently", "MineFollow", "Popular"].includes(req.query.type)) {
      const user = await User.findOne({ _id: userId });
      if (!user) {
        return res.status(200).json({ status: false, message: "User does not Exist!" });
      }

      let match = activeRoomMatch;
      if (req.query.type === "Mine" || req.query.type === "MineRecently") {
        match = {
          $or: [
            { liveUserId: userId },
            { liveUserId: req.query.userId },
            {
              $and: [
                activeRoomMatch,
                viewedByCurrentUser,
              ],
            },
          ],
        };
      } else if (req.query.type === "MineFollow") {
        const followingIds = await Follower.find({ fromUserId: userId }).distinct("toUserId");
        match = {
          $or: [
            { liveUserId: userId },
            {
              $and: [
                activeRoomMatch,
                { liveUserId: { $in: followingIds } },
              ],
            },
          ],
        };
      }

      const users = await LiveUser.aggregate([
        { $match: match },
        { $addFields: roomListFields },
        { $sort: req.query.type === "Popular" ? { comments: -1, gifts: -1, createdAt: -1 } : { mineSort: 1, updatedAt: -1, createdAt: -1 } },
        { $skip: start },
        { $limit: limit },
      ]);

      const framedUsers = attachRoomFrames(users);
      if (req.query.type === "Popular") {
        framedUsers.push(...await buildFakeFeedRooms());
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: framedUsers,
      });
    }

    if (req.query.type === "All") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.find({
          isPublic: true,
          $or: [
            { isPkMode: true },
            { audio: false },
            {
              audio: true,
              isActive: true,
              $or: [
                { isHostExists: true }, // Show if host is in room (room creator = 1 person)
                { view: { $elemMatch: { isAdd: true } } } // Show if any viewer exists
              ],
            },
          ],
        })
          .sort({ createdAt: -1 })
          .skip(req.query.start ? parseInt(req.query.start) : 0)
          .limit(req.query.limit ? parseInt(req.query.limit) : 20),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not Exist!" });
      }

      let usersList = [];
      if (users?.length > 0) {
        usersList = users.map((data) => ({
          ...data._doc,
          isFake: false,
          link: null,
          pkVideoArray: [],
          pkImageArray: [],
          view: getParticipantCount(data),
        }));
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(usersList).concat(await buildFakeFeedRooms()),
      });
    } else if (req.query.type === "NormalLive") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $match: {
              liveUserId: { $ne: userId },
              audio: false,
              isPkMode: false,
            },
          },
          {
            $lookup: {
              from: "livestreaminghistories",
              let: { liveStreamingId: "$liveStreamingId" },
              as: "liveStreaming",
              pipeline: [
                {
                  $match: { $expr: { $eq: ["$$liveStreamingId", "$_id"] } },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$liveStreaming",
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              isFake: false,
              link: null,
              pkVideoArray: [],
              pkImageArray: [],
            },
          },
          {
            $sort: { comments: -1, gifts: -1 },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 }, // how many records you want to skip
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users),
      });
    } else if (req.query.type === "AudioLive" || req.query.type === "HomeAudio" || req.query.type === "FameAudio") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $match: {
              audio: true,
              isActive: true, // Only show active audio rooms
              $or: [
                { isHostExists: true }, // Show if host is in room (room creator = 1 person)
                { view: { $elemMatch: { isAdd: true } } } // Show if any viewer exists
              ],
            },
          },
          {
            $lookup: {
              from: "livestreaminghistories",
              let: { liveStreamingId: "$liveStreamingId" },
              as: "liveStreaming",
              pipeline: [
                {
                  $match: { $expr: { $eq: ["$$liveStreamingId", "$_id"] } },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$liveStreaming",
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              isFake: false,
              link: null,
              pkVideoArray: [],
              pkImageArray: [],
            },
          },
          {
            $sort: req.query.type === "HomeAudio"
              ? { updatedAt: -1, createdAt: -1 }
              : { comments: -1, gifts: -1 },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 },
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users).concat(await buildFakeFeedRooms({ audioOnly: true })),
      });
    } else if (req.query.type === "PkLive") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $match: {
              liveUserId: { $ne: userId },
              isPkMode: true,
            },
          },
          {
            $lookup: {
              from: "livestreaminghistories",
              let: { liveStreamingId: "$liveStreamingId" },
              as: "liveStreaming",
              pipeline: [
                {
                  $match: { $expr: { $eq: ["$$liveStreamingId", "$_id"] } },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$liveStreaming",
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              isFake: false,
              link: null,
              pkVideoArray: [],
              pkImageArray: [],
            },
          },
          {
            $sort: { comments: -1, gifts: -1 },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 },
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users),
      });
    } else if (req.query.type === "PkRequest") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $match: {
              audio: false,
              isPkMode: false,
              liveUserId: { $ne: userId },
            },
          },
          {
            $lookup: {
              from: "followers",
              let: { userId: "$liveUserId" },
              as: "follower",
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$$userId", "$toUserId"] },
                        {
                          $eq: [new mongoose.Types.ObjectId(userId), "$fromUserId"],
                        },
                      ],
                    },
                  },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$follower",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              pkVideoArray: [],
              pkImageArray: [],
              isFake: false,
              link: null,
            },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 }, // how many records you want to skip
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users),
      });
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid." });
    }

    if (req.query.type === "Popular") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $match: {
              isPublic: true,
            },
          },
          {
            $lookup: {
              from: "livestreaminghistories",
              let: { liveStreamingId: "$liveStreamingId" },
              as: "liveStreaming",
              pipeline: [
                {
                  $match: { $expr: { $eq: ["$$liveStreamingId", "$_id"] } },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$liveStreaming",
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              isFake: false,
              link: null,
              pkVideoArray: [],
              pkImageArray: [],
            },
          },
          {
            $sort: { comments: -1, gifts: -1 },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 }, // how many records you want to skip
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users),
      });
    }

    if (req.query.type === "Following") {
      const [user, users] = await Promise.all([
        User.findOne({ _id: userId }),
        LiveUser.aggregate([
          {
            $lookup: {
              from: "followers",
              let: { userId: "$liveUserId" },
              as: "follower",
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$$userId", "$toUserId"] },
                        {
                          $eq: [new mongoose.Types.ObjectId(userId), "$fromUserId"],
                        },
                      ],
                    },
                  },
                },
              ],
            },
          },
          {
            $unwind: {
              path: "$follower",
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $addFields: {
              view: {
                $add: [
                  {
                    $size: {
                      $filter: {
                        input: "$view",
                        as: "item",
                        cond: { $eq: ["$$item.isAdd", true] },
                      },
                    },
                  },
                  { $cond: [{ $eq: ["$isHostExists", true] }, 1, 0] }
                ]
              },
              pkVideoArray: [],
              pkImageArray: [],
              isFake: false,
              link: null,
            },
          },
          {
            $sort: { comments: -1, gifts: -1 },
          },
          { $skip: req.query.start ? parseInt(req.query.start) : 0 }, // how many records you want to skip
          { $limit: req.query.limit ? parseInt(req.query.limit) : 20 },
        ]),
      ]);

      if (!user) {
        return res.status(200).json({ status: false, message: "User does not found!" });
      }

      return res.status(200).json({
        status: true,
        message: "Success",
        users: attachRoomFrames(users),
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Internal Server Error",
      user: "",
    });
  }
};

exports.checkLive = async (req, res) => {
  try {
    if (!req.query.userId) {
      return res.status(200).json({
        status: false,
        message: "Invalid details.",
      });
    }

    const liveUser = await LiveUser.findOne({ liveUserId: req.query.userId });
    if (!liveUser) {
      return res.status(200).json({ status: false, message: "liveUser does not found." });
    }

    const thresholds = getRoomThresholds();
    const isAudio = liveUser.audio === true;
    const levelFrame = isAudio ? resolveRoomFrame(liveUser.roomLevel, thresholds) : "";
    const levelIcon = isAudio ? resolveRoomLevelIcon(liveUser.roomLevel, thresholds) : "";

    return res.status(200).json({
      status: true,
      message: "Success",
      liveUser: {
        ...liveUser._doc,
        view: getParticipantCount(liveUser),
        roomLevelFrame: levelFrame,
        roomLevelIcon: levelIcon,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Internal Server Error" });
  }
};

//host live cut by admin (popup send through socket in Host)
// exports.liveStreamingCutByAdmin = async (req, res) => {
//   try {
//     if (!req.query.userId || !req.query.liveStreamingId) {
//       return res.status(500).json({ status: false, message: "Invalid Details !!" });
//     }

//     const liveUser = await LiveUser.findOne({
//       liveUserId: req.query.userId,
//       liveStreamingId: req.query.liveStreamingId,
//     });

//     if (!liveUser) {
//       return res.status(500).json({ status: false, message: "liveUser does not exist !!" });
//     }

//     res.status(200).json({ status: true, message: "Success" });

//     io.in(liveUser.liveStreamingId.toString()).emit("liveEndByEnd", liveUser._id);
//     io.in(liveUser.liveUserId.toString()).emit("liveEndByEnd", liveUser._id);

//     //await liveUser.deleteOne();

//     if (liveUser && !liveUser.audio) {
//       await liveUser.deleteOne();
//     }
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({ status: false, error: error.message || "Server Error" });
//   }
// };

//retrive history spending diamond wise in particular user's liveRoom
exports.fansRanking = async (req, res) => {
  try {
    if (!req.query.type || !req.query.userId) {
      return res.status(200).json({ status: false, message: "Oops ! Invalid details!" });
    }

    let start, end;
    const type = req.query.type.trim().toLowerCase() || "daily";
    const userId = new mongoose.Types.ObjectId(req.query.userId);

    if (type === "daily") {
      start = new Date();
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "weekly") {
      const today = new Date();
      const currentDateCopy = new Date(today.getTime());

      const offset = currentDateCopy.getDay() === 0 ? 6 : currentDateCopy.getDay() - 1;
      start = new Date(currentDateCopy.setDate(currentDateCopy.getDate() - offset));
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "monthly") {
      start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid" });
    }

    console.log("start", start);
    console.log("end  ", end);

    const [user, history] = await Promise.all([
      User.findById(userId),
      FansRanking.aggregate([
        {
          $match: {
            type: 0,
            diamond: { $ne: 0 },
            roomId: userId,
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "userId",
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
          $lookup: {
            from: "levels",
            localField: "user.level",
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
          $group: {
            _id: "$userId",
            userId: { $first: "$user._id" },
            name: { $first: "$user.name" },
            image: { $first: "$user.image" },
            uniqueId: { $first: "$user.uniqueId" },
            level: { $first: "$level.name" },
            levelImage: { $first: "$level.image" },
            totalSpentDiamond: { $sum: "$diamond" },
          },
        },
        { $sort: { totalSpentDiamond: -1 } },
        {
          $group: {
            _id: null,
            totalDiamond: { $sum: "$totalSpentDiamond" },
            data: { $push: "$$ROOT" },
          },
        },
        {
          $project: {
            _id: 0,
            totalDiamond: 1,
            data: 1,
          },
        },
      ]),
    ]);

    if (!user) {
      return res.status(200).json({ status: false, message: "User not found!" });
    }

    return res.status(200).json({ status: true, message: "Success!", data: history });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//retrive history spending diamond wise (user ranking spending)
exports.fetchUserSpendingRankings = async (req, res) => {
  try {
    const type = req.query.type.trim().toLowerCase() || "daily";
    let start, end;

    if (type === "daily") {
      start = new Date();
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "weekly") {
      const today = new Date();
      const offset = today.getDay() === 0 ? 6 : today.getDay() - 1;

      start = new Date(today.setDate(today.getDate() - offset));
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "monthly") {
      start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid" });
    }

    const history = await Wallet.aggregate([
      {
        $match: {
          isIncome: false,
          diamond: { $ne: null },
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId", //_id of the user who spend diamond
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "levels",
          localField: "user.level",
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
        $group: {
          _id: "$user._id",
          userId: { $first: "$user._id" },
          name: { $first: "$user.name" },
          image: { $first: "$user.image" },
          uniqueId: { $first: "$user.uniqueId" },
          level: { $first: "$level.name" },
          levelImage: { $first: "$level.image" },
          totalSpentDiamond: { $sum: "$diamond" },
        },
      },
      {
        $sort: { totalSpentDiamond: -1 },
      },
    ]);

    return res.status(200).json({ status: true, message: "Success", data: history });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//retrive history receiving rCoin wise (host ranking receiving)
exports.fetchHostReceivingRankings = async (req, res) => {
  try {
    const type = req.query.type.trim().toLowerCase() || "daily";
    let start, end;

    if (type === "daily") {
      start = new Date();
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "weekly") {
      const today = new Date();
      const offset = today.getDay() === 0 ? 6 : today.getDay() - 1;

      start = new Date(today.setDate(today.getDate() - offset));
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "monthly") {
      start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid" });
    }

    const history = await Wallet.aggregate([
      {
        $match: {
          isIncome: true,
          rCoin: { $ne: null },
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId", //_id of the user who earn coin
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          "user.isHost": true,
        },
      },
      {
        $lookup: {
          from: "levels",
          localField: "user.level",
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
        $group: {
          _id: "$user._id",
          userId: { $first: "$user._id" },
          name: { $first: "$user.name" },
          image: { $first: "$user.image" },
          uniqueId: { $first: "$user.uniqueId" },
          level: { $first: "$level.name" },
          levelImage: { $first: "$level.image" },
          totalEarnrCoin: { $sum: "$rCoin" },
        },
      },
      {
        $sort: { totalEarnrCoin: -1 },
      },
    ]);

    return res.status(200).json({ status: true, message: "Success", data: history });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//retrive history receiving commission rCoin wise (agency ranking receiving)
exports.fetchAgencyReceivingRankings = async (req, res) => {
  try {
    const type = req.query.type.trim().toLowerCase() || "daily";
    let start, end;

    if (type === "daily") {
      start = new Date();
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "weekly") {
      const today = new Date();
      const offset = today.getDay() === 0 ? 6 : today.getDay() - 1;

      start = new Date(today.setDate(today.getDate() - offset));
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else if (type === "monthly") {
      start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      start.setHours(0, 0, 0, 0);

      end = new Date();
      end.setHours(23, 59, 59, 999);
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid" });
    }

    const history = await Agency.aggregate([
      {
        $match: {
          currentCoin: { $ne: 0 },
          createdAt: { $gte: start, $lte: end },
        },
      },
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
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          "user.isAgency": true,
        },
      },
      {
        $lookup: {
          from: "levels",
          localField: "user.level",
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
        $group: {
          _id: "$user._id",
          userId: { $first: "$user._id" },
          name: { $first: "$user.name" },
          image: { $first: "$user.image" },
          uniqueId: { $first: "$user.uniqueId" },
          level: { $first: "$level.name" },
          levelImage: { $first: "$level.image" },
          totalEarnrCoin: { $sum: "$currentCoin" },
        },
      },
      {
        $sort: { totalEarnrCoin: -1 },
      },
    ]);

    return res.status(200).json({ status: true, message: "Success", data: history });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};


// Toggle audio room active status
exports.toggleRoomStatus = async (req, res) => {
  try {
    const { liveUserId, isActive, isHostExists } = req.body;

    if (!liveUserId) {
      return res.status(200).json({ status: false, message: "liveUserId is required!" });
    }

    const lookupConditions = [];
    if (mongoose.Types.ObjectId.isValid(liveUserId)) {
      const objectId = new mongoose.Types.ObjectId(liveUserId);
      lookupConditions.push({ _id: objectId }, { liveUserId: objectId });
    }

    const liveUser = await LiveUser.findOne(
      lookupConditions.length > 0 ? { $or: lookupConditions } : { liveUserId }
    );

    if (!liveUser) {
      return res.status(200).json({ status: false, message: "Audio room not found!" });
    }

    liveUser.isActive = isActive !== undefined ? isActive : !liveUser.isActive;
    if (typeof isHostExists === "boolean") {
      liveUser.isHostExists = isHostExists;
    }
    await liveUser.save();

    return res.status(200).json({
      status: true,
      message: `Room ${liveUser.isActive ? 'activated' : 'deactivated'} successfully!`,
      liveUser: {
        ...liveUser._doc,
        view: getParticipantCount(liveUser),
      }
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// Fix existing audio rooms - set isHostExists to true for all active audio rooms
exports.fixAudioRooms = async (req, res) => {
  try {
    const result = await LiveUser.updateMany(
      { audio: true, isActive: true },
      { $set: { isHostExists: true } }
    );

    return res.status(200).json({
      status: true,
      message: "Audio rooms fixed successfully!",
      updated: result.modifiedCount
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ✅ NEW: Delete audio room permanently
exports.deleteAudioRoom = async (req, res) => {
  try {
    const { liveUserId } = req.body;
    
    if (!liveUserId) {
      return res.status(400).json({ 
        status: false, 
        message: "liveUserId is required" 
      });
    }
    
    // Find the room first to get liveStreamingId
    const room = await LiveUser.findOne({ 
      liveUserId: liveUserId,
      audio: true 
    });
    
    if (!room) {
      return res.status(404).json({ 
        status: false, 
        message: "Room not found" 
      });
    }
    
    await trackHostWorkEnd(
      room.liveUserId,
      room.liveStreamingId,
      true,
      "ROOM_END"
    );

    // Delete the room
    await LiveUser.findByIdAndDelete(room._id);
    
    // Emit socket event to notify all users
    if (global.io) {
      global.io.emit("room_deleted", { 
        liveUserId: liveUserId,
        liveStreamingId: room.liveStreamingId 
      });
      
      // Kick all users from the room
      global.io.in(room.liveStreamingId).emit("room_force_close", {
        message: "Room has been deleted by the host"
      });
    }
    
    console.log(`✅ Room deleted successfully: ${room._id}`);
    
    return res.status(200).json({ 
      status: true, 
      message: "Room deleted successfully" 
    });
    
  } catch (error) {
    console.error("Error deleting room:", error);
    return res.status(500).json({ 
      status: false, 
      error: error.message || "Server Error"
    });
  }
};
