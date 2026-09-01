const mongoose = require("mongoose");

const RoleApplication = require("./roleApplication.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const Agency = require("../agency/agency.model");
const HostProfile = require("../hostProfile/hostProfile.model");
const User = require("../user/user.model");
const config = require("../../config");
const { findUserByUniqueId } = require("../../util/findUserByUniqueId");
const {
  agencyHasActiveBd,
  resolveCountryManagerId,
} = require("../../util/countryDownline");
const {
  notifyRoleApplyPending,
  notifyRoleApplyAccepted,
  notifyRoleApplyRejected,
  notifyRoleActivationInvite,
  markInviteChatCardResponded,
} = require("../chat/applicationStatusChat.service");

const TARGET_ROLES = ["agency", "bd", "sub_admin", "direct_seller"];

/**
 * Review routing agreed with the client:
 * - agency      -> reviewed by the BD whose code the applicant typed
 * - bd/sub_admin-> always go to the master admin queue (no middle layer)
 *
 * Direct add from an upline panel:
 * - BD adds an agency              -> the user must activate it first
 * - Sub Admin adds BD / Direct Seller -> created immediately
 * - Country Manager adds Sub Admin / BD / Direct Seller immediately,
 *   or Agency (needs activation)
 */
const REVIEWER_ROLE = { agency: "bd" };
const ASSIGNER_ROLE = {
  agency: "bd",
  bd: "sub_admin",
  sub_admin: "country_manager",
  direct_seller: "sub_admin",
};
/** Country Manager may also assign these from the User App portal. */
const CM_EXTRA_ASSIGN_ROLES = ["bd", "agency", "direct_seller"];
const NEEDS_USER_ACTIVATION = ["agency"];

const ok = (res, payload) => res.status(200).json({ status: true, ...payload });
const fail = (res, message, code = 200) =>
  res.status(code).json({ status: false, message });

const parseRoomType = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") return fallback;
  return Number(value) === 1 ? 1 : 0;
};

const roleLabel = (role) => String(role || "").replace("_", " ");

const generateProfileId = (roleType) => {
  const prefix = { sub_admin: "SUB", bd: "BD", direct_seller: "DSL" }[roleType] || "MA";
  return `${prefix}${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(
    Math.random() * 90 + 10
  )}`;
};

function buildUserLoginFlags(roleType, accountId) {
  const id = String(accountId);
  if (roleType === "bd") {
    return {
      isBD: true,
      bdLoginString: "https://bd.luplive.com/?id=" + id,
    };
  }
  if (roleType === "sub_admin") {
    return { isSubAdmin: true, subAdminLoginString: config.PHONE_PANEL_PATH + "?id=" + id };
  }
  if (roleType === "direct_seller") {
    return {
      isReseller: true,
      resellerLoginString: config.RESELLER_PATH + "?id=" + id,
    };
  }
  return null;
}

/** Does this user already hold the role being requested? */
const alreadyHolds = async (userId, targetRole, roomType) => {
  if (targetRole === "agency") {
    const agency = await Agency.findOne({
      user: userId,
      roomType,
      isActive: true,
    })
      .select("bd")
      .lean();
    if (!agency) return false;
    return agencyHasActiveBd(agency);
  }
  return Boolean(
    await ManagementAccount.exists({ user: userId, roleType: targetRole, isActive: true })
  );
};

const findActiveAgencyForUser = (userId, roomType) =>
  Agency.findOne({ user: userId, roomType, isActive: true });

/** Shared guard rules before any role record is created. */
const assertEligible = async (user, targetRole, roomType) => {
  if (user.isBlock) return "This user is blocked by admin";
  if (await alreadyHolds(user._id, targetRole, roomType)) {
    if (targetRole === "agency") {
      return "This agency already has an active BD. Request another BD only after the current BD is removed.";
    }
    return `This user already holds the ${roleLabel(targetRole)} role.`;
  }
  if (targetRole === "agency") {
    const existingAgency = await findActiveAgencyForUser(user._id, roomType);
    if (!existingAgency) {
      const isHostHere = await HostProfile.exists({
        user: user._id,
        roomType,
        isActive: true,
      });
      if (isHostHere) {
        return "This user is already a host for this room type and cannot be an agency.";
      }
    }
  }
  return null;
};

/** Creates the real Agency record once an agency request is approved/activated. */
const createAgencyRecord = async ({
  user,
  roomType,
  bdAccountId,
  countryManagerId,
  details,
}) => {
  // Prefer explicit code, then the app User ID (uniqueId) as the agency code.
  let agencyCode = Number(details?.agencyCode);
  if (!agencyCode && user?.uniqueId != null && user.uniqueId !== "") {
    agencyCode = Number(user.uniqueId);
  }
  if (!agencyCode) {
    // Allocate a free code for this room type.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const candidate = Math.floor(Math.random() * 9000) + 1000;
      // eslint-disable-next-line no-await-in-loop
      const taken = await Agency.exists({ agencyCode: candidate, roomType });
      if (!taken) {
        agencyCode = candidate;
        break;
      }
    }
  } else {
    const taken = await Agency.exists({ agencyCode, roomType });
    if (taken) throw new Error("That agency code is already used for this room type.");
  }
  if (!agencyCode) throw new Error("Could not allocate an agency code. Please try again.");

  const agency = new Agency();
  agency.name = String(details?.name || user.name || "").trim();
  agency.bankDetails = String(details?.bankDetails || "").trim();
  agency.image = user.image;
  agency.agencyCode = agencyCode;
  agency.uniqueId = user.uniqueId;
  agency.user = user._id;
  agency.mobile = String(details?.phoneNumber || "").trim();
  agency.roomType = roomType;
  agency.bd = bdAccountId || null;
  agency.countryManager = countryManagerId || null;
  agency.isVerified = true;
  await agency.save();

  agency.loginString = config.AGENCY_PATH + "?id=" + agency._id;
  await agency.save();

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        isAgency: true,
        agency: agency._id,
        agencyCode: agency.agencyCode,
        agencyLoginString: agency.loginString,
      },
    }
  );

  return agency;
};

/** Creates the ManagementAccount for bd / sub_admin approvals. */
const createManagementRecord = async ({ user, roleType, roomType, parentId, details }) => {
  let profileId = generateProfileId(roleType);
  if (await ManagementAccount.exists({ profileId })) {
    profileId = generateProfileId(roleType);
  }

  const account = await ManagementAccount.create({
    roleType,
    roomType: roleType === "direct_seller" ? 0 : roomType,
    parent: parentId || null,
    user: user._id,
    profileId,
    name: String(details?.name || user.name || "").trim() || profileId,
    phoneNumber: String(details?.phoneNumber || "").trim(),
    country: String(details?.country || user.country || "").trim(),
    image: user.image || "",
    joinedDate: new Date(),
  });

  const flags = buildUserLoginFlags(roleType, account._id);
  if (flags) {
    const {
      resolveUserPortalRoles,
      portalRoleUserUpdate,
    } = require("../../util/resolveUserPortalRoles");
    const resolved = await resolveUserPortalRoles(user._id);
    // Resolve from live seats, then force this seat's production login URL so a
    // LAN/stale config never leaves the assignee without BD Center access.
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          ...portalRoleUserUpdate(resolved),
          ...flags,
        },
      }
    );
  }

  return account;
};

/** Turns an approved/activated application into the real role record. */
const materialise = async (application) => {
  const user = await User.findById(application.user).select(
    "name uniqueId image country isBlock"
  );
  if (!user) throw new Error("User no longer exists");

  const blocked = await assertEligible(user, application.targetRole, application.roomType);
  if (blocked) throw new Error(blocked);

  if (application.targetRole === "agency") {
    let assignerRole = null;
    if (application.assignedBy) {
      const assigner = await ManagementAccount.findById(application.assignedBy)
        .select("roleType")
        .lean();
      assignerRole = assigner?.roleType || null;
    }
    const assignedByCm = assignerRole === "country_manager";
    const bdAccountId = assignedByCm
      ? null
      : application.reviewer || application.assignedBy;
    const countryManagerId = assignedByCm ? application.assignedBy : null;

    const existing = await findActiveAgencyForUser(user._id, application.roomType);
    if (existing) {
      existing.bd = bdAccountId || null;
      if (countryManagerId) {
        existing.countryManager = countryManagerId;
      } else if (bdAccountId) {
        const bdSeat = await ManagementAccount.findById(bdAccountId)
          .select("roleType parent")
          .lean();
        const cmId = await resolveCountryManagerId(bdSeat);
        if (cmId) existing.countryManager = cmId;
      }
      await existing.save();
      application.createdAgency = existing._id;
      return;
    }

    const agency = await createAgencyRecord({
      user,
      roomType: application.roomType,
      bdAccountId,
      countryManagerId,
      details: application.details,
    });
    application.createdAgency = agency._id;
    return;
  }

  const parentId =
    application.assignedBy ||
    (await ManagementAccount.findOne({
      roleType: ASSIGNER_ROLE[application.targetRole],
      isActive: true,
      roomType: application.roomType,
    })
      .select("_id")
      .lean()
      .then((doc) => doc?._id || null));

  const account = await createManagementRecord({
    user,
    roleType: application.targetRole,
    roomType: application.roomType,
    parentId,
    details: application.details,
  });
  application.createdAccount = account._id;
};

const collectDetails = (body, user) => ({
  name: String(body.name || user?.name || "").trim(),
  uniqueId: String(body.uniqueId || user?.uniqueId || ""),
  phoneNumber: String(body.phoneNumber || "").trim(),
  country: String(body.country || user?.country || "").trim(),
  bankDetails: String(body.bankDetails || "").trim(),
  agencyCode: String(body.agencyCode || "").trim(),
  experience: String(body.experience || "").trim(),
  note: String(body.note || "").trim(),
  ...(body.details && typeof body.details === "object" ? body.details : {}),
});

/**
 * A user applies for a higher role from the Apply Hub.
 * Agency applications need a BD code and land in that BD's inbox; a missing or
 * unknown code is never silently dropped — it goes to the master admin queue.
 */
exports.create = async (req, res) => {
  try {
    const userId = req.body.userId;
    const targetRole = String(req.body.targetRole || "").trim();
    const roomType = parseRoomType(req.body.roomType, 0);
    const referralCode = String(req.body.referralCode || "").trim();

    if (!mongoose.isValidObjectId(userId)) return fail(res, "A valid user is required");
    if (!TARGET_ROLES.includes(targetRole)) {
      return fail(res, "Invalid role. Choose agency, bd, sub_admin or direct_seller.");
    }
    if (targetRole === "direct_seller") {
      return fail(res, "Direct Seller cannot be requested from Apply Hub.");
    }

    const user = await User.findById(userId).select(
      "name uniqueId image country isBlock"
    );
    if (!user) return fail(res, "User does not exist");

    const blocked = await assertEligible(user, targetRole, roomType);
    if (blocked) return fail(res, blocked);

    const existingAgency =
      targetRole === "agency"
        ? await findActiveAgencyForUser(userId, roomType)
        : null;
    const isRebind = Boolean(
      existingAgency && !(await agencyHasActiveBd(existingAgency))
    );
    if (isRebind && !referralCode) {
      return fail(res, "Enter a BD ID to join another BD.");
    }

    const pending = await RoleApplication.exists({
      user: userId,
      targetRole,
      roomType,
      status: 1,
    });
    if (pending) return fail(res, "You already have a pending application for this role.");

    let reviewer = null;
    const reviewerRole = REVIEWER_ROLE[targetRole];
    if (reviewerRole && referralCode) {
      const found = await ManagementAccount.findOne({
        profileId: new RegExp(`^${referralCode}$`, "i"),
        roleType: reviewerRole,
        isActive: true,
      })
        .select("_id roomType")
        .lean();
      if (!found) {
        return fail(res, `No active ${roleLabel(reviewerRole)} found with that ID.`);
      }
      if (found.roomType !== roomType) {
        return fail(res, "That ID belongs to a different room type.");
      }
      reviewer = found._id;
    }

    const application = await RoleApplication.create({
      user: userId,
      targetRole,
      roomType,
      referralCode,
      reviewer,
      origin: "user_apply",
      details: {
        ...collectDetails(req.body, user),
        rebind: isRebind,
      },
    });

    await notifyRoleApplyPending(userId, targetRole, roomType);

    return ok(res, {
      message: reviewer
        ? isRebind
          ? "Request sent. After the BD accepts, this agency will show on that BD list."
          : "Application submitted. It is waiting for review."
        : "Application submitted to the admin for review.",
      data: application,
    });
  } catch (error) {
    console.error("roleApplication.create", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/**
 * An upline adds a user from its own panel.
 * BD -> agency waits for the user to activate it; Sub Admin -> BD and
 * Country Manager -> Sub Admin / BD take effect immediately.
 * Country Manager -> Agency also waits for the user to activate it.
 */
exports.directAssign = async (req, res) => {
  try {
    const accountId = req.body.accountId;
    const targetRole = String(req.body.targetRole || "").trim();
    const uniqueId = String(req.body.uniqueId || "").trim();

    if (!mongoose.isValidObjectId(accountId)) {
      return fail(res, "A valid management account is required");
    }
    if (!TARGET_ROLES.includes(targetRole)) {
      return fail(res, "Invalid role. Choose agency, bd, sub_admin or direct_seller.");
    }
    if (!uniqueId) return fail(res, "Please enter the user ID");

    let assigner = await ManagementAccount.findById(accountId).select(
      "roleType roomType isActive name profileId"
    );
    if (!assigner && mongoose.isValidObjectId(accountId)) {
      // Prefer Sub Admin / CM seats when resolving assigner by app user id.
      const seats = await ManagementAccount.find({
        user: accountId,
        isActive: true,
      })
        .select("roleType roomType isActive name profileId")
        .sort({ createdAt: -1 });
      const assignerPriority = ["country_manager", "sub_admin", "bd"];
      for (const roleType of assignerPriority) {
        assigner = seats.find((s) => s.roleType === roleType);
        if (assigner) break;
      }
      if (!assigner && seats.length) assigner = seats[0];
    }
    if (!assigner || assigner.isActive === false) {
      return fail(res, "Your account was not found or is inactive");
    }

    const isNaturalAssigner = assigner.roleType === ASSIGNER_ROLE[targetRole];
    const isCmExtraAssign =
      assigner.roleType === "country_manager" &&
      CM_EXTRA_ASSIGN_ROLES.includes(targetRole);
    if (!isNaturalAssigner && !isCmExtraAssign) {
      return fail(
        res,
        `Only a ${roleLabel(ASSIGNER_ROLE[targetRole])} can add a ${roleLabel(targetRole)}.`
      );
    }

    const roomType = parseRoomType(req.body.roomType, assigner.roomType);
    if (
      targetRole !== "sub_admin" &&
      targetRole !== "direct_seller" &&
      roomType !== assigner.roomType
    ) {
      return fail(res, "Room type must match your own room type.");
    }

    const user = await findUserByUniqueId(
      uniqueId,
      "name uniqueId image country isBlock"
    );
    if (!user) return fail(res, `No app user found with the ID ${uniqueId}.`);

    const blocked = await assertEligible(user, targetRole, roomType);
    if (blocked) return fail(res, blocked);

    const pending = await RoleApplication.exists({
      user: user._id,
      targetRole,
      roomType,
      status: 1,
    });
    if (pending) {
      return fail(res, "This user already has a pending request for this role.");
    }

    // Agency reviewer is the BD that owns the inbox. CM-assigned agencies have
    // no BD reviewer — they activate from the user's own panel instead.
    const agencyReviewer =
      targetRole === "agency" && assigner.roleType === "bd" ? assigner._id : null;

    const application = new RoleApplication({
      user: user._id,
      targetRole,
      roomType,
      origin: "direct_assign",
      assignedBy: assigner._id,
      reviewer: agencyReviewer,
      details: collectDetails(req.body, user),
    });

    const existingAgency =
      targetRole === "agency"
        ? await findActiveAgencyForUser(user._id, roomType)
        : null;
    const isRebind = Boolean(
      existingAgency && !(await agencyHasActiveBd(existingAgency))
    );
    if (isRebind) {
      await materialise(application);
      application.status = 2;
      application.decidedByType = "reviewer";
      application.decidedBy = assigner._id;
      application.decidedAt = new Date();
      await application.save();
      return ok(res, {
        message: `${user.name || uniqueId} is now listed under your team.`,
        data: application,
        needsActivation: false,
      });
    }

    if (NEEDS_USER_ACTIVATION.includes(targetRole)) {
      await application.save();
      await notifyRoleActivationInvite(user._id, {
        requestId: application._id,
        targetRole,
        roomType,
        assignerName: assigner.name,
        assignerProfileId: assigner.profileId,
      });
      return ok(res, {
        message: `${user.name || uniqueId} was added. It becomes active once the user accepts it.`,
        data: application,
        needsActivation: true,
      });
    }

    await materialise(application);
    application.status = 2;
    application.decidedByType = "reviewer";
    application.decidedBy = assigner._id;
    application.decidedAt = new Date();
    await application.save();

    return ok(res, {
      message: `${user.name || uniqueId} is now a ${roleLabel(targetRole)}.`,
      data: application,
      needsActivation: false,
    });
  } catch (error) {
    console.error("roleApplication.directAssign", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Applications and pending invitations belonging to one user. */
exports.mine = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!mongoose.isValidObjectId(userId)) return fail(res, "A valid user is required");

    const data = await RoleApplication.find({ user: userId })
      .populate("reviewer", "name profileId roleType")
      .populate("assignedBy", "name profileId roleType")
      .sort({ createdAt: -1 })
      .lean();

    return ok(res, { data });
  } catch (error) {
    console.error("roleApplication.mine", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Inbox of a reviewing management account (BD agency applications). */
exports.inbox = async (req, res) => {
  try {
    const accountId = req.query.accountId;
    if (!mongoose.isValidObjectId(accountId)) {
      return fail(res, "A valid account is required");
    }

    let reviewerAccount = await ManagementAccount.findById(accountId);
    if (!reviewerAccount) {
      reviewerAccount = await ManagementAccount.findOne({ user: accountId });
    }

    const reviewerIds = [accountId];
    if (reviewerAccount) {
      reviewerIds.push(String(reviewerAccount._id));
      if (reviewerAccount.user) reviewerIds.push(String(reviewerAccount.user));
    }

    const filter = { reviewer: { $in: reviewerIds }, origin: "user_apply" };
    if (req.query.status) filter.status = Number(req.query.status);

    const data = await RoleApplication.find(filter)
      .populate("user", "name uniqueId image country")
      .sort({ createdAt: -1 })
      .lean();

    return ok(res, { data });
  } catch (error) {
    console.error("roleApplication.inbox", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Accept or reject an application from the reviewing upline's inbox. */
exports.decide = async (req, res) => {
  try {
    const { requestId, accountId } = req.query;
    const type = String(req.query.type || "").toLowerCase();
    if (!mongoose.isValidObjectId(requestId)) return fail(res, "Invalid request");
    if (!["accept", "decline"].includes(type)) {
      return fail(res, "type must be accept or decline");
    }

    const application = await RoleApplication.findById(requestId);
    if (!application) return fail(res, "Request not found");
    if (application.status !== 1) return fail(res, "This request was already decided.");

    // Only the assigned reviewer may decide from a panel.
    if (!mongoose.isValidObjectId(accountId)) {
      return fail(res, "A valid reviewer account is required", 403);
    }

    let reviewerAccount = await ManagementAccount.findById(accountId);
    if (!reviewerAccount) {
      reviewerAccount = await ManagementAccount.findOne({ user: accountId });
    }

    const validReviewerIds = [
      String(accountId),
      ...(reviewerAccount ? [String(reviewerAccount._id), String(reviewerAccount.user || "")] : [])
    ];

    if (!validReviewerIds.includes(String(application.reviewer || ""))) {
      return fail(res, "You cannot decide on this request.", 403);
    }

    if (type === "decline") {
      application.status = 3;
      application.reason = String(req.query.reason || "Rejected");
      application.decidedByType = "reviewer";
      application.decidedBy = accountId;
      application.decidedAt = new Date();
      await application.save();
      await notifyRoleApplyRejected(
        application.user,
        application.targetRole,
        application.roomType,
        application.reason
      );
      return ok(res, { message: "Request rejected.", data: application });
    }

    await materialise(application);
    application.status = 2;
    application.decidedByType = "reviewer";
    application.decidedBy = accountId;
    application.decidedAt = new Date();
    await application.save();
    await notifyRoleApplyAccepted(
      application.user,
      application.targetRole,
      application.roomType
    );

    return ok(res, { message: "Request accepted.", data: application });
  } catch (error) {
    console.error("roleApplication.decide", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** The user accepts or rejects an upline's direct add (agency activation). */
exports.activate = async (req, res) => {
  try {
    const { requestId, userId } = req.query;
    const type = String(req.query.type || "accept").toLowerCase();
    if (!mongoose.isValidObjectId(requestId) || !mongoose.isValidObjectId(userId)) {
      return fail(res, "Invalid request");
    }

    const application = await RoleApplication.findById(requestId);
    if (!application) return fail(res, "Request not found");
    if (String(application.user) !== String(userId)) {
      return fail(res, "This request does not belong to you.", 403);
    }
    if (application.origin !== "direct_assign") {
      return fail(res, "This request does not need activation.");
    }
    if (application.status !== 1) return fail(res, "This request was already decided.");

    if (type === "decline" || type === "reject") {
      application.status = 3;
      application.reason = "Declined by user";
      application.decidedAt = new Date();
      await application.save();
      await markInviteChatCardResponded(application._id, "rejected");
      await notifyRoleApplyRejected(
        application.user,
        application.targetRole,
        application.roomType,
        "Declined by user"
      );
      return ok(res, { message: "Invitation declined.", data: application });
    }

    await materialise(application);
    application.status = 2;
    application.decidedByType = "reviewer";
    application.decidedBy = application.assignedBy || null;
    application.decidedAt = new Date();
    await application.save();
    await markInviteChatCardResponded(application._id, "accepted");
    await notifyRoleApplyAccepted(
      application.user,
      application.targetRole,
      application.roomType
    );

    return ok(res, {
      message: `You are now a ${roleLabel(application.targetRole)}.`,
      data: application,
    });
  } catch (error) {
    console.error("roleApplication.activate", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Master admin oversight: every application, any status. */
exports.adminList = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = Number(req.query.status);
    if (req.query.targetRole) filter.targetRole = req.query.targetRole;
    if (req.query.origin) filter.origin = req.query.origin;
    // "unassigned" = BD / Sub Admin applications that only the admin can decide
    if (String(req.query.adminQueueOnly) === "true") filter.reviewer = null;

    const data = await RoleApplication.find(filter)
      .populate("user", "name uniqueId image country")
      .populate("reviewer", "name profileId roleType")
      .populate("assignedBy", "name profileId roleType")
      .sort({ createdAt: -1 })
      .lean();

    return ok(res, { data });
  } catch (error) {
    console.error("roleApplication.adminList", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** Master admin approve / reject / revoke, overriding any level. */
exports.adminDecide = async (req, res) => {
  try {
    const { requestId } = req.query;
    const type = String(req.query.type || "").toLowerCase();
    if (!mongoose.isValidObjectId(requestId)) return fail(res, "Invalid request");
    if (!["accept", "decline"].includes(type)) {
      return fail(res, "type must be accept or decline");
    }

    const application = await RoleApplication.findById(requestId);
    if (!application) return fail(res, "Request not found");
    if (application.status === 2) {
      return fail(res, "This request was already approved.");
    }

    if (type === "decline") {
      application.status = 3;
      application.reason = String(req.query.reason || "Rejected by admin");
      application.decidedByType = "admin";
      application.decidedAt = new Date();
      await application.save();
      await notifyRoleApplyRejected(
        application.user,
        application.targetRole,
        application.roomType,
        application.reason
      );
      return ok(res, { message: "Request rejected.", data: application });
    }

    await materialise(application);
    application.status = 2;
    application.decidedByType = "admin";
    application.decidedAt = new Date();
    await application.save();
    await notifyRoleApplyAccepted(
      application.user,
      application.targetRole,
      application.roomType
    );

    return ok(res, { message: "Request approved.", data: application });
  } catch (error) {
    console.error("roleApplication.adminDecide", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};

/** User ID lookup used by the "add member" forms before assigning a role. */
exports.lookupUser = async (req, res) => {
  try {
    const uniqueId = String(req.query.uniqueId || "").trim();
    if (!uniqueId) return fail(res, "Please enter a user ID");

    const user = await findUserByUniqueId(
      uniqueId,
      "name uniqueId image country isBlock isAgency isHost",
      { lean: true }
    );
    if (!user) return fail(res, `No app user found with the ID ${uniqueId}.`);

    return ok(res, { data: user });
  } catch (error) {
    console.error("roleApplication.lookupUser", error);
    return fail(res, error.message || "Internal Server Error", 500);
  }
};
