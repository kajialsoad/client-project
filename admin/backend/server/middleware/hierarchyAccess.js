const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const config = require("../../config");
const Admin = require("../admin/admin.model");
const Staff = require("../staff/staff.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const Agency = require("../agency/agency.model");
const User = require("../user/user.model");
const HostProfile = require("../hostProfile/hostProfile.model");
const { resolveUserPortalRoles } = require("../../util/resolveUserPortalRoles");
const { cmOwnsAgency, cmOwnsHost } = require("../../util/countryDownline");

const UNAUTHORIZED_MESSAGE = "Unauthorized access...";

const deny = (res) => {
  res.status(403).json({ status: false, message: UNAUTHORIZED_MESSAGE });
  return false;
};

const asId = (value) => {
  if (!value) return "";
  if (value._id) return String(value._id);
  return String(value);
};

const decodeAuthHeader = async (req) => {
  const header = req.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;
  if (!token) return null;

  let decoded;
  try {
    decoded = jwt.verify(token, config.JWT_SECRET);
  } catch (error) {
    return null;
  }
  if (!decoded || !decoded._id) return null;

  if (decoded.type === "staff") {
    return { userId: decoded._id, userType: "staff", roleType: null, linkedUserId: null };
  }
  if (decoded.type === "admin") {
    return { userId: decoded._id, userType: "admin", roleType: null, linkedUserId: null };
  }
  if (decoded.type === "portal") {
    return { userId: decoded._id, userType: "portal", roleType: null, linkedUserId: decoded._id };
  }

  return {
    userId: decoded._id,
    userType: null,
    roleType: null,
    linkedUserId: null,
    rawId: decoded._id,
    agencyCode: decoded.agencyCode,
  };
};

const lookupTypelessAuth = async (userId) => {
  const mgmt = await ManagementAccount.findById(userId)
    .select("roleType isActive user")
    .lean();
  if (mgmt && mgmt.isActive !== false) {
    return {
      userId: mgmt._id,
      userType: "management",
      roleType: mgmt.roleType,
      linkedUserId: mgmt.user || null,
    };
  }

  const admin = await Admin.findById(userId).select("_id").lean();
  if (admin) {
    return { userId: admin._id, userType: "admin", roleType: null, linkedUserId: null };
  }

  const staff = await Staff.findById(userId).select("_id isActive").lean();
  if (staff && staff.isActive !== false) {
    return { userId: staff._id, userType: "staff", roleType: null, linkedUserId: null };
  }

  const agency = await Agency.findById(userId).select("_id user isActive").lean();
  if (agency) {
    return {
      userId: agency._id,
      userType: "agency",
      roleType: "agency",
      linkedUserId: agency.user || null,
    };
  }

  return null;
};

/**
 * Identity for hierarchy checks. Uses `req.auth` from checkAccess
 * (`userId`, `userType`, `roleType`) — not `req.user.role`, which is never set.
 *
 * When checkAccess did not run (legacy agency magic-link routes), the
 * Authorization JWT is decoded here. Callers with only the static app key
 * cannot be identified; asserts then allow (legacy) so those portals keep
 * working. Identified BD / Agency / CM / Sub Admin are scoped.
 */
const resolveRequester = async (req) => {
  let auth = req.auth && req.auth.userId ? req.auth : null;
  if (!auth) {
    auth = await decodeAuthHeader(req);
  }
  if (!auth) {
    // Public phone-panel sends only the app key. The simulator still passes
    // viewerId + role so a BD/agency list is not the entire catalog.
    const viewerId = [req.query?.viewerId, req.query?.accountId, req.body?.viewerId]
      .map((value) => asId(value))
      .find((value) => mongoose.isValidObjectId(value));
    const role = String(req.query?.role || req.query?.roleType || req.body?.role || "")
      .toLowerCase()
      .replace(/-/g, "_");
    if (viewerId && role) {
      return {
        userType: "query",
        roleType: role,
        accountId: viewerId,
        linkedUserId: null,
        unrestricted: false,
      };
    }
    return null;
  }

  if (!auth.userType && auth.userId) {
    const lookedUp = await lookupTypelessAuth(auth.userId);
    if (lookedUp) auth = { ...auth, ...lookedUp };
  }

  if (auth.userType === "admin" || auth.userType === "staff") {
    return {
      userType: auth.userType,
      roleType: null,
      accountId: auth.userId,
      linkedUserId: null,
      unrestricted: true,
    };
  }

  if (auth.userType === "agency" || auth.roleType === "agency") {
    return {
      userType: "agency",
      roleType: "agency",
      accountId: auth.userId,
      linkedUserId: auth.linkedUserId || null,
      unrestricted: false,
    };
  }

  if (auth.userType === "management" && auth.roleType) {
    return {
      userType: "management",
      roleType: auth.roleType,
      accountId: auth.userId,
      linkedUserId: auth.linkedUserId || null,
      unrestricted: false,
    };
  }

  if (auth.userType === "portal" || (!auth.roleType && auth.userId)) {
    const resolved = await resolveUserPortalRoles(auth.userId);
    if (resolved.primaryManagementRole) {
      const seat = (resolved.roles || []).find((row) => row.role === resolved.primaryManagementRole);
      return {
        userType: "portal",
        roleType: resolved.primaryManagementRole,
        accountId: seat?.panelId || null,
        linkedUserId: auth.userId,
        unrestricted: false,
      };
    }
    if (resolved.flags.isAgency) {
      const agencyRole = (resolved.roles || []).find((row) => row.role === "agency");
      return {
        userType: "portal",
        roleType: "agency",
        accountId: agencyRole?.panelId || null,
        linkedUserId: auth.userId,
        unrestricted: false,
      };
    }
    if (resolved.flags.isHost) {
      return {
        userType: "portal",
        roleType: "host",
        accountId: null,
        linkedUserId: auth.userId,
        unrestricted: false,
      };
    }
  }

  return null;
};

const getBdIdsUnder = async (accountId, roleType) => {
  if (!accountId) return [];
  if (roleType === "bd") return [accountId];

  if (roleType === "sub_admin") {
    const bds = await ManagementAccount.find({
      parent: accountId,
      roleType: "bd",
      isActive: true,
    })
      .select("_id")
      .lean();
    return bds.map((row) => row._id);
  }

  if (roleType === "country_manager") {
    const subAdmins = await ManagementAccount.find({
      parent: accountId,
      roleType: "sub_admin",
      isActive: true,
    })
      .select("_id")
      .lean();
    const parentIds = [accountId, ...subAdmins.map((row) => row._id)];
    const bds = await ManagementAccount.find({
      parent: { $in: parentIds },
      roleType: "bd",
      isActive: true,
    })
      .select("_id")
      .lean();
    return bds.map((row) => row._id);
  }

  return [];
};

const getAccessibleAgencyIds = async (requester) => {
  if (!requester || requester.unrestricted) return null;

  const role = requester.roleType;
  if (role === "agency") {
    return requester.accountId ? [requester.accountId] : [];
  }

  if (role === "bd") {
    const agencies = await Agency.find({ bd: requester.accountId }).select("_id").lean();
    return agencies.map((row) => row._id);
  }

  if (role === "sub_admin") {
    const bdIds = await getBdIdsUnder(requester.accountId, "sub_admin");
    if (!bdIds.length) return [];
    const agencies = await Agency.find({ bd: { $in: bdIds } }).select("_id").lean();
    return agencies.map((row) => row._id);
  }

  if (role === "country_manager") {
    const bdIds = await getBdIdsUnder(requester.accountId, "country_manager");
    const filter = {
      $or: [{ countryManager: requester.accountId }],
    };
    if (bdIds.length) filter.$or.push({ bd: { $in: bdIds } });
    const agencies = await Agency.find(filter).select("_id").lean();
    return agencies.map((row) => row._id);
  }

  return [];
};

const getAgencyMongoFilter = async (req) => {
  const requester = await resolveRequester(req);
  if (!requester || requester.unrestricted) return {};

  const ids = await getAccessibleAgencyIds(requester);
  if (!ids || !ids.length) return { _id: { $in: [] } };
  return { _id: { $in: ids } };
};

const getHostMongoFilter = async (req) => {
  const requester = await resolveRequester(req);
  if (!requester || requester.unrestricted) return {};

  if (requester.roleType === "host" && requester.linkedUserId) {
    return { _id: requester.linkedUserId };
  }

  const ids = await getAccessibleAgencyIds(requester);
  if (!ids || !ids.length) return { hostAgency: { $in: [] } };
  return { hostAgency: { $in: ids } };
};

const agencyOwnedByRequester = async (requester, agency) => {
  if (!agency) return false;
  if (!requester) return true;
  if (requester.unrestricted) return true;

  const role = requester.roleType;
  if (role === "agency") {
    return asId(agency._id) === asId(requester.accountId);
  }
  if (role === "bd") {
    return asId(agency.bd) === asId(requester.accountId);
  }
  if (role === "sub_admin") {
    if (!agency.bd) return false;
    const bd = await ManagementAccount.findById(agency.bd).select("parent roleType isActive").lean();
    return Boolean(
      bd &&
        bd.isActive !== false &&
        bd.roleType === "bd" &&
        asId(bd.parent) === asId(requester.accountId)
    );
  }
  if (role === "country_manager") {
    return cmOwnsAgency(requester.accountId, agency);
  }
  return false;
};

const resolveHostAgencyId = async (host) => {
  if (!host) return null;
  if (host.hostAgency) return host.hostAgency;
  if (host.agency) return host.agency;

  const userId = host._id || host.user;
  if (!userId || !mongoose.isValidObjectId(userId)) return null;

  const profile = await HostProfile.findOne({
    user: userId,
    isActive: true,
  })
    .select("agency")
    .sort({ roomType: 1 })
    .lean();
  if (profile?.agency) return profile.agency;

  if (host.hostAgency === undefined) {
    const user = await User.findById(userId).select("hostAgency isHost").lean();
    return user?.hostAgency || null;
  }
  return null;
};

const hostOwnedByRequester = async (requester, host) => {
  if (!host) return false;
  if (!requester) return true;
  if (requester.unrestricted) return true;

  if (requester.roleType === "host") {
    return asId(host._id || host.user) === asId(requester.linkedUserId);
  }

  const agencyId = await resolveHostAgencyId(host);
  if (!agencyId) return false;
  const agency = await Agency.findById(agencyId).lean();
  if (!agency) return false;

  if (requester.roleType === "country_manager") {
    return cmOwnsHost(requester.accountId, { user: host._id || host.user, agency: agencyId });
  }

  return agencyOwnedByRequester(requester, agency);
};

const assertAgencyOwnedByRequester = async (req, agency, res) => {
  const requester = await resolveRequester(req);
  const allowed = await agencyOwnedByRequester(requester, agency);
  if (!allowed) return deny(res);
  return true;
};

const assertHostOwnedByRequester = async (req, host, res) => {
  const requester = await resolveRequester(req);
  const allowed = await hostOwnedByRequester(requester, host);
  if (!allowed) return deny(res);
  return true;
};

const assertAgencyAccess = async (req, res, agency) =>
  assertAgencyOwnedByRequester(req, agency, res);

const assertHostAccess = async (req, res, host) =>
  assertHostOwnedByRequester(req, host, res);

const applyAgencyIndexScope = async (req, filter) => {
  const extra = await getAgencyMongoFilter(req);
  Object.assign(filter, extra);
  return { denied: false };
};

const applyHostIndexScope = async (req, matchQuery) => {
  const extra = await getHostMongoFilter(req);
  Object.assign(matchQuery, extra);
  return { denied: false };
};

module.exports = {
  UNAUTHORIZED_MESSAGE,
  resolveRequester,
  getAccessibleAgencyIds,
  getAgencyMongoFilter,
  getHostMongoFilter,
  assertAgencyOwnedByRequester,
  assertHostOwnedByRequester,
  assertAgencyAccess,
  assertHostAccess,
  applyAgencyIndexScope,
  applyHostIndexScope,
};
