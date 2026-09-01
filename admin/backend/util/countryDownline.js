const ManagementAccount = require("../server/managementAccount/managementAccount.model");
const Agency = require("../server/agency/agency.model");
const HostProfile = require("../server/hostProfile/hostProfile.model");
const User = require("../server/user/user.model");
const RoleApplication = require("../server/roleApplication/roleApplication.model");

const BD_REMOVED_REASON =
  "The BD was removed. Send a new request to another BD from the Requests page.";

async function resolveCountryManagerId(account) {
  if (!account) return null;
  if (account.roleType === "country_manager") return account._id;
  let parentId = account.parent;
  for (let i = 0; i < 6 && parentId; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const parent = await ManagementAccount.findById(parentId)
      .select("roleType parent")
      .lean();
    if (!parent) return null;
    if (parent.roleType === "country_manager") return parent._id;
    parentId = parent.parent;
  }
  return null;
}

/** True when this management seat sits under the given Country Manager. */
async function accountInCmCountry(cmId, account) {
  if (!account || !cmId) return false;
  if (String(account._id) === String(cmId)) return true;
  let current = account;
  for (let i = 0; i < 6; i += 1) {
    if (!current.parent) return false;
    if (String(current.parent) === String(cmId)) return true;
    // eslint-disable-next-line no-await-in-loop
    current = await ManagementAccount.findById(current.parent)
      .select("parent roleType")
      .lean();
    if (!current) return false;
    if (current.roleType === "country_manager") {
      return String(current._id) === String(cmId);
    }
  }
  return false;
}

async function cmOwnsManagementMember(cmId, member) {
  return accountInCmCountry(cmId, member);
}

async function cmOwnsAgency(cmId, agency) {
  if (!agency || !cmId) return false;
  if (String(agency.countryManager || "") === String(cmId)) return true;
  if (agency.bd) {
    const bd = await ManagementAccount.findById(agency.bd)
      .select("roleType parent isActive")
      .lean();
    if (bd && (await accountInCmCountry(cmId, bd))) return true;
  }
  return false;
}

async function cmOwnsHost(cmId, hostProfile, roomType = 0) {
  if (!hostProfile) return false;
  let agencyId = hostProfile.agency || null;
  if (!agencyId && hostProfile.user) {
    const profile = await HostProfile.findOne({
      user: hostProfile.user,
      roomType: hostProfile.roomType ?? roomType,
      isActive: true,
    })
      .select("agency")
      .lean();
    agencyId = profile?.agency || null;
  }
  if (!agencyId) return false;
  const agency = await Agency.findById(agencyId).lean();
  if (!agency) return false;
  return cmOwnsAgency(cmId, agency);
}

/**
 * Every active Sub Admin, BD, Agency, Host, and Direct Seller under this CM.
 * Hierarchy is the country — not a free-text country string.
 */
async function collectCountryDownline(cmId, roomType = 0) {
  const subAdmins = await ManagementAccount.find({
    parent: cmId,
    roleType: "sub_admin",
    isActive: true,
    roomType,
  })
    .populate("user", "name image uniqueId isBlock")
    .sort({ createdAt: -1 });

  const subIds = subAdmins.map((row) => row._id);
  const parentIds = [cmId, ...subIds];

  const bds = await ManagementAccount.find({
    roleType: "bd",
    isActive: true,
    roomType,
    parent: { $in: parentIds },
  })
    .populate("user", "name image uniqueId isBlock")
    .sort({ createdAt: -1 });

  const bdIds = bds.map((row) => row._id);
  const agencyFilter = {
    isActive: true,
    roomType,
    $or: [{ countryManager: cmId }],
  };
  if (bdIds.length) agencyFilter.$or.push({ bd: { $in: bdIds } });

  const agencies = await Agency.find(agencyFilter)
    .populate("user", "name image uniqueId isBlock")
    .sort({ createdAt: -1 });

  const agencyIds = agencies.map((row) => row._id);
  const hosts = [];
  if (agencyIds.length) {
    const hostProfiles = await HostProfile.find({
      agency: { $in: agencyIds },
      isActive: true,
      roomType,
    })
      .populate("user", "name image uniqueId rCoin currentCoin isBlock")
      .lean();

    const seen = new Set();
    hostProfiles.forEach((profile) => {
      if (!profile.user) return;
      const userId = String(profile.user._id || profile.user);
      seen.add(userId);
      hosts.push({
        _id: profile.user._id,
        hostProfileId: profile._id,
        name: profile.user.name,
        uniqueId: profile.user.uniqueId,
        image: profile.user.image,
        rCoin: profile.user.rCoin,
        currentCoin: profile.user.currentCoin,
        isBlock: profile.user.isBlock === true,
        agency: profile.agency,
        roomType: profile.roomType,
      });
    });

    const legacyHosts = await User.find({
      isHost: true,
      hostAgency: { $in: agencyIds },
      _id: { $nin: [...seen] },
    })
      .select("name image uniqueId rCoin currentCoin isBlock hostAgency")
      .lean();
    legacyHosts.forEach((user) => {
      hosts.push({
        _id: user._id,
        name: user.name,
        uniqueId: user.uniqueId,
        image: user.image,
        rCoin: user.rCoin,
        currentCoin: user.currentCoin,
        isBlock: user.isBlock === true,
        agency: user.hostAgency,
        roomType,
      });
    });
  }

  const directSellers = await ManagementAccount.find({
    parent: { $in: parentIds },
    roleType: "direct_seller",
    isActive: true,
  })
    .populate("user", "name image uniqueId")
    .sort({ createdAt: -1 });

  return { subAdmins, bds, agencies, hosts, directSellers };
}

/**
 * Remove a BD without banning or deactivating anyone underneath.
 * Agencies stay active with bd=null (parked under the CM when one exists).
 * Hosts and app users keep isAgency / isHost / isBlock unchanged.
 */
async function orphanAgenciesFromBd(bdAccount) {
  const cmId = await resolveCountryManagerId(bdAccount);
  const filter = { bd: bdAccount._id, isActive: true };
  const update = { bd: null };
  if (cmId) update.countryManager = cmId;
  const result = await Agency.updateMany(filter, { $set: update });
  await RoleApplication.updateMany(
    { reviewer: bdAccount._id, status: 1 },
    {
      $set: {
        status: 3,
        reason: BD_REMOVED_REASON,
        decidedAt: new Date(),
      },
    }
  );
  return result.modifiedCount || 0;
}

/** Move a Sub Admin's children up to the CM so the country tree stays intact. */
async function reparentChildrenToUpline(account) {
  if (!account || account.roleType !== "sub_admin") return 0;
  const result = await ManagementAccount.updateMany(
    { parent: account._id, isActive: true },
    { $set: { parent: account.parent || null } }
  );
  return result.modifiedCount || 0;
}

async function agencyHasActiveBd(agency) {
  if (!agency?.bd) return false;
  return Boolean(
    await ManagementAccount.exists({ _id: agency.bd, isActive: true })
  );
}

module.exports = {
  BD_REMOVED_REASON,
  resolveCountryManagerId,
  accountInCmCountry,
  cmOwnsManagementMember,
  cmOwnsAgency,
  cmOwnsHost,
  collectCountryDownline,
  orphanAgenciesFromBd,
  reparentChildrenToUpline,
  agencyHasActiveBd,
};
