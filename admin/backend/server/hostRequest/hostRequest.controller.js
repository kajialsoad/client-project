const HostRequest = require("./hostRequest.model");

//import model
const mongoose = require("mongoose");
const User = require("../user/user.model");
const Agency = require("../agency/agency.model");
const HostProfile = require("../hostProfile/hostProfile.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const { upsertHostProfile } = require("../hostProfile/hostProfile.service");
const { cmOwnsAgency } = require("../../util/countryDownline");

const { HOST_PATH } = require("../../config");
const config = require("../../config");
const { findUserByUniqueId } = require("../../util/findUserByUniqueId");
const {
  notifyHostApplyPending,
  notifyHostApplyAccepted,
  notifyHostApplyRejected,
  notifyHostInviteAction,
  markInviteChatCardResponded,
} = require("../chat/applicationStatusChat.service");

const parseRoomType = (value) => (Number(value) === 1 ? 1 : 0);

//create host request by particular user
exports.createRequest = async (req, res) => {
  try {
    if (!req.body.userId || !req.body.name || !req.body.mobileNumber) {
      return res.status(200).json({ status: false, message: "Oops ! Invalid details." });
    }

    const roomType = parseRoomType(req.body.roomType);
    const user = await User.findOne({ _id: req.body.userId });
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not found." });
    }

    if (user.isAgency) {
      return res.status(200).json({ status: false, message: "User is already an agency.cannot be a host" });
    }

    const alreadyHostForRoom = await HostProfile.exists({
      user: user._id,
      roomType,
      isActive: true,
    });
    if (alreadyHostForRoom) {
      return res.status(200).json({
        status: false,
        message: `User is already a ${roomType === 1 ? "Voice" : "Live"} host.`,
      });
    }

    if (user.isBlock) {
      return res.status(200).json({ status: false, message: "you are blocked by admin!" });
    }

    const uniqueId = req.body.uniqueId || user.uniqueId || "";
    const country = req.body.country || user.country || "";

    const buildPayload = (agencyCode) => ({
      user: user._id,
      name: req.body.name ? req.body.name : "",
      uniqueId: uniqueId,
      country: country,
      bankDetails: req.body.bankDetails ? req.body.bankDetails.trim() : "",
      bio: req.body.bio ? req.body.bio : "",
      agencyCode: agencyCode || null,
      type: agencyCode ? 1 : 2,
      profileImage: req?.files?.profileImage
        ? (config.baseURL || config.SERVER_PATH) + req?.files?.profileImage[0].path
        : "",
      document: req?.files?.document
        ? (config.baseURL || config.SERVER_PATH) + req?.files?.document[0].path
        : "",
      mobile: req.body.mobileNumber || "",
      roomType,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    if (req.body.agencyCode) {
      const agency = await Agency.findOne({
        agencyCode: req.body.agencyCode?.trim(),
        roomType,
      });
      if (!agency) {
        return res.status(200).json({
          status: false,
          message: "agency does not found with that agency code for this room type.",
        });
      }

      const [pendingExistRequest, declinedExistRequest] = await Promise.all([
        HostRequest.exists({ user: user._id, status: 1, roomType }),
        HostRequest.findOne({ user: user._id, status: 3, roomType }),
      ]);

      if (pendingExistRequest) {
        return res.status(200).json({
          status: false,
          message: "You have already sent the host request to the agency.",
        });
      } else if (declinedExistRequest) {
        await declinedExistRequest.deleteOne();
        await HostRequest.create(buildPayload(req.body.agencyCode));
        await notifyHostApplyPending(user._id, req.body.agencyCode, roomType);
        return res.status(200).json({
          status: true,
          message: "Host request already declined by admin and new request has been created.",
        });
      } else {
        await HostRequest.create(buildPayload(req.body.agencyCode));
        await notifyHostApplyPending(user._id, req.body.agencyCode, roomType);
        return res.status(200).json({ status: true, message: "Host request send to admin." });
      }
    } else {
      const [pendingExistRequest, declinedExistRequest] = await Promise.all([
        HostRequest.exists({ user: user._id, status: 1, roomType }),
        HostRequest.findOne({ user: user._id, status: 3, roomType }),
      ]);

      if (pendingExistRequest) {
        return res.status(200).json({
          status: false,
          message: "You have already sent the host request to the admin.",
        });
      } else if (declinedExistRequest) {
        await declinedExistRequest.deleteOne();
        await HostRequest.create(buildPayload(null));
        await notifyHostApplyPending(user._id, null, roomType);
        return res.status(200).json({
          status: true,
          message: "Host request already declined by admin and new request has been created.",
        });
      } else {
        await HostRequest.create(buildPayload(null));
        await notifyHostApplyPending(user._id, null, roomType);
        return res.status(200).json({ status: true, message: "Host request send to admin." });
      }
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//accept or decline host request by admin
exports.acceptOrDecline = async (req, res) => {
  try {
    if (!req.query.requestId || !req.query.type) {
      return res.status(200).json({ status: false, message: "Oops ! Invalid details." });
    }

    const request = await HostRequest.findById(req.query.requestId);
    if (!request) {
      return res.status(200).json({ status: false, message: "Host Request does not found!" });
    }

    if (request.status == 2) {
      return res.status(200).json({
        status: false,
        message: "host request already accepted by the admin.",
      });
    }

    if (request.status == 3) {
      return res.status(200).json({
        status: false,
        message: "host request already declined by the admin.",
      });
    }

    const user = await User.findOne({ _id: request.user });
    if (!user) {
      return res.status(200).json({ status: false, message: "User does not found!" });
    }

    if (user.isBlock) {
      return res.status(200).json({ status: false, message: "you are blocked by admin!" });
    }

    const roomType = parseRoomType(
      req.query.roomType !== undefined ? req.query.roomType : request.roomType
    );

    if (req.query.type === "accept") {
      const agency = await Agency.findOne({
        agencyCode: request.agencyCode || req.query.agencyCode,
        roomType,
      });

      if (!agency) {
        return res.status(200).json({ status: false, message: "agency does not found" });
      }

      if (user?.isAgency) {
        await HostRequest.updateOne(
          { _id: request._id },
          {
            $set: {
              status: 3,
              reason: "User is already an agency",
              date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
            },
          }
        );

        return res.status(200).json({ status: false, message: "User is already an agency cannot be a host" });
      }

      const alreadyHostForRoom = await HostProfile.exists({
        user: user._id,
        roomType,
        isActive: true,
      });
      if (alreadyHostForRoom) {
        await HostRequest.updateOne(
          { _id: request._id },
          {
            $set: {
              status: 3,
              reason: "User is already a host for this room type",
              date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
            },
          }
        );

        return res.status(200).json({
          status: false,
          message: "User is already a host for this room type.",
        });
      }

      const hostLoginString = HOST_PATH + "hostlogin?id=" + request.user;

      await Promise.all([
        HostRequest.updateOne(
          { _id: request._id },
          {
            $set: {
              status: 2,
              roomType,
              date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
              agencyCode: agency.agencyCode || req.query.agencyCode,
            },
          }
        ),
        upsertHostProfile({
          userId: request.user,
          roomType,
          agencyId: agency._id,
          bankDetails: request?.bankDetails || "",
          hostLoginString,
          isActive: true,
        }),
        User.findOneAndUpdate(
          { _id: request.user },
          {
            $set: {
              name: request.name,
              bankDetails: request?.bankDetails,
              bio: request.bio,
            },
          }
        ),
      ]);

      await notifyHostApplyAccepted(
        request.user,
        agency.agencyCode || request.agencyCode,
        roomType
      );

      return res.status(200).json({
        status: true,
        message: "Host request accepted.",
        roomType,
      });
    } else if (req.query.type === "decline") {
      await HostRequest.updateOne(
        { _id: request._id },
        {
          $set: {
            status: 3,
            reason: req.query.reason,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          },
        }
      );

      await notifyHostApplyRejected(
        request.user,
        request.agencyCode,
        parseRoomType(request.roomType),
        req.query.reason
      );

      return res.status(200).json({
        status: true,
        message: "Host request declined.",
      });
    } else {
      return res.status(200).json({ status: false, message: "type must be passed valid." });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//get all requests
exports.index = async (req, res) => {
  try {
    if (!req.query.type) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details!" });
    }

    const start = req.query.start ? parseInt(req.query.start) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;

    let typeQuery = {};
    if (req.query.type !== "All") {
      typeQuery.status = parseInt(req.query.type);
    }
    if (req.query.roomType !== undefined && req.query.roomType !== "") {
      typeQuery.roomType = Number(req.query.roomType) === 1 ? 1 : 0;
    }

    const [total, request] = await Promise.all([
      HostRequest.countDocuments({ ...typeQuery }),
      HostRequest.find({ ...typeQuery })
        .populate("user", "name userName image")
        .skip((start - 1) * limit)
        .limit(limit)
        .sort({ createdAt: 1 }),
    ]);

    return res.status(200).json({
      status: true,
      message: "Host Request fetch successfully!",
      total: total,
      data: request,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

//add agency
exports.addAgency = async (req, res) => {
  try {
    if (!req.query.requestId || !req.query.agencyId) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details!" });
    }

    const request = await HostRequest.findById(req.query.requestId);
    if (!request) {
      return res.status(200).json({ status: false, message: "Request does not found!" });
    }

    if (request.type !== 2) {
      return res.status(200).json({
        status: false,
        message: "This request has already  an agency!",
      });
    }

    const agency = await Agency.findOne({ agencyCode: req.query.agencyId });
    if (!agency) {
      return res.status(200).json({ status: false, message: "Agency does not found!" });
    }

    request.agencyCode = agency.agencyCode;
    request.type = 1;
    await request.save();

    return res.status(200).json({
      status: true,
      message: "Agency added successfully!",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

exports.getAgencyWise = async (req, res) => {
  try {
    if (!req.query.agencyId || !req.query.type) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details!" });
    }

    const agency = await Agency.findById(req.query.agencyId);
    if (!agency) {
      return res.status(200).json({ status: false, message: "Agency does not found!" });
    }

    let typeQuery = {};

    typeQuery.status = parseInt(req.query.type);
    if (req.query.roomType !== undefined && req.query.roomType !== "") {
      typeQuery.roomType = Number(req.query.roomType) === 1 ? 1 : 0;
    }
    const data = await HostRequest.find({
      agencyCode: agency.agencyCode,
      ...typeQuery,
    }).populate("user", "name uniqueId userName image");

    return res.status(200).json({ status: true, data: data });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

// Host applications belonging to one user (used by the in-app Host Apply screen)
exports.myRequests = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details!" });
    }

    const query = { user: userId };
    if (req.query.roomType !== undefined && req.query.roomType !== "") {
      query.roomType = Number(req.query.roomType) === 1 ? 1 : 0;
    }

    const data = await HostRequest.find(query)
      .select("agencyCode status roomType date name uniqueId createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ status: true, data });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/**
 * Agency invites a user to become its host, using the app user ID.
 * Nothing changes for the user until they accept it from their own panel.
 */
exports.invite = async (req, res) => {
  try {
    const uniqueId = String(req.body.uniqueId || "").trim();
    const agencyId = req.body.agencyId;
    const agencyCodeRaw = String(req.body.agencyCode || "").trim();
    const accountId = req.body.accountId;
    if (!uniqueId || (!agencyId && !agencyCodeRaw)) {
      return res.status(200).json({
        status: false,
        message: "Agency and user ID are required.",
      });
    }

    const roomTypeHint = parseRoomType(req.body.roomType);
    let agency = null;
    if (agencyId && mongoose.isValidObjectId(agencyId)) {
      agency = await Agency.findById(agencyId).select(
        "agencyCode roomType isActive name user countryManager bd"
      );
    }
    if (!agency && agencyCodeRaw) {
      const asNumber = Number(agencyCodeRaw);
      const codeQuery = Number.isFinite(asNumber)
        ? { $or: [{ agencyCode: asNumber }, { uniqueId: asNumber }] }
        : { agencyCode: agencyCodeRaw };
      agency = await Agency.findOne({
        ...codeQuery,
        roomType: roomTypeHint,
        isActive: true,
      }).select("agencyCode roomType isActive name user countryManager bd");
    }
    if (!agency || agency.isActive === false) {
      return res.status(200).json({ status: false, message: "Agency not found." });
    }

    if (accountId && mongoose.isValidObjectId(accountId)) {
      const assigner = await ManagementAccount.findById(accountId).select(
        "roleType isActive"
      );
      if (assigner && assigner.isActive !== false && assigner.roleType === "country_manager") {
        const owned = await cmOwnsAgency(assigner._id, agency);
        if (!owned) {
          return res.status(200).json({
            status: false,
            message: "This agency is not in your country.",
          });
        }
      }
    }

    const roomType = parseRoomType(
      req.body.roomType !== undefined ? req.body.roomType : agency.roomType
    );
    if (roomType !== agency.roomType) {
      return res
        .status(200)
        .json({ status: false, message: "Room type must match the agency." });
    }

    const user = await findUserByUniqueId(
      uniqueId,
      "name uniqueId country image isBlock isAgency"
    );
    if (!user) {
      return res
        .status(200)
        .json({ status: false, message: `No app user found with the ID ${uniqueId}.` });
    }
    if (user.isBlock) {
      return res.status(200).json({ status: false, message: "This user is blocked by admin." });
    }
    if (user.isAgency) {
      return res
        .status(200)
        .json({ status: false, message: "This user is an agency and cannot be a host." });
    }

    const alreadyHost = await HostProfile.exists({ user: user._id, roomType, isActive: true });
    if (alreadyHost) {
      return res.status(200).json({
        status: false,
        message: `This user is already a ${roomType === 1 ? "Voice" : "Live"} host.`,
      });
    }

    const pending = await HostRequest.exists({ user: user._id, status: 1, roomType });
    if (pending) {
      return res
        .status(200)
        .json({ status: false, message: "This user already has a pending host request." });
    }

    const request = await HostRequest.create({
      user: user._id,
      name: user.name || "",
      uniqueId: String(user.uniqueId || ""),
      country: user.country || "",
      profileImage: user.image || "",
      agencyCode: String(agency.agencyCode || ""),
      mobile: String(req.body.mobileNumber || "").trim(),
      type: 1,
      status: 1,
      origin: "agency_invite",
      roomType,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });

    await notifyHostInviteAction(user._id, {
      requestId: request._id,
      agencyCode: agency.agencyCode,
      agencyName: agency.name,
      roomType,
      agencyUserId: agency.user,
    });

    return res.status(200).json({
      status: true,
      message: `Invitation sent to ${user.name || uniqueId}.`,
      data: request,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};

/** The invited user accepts or declines an agency's host invitation. */
exports.respondToInvite = async (req, res) => {
  try {
    const { requestId, userId } = req.query;
    const type = String(req.query.type || "accept").toLowerCase();
    if (!requestId || !userId) {
      return res.status(200).json({ status: false, message: "Oops! Invalid details!" });
    }

    const request = await HostRequest.findById(requestId);
    if (!request) {
      return res.status(200).json({ status: false, message: "Invitation not found." });
    }
    if (String(request.user) !== String(userId)) {
      return res
        .status(403)
        .json({ status: false, message: "This invitation does not belong to you." });
    }
    if (request.origin !== "agency_invite") {
      return res
        .status(200)
        .json({ status: false, message: "This request is not an invitation." });
    }
    if (request.status !== 1) {
      return res.status(200).json({ status: false, message: "This invitation was already answered." });
    }

    if (type === "decline" || type === "reject") {
      request.status = 3;
      request.reason = "Declined by user";
      request.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      await request.save();
      await markInviteChatCardResponded(request._id, "rejected");
      await notifyHostApplyRejected(
        request.user,
        request.agencyCode,
        parseRoomType(request.roomType),
        "Declined by user"
      );
      return res.status(200).json({ status: true, message: "Invitation declined." });
    }

    const roomType = parseRoomType(request.roomType);
    const agency = await Agency.findOne({ agencyCode: request.agencyCode, roomType });
    if (!agency) {
      return res.status(200).json({ status: false, message: "Agency no longer exists." });
    }

    const alreadyHost = await HostProfile.exists({ user: request.user, roomType, isActive: true });
    if (alreadyHost) {
      return res.status(200).json({
        status: false,
        message: "You are already a host for this room type.",
      });
    }

    await Promise.all([
      upsertHostProfile({
        userId: request.user,
        roomType,
        agencyId: agency._id,
        bankDetails: request.bankDetails || "",
        hostLoginString: HOST_PATH + "hostlogin?id=" + request.user,
        isActive: true,
      }),
      HostRequest.updateOne(
        { _id: request._id },
        {
          $set: {
            status: 2,
            date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
          },
        }
      ),
    ]);

    await markInviteChatCardResponded(request._id, "accepted");
    await notifyHostApplyAccepted(request.user, agency.agencyCode, roomType);

    return res.status(200).json({
      status: true,
      message: `You are now a host of ${agency.name || "the agency"}.`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};
