const Agency = require("../server/agency/agency.model");
const CoinSeller = require("../server/coinSeller/coinSeller.model");
const ManagementAccount = require("../server/managementAccount/managementAccount.model");
const HostProfile = require("../server/hostProfile/hostProfile.model");
const config = require("../config");

/**
 * Display preference when a plain user id is opened in phone-panel.
 * Multiple management seats can coexist (e.g. BD + Country Manager).
 */
const MANAGEMENT_PRIORITY = [
  "country_manager",
  "sub_admin",
  "bd",
  "direct_seller",
];

const MANAGEMENT_LABELS = {
  country_manager: "Country Manager Center",
  sub_admin: "Sub Admin Center",
  bd: "BD Center",
  direct_seller: "Direct Seller Center",
};

/**
 * Live portal roles for a User App account.
 * Every active seat is kept — BD + Country Manager both show until that
 * specific seat is removed/deactivated. Stale User booleans cannot unlock
 * panels that no longer have a live record.
 */
async function resolveUserPortalRoles(userId) {
  if (!userId) {
    return emptyResult();
  }

  const [agency, coinSeller, managementAccounts, hostProfile] = await Promise.all([
    Agency.findOne({ user: userId, isActive: true })
      .select("_id agencyCode roomType loginString")
      .lean(),
    CoinSeller.findOne({ user: userId, isDelete: false })
      .select("_id coin")
      .lean(),
    ManagementAccount.find({ user: userId, isActive: true })
      .select("_id roleType profileId")
      .lean(),
    HostProfile.findOne({ user: userId, isActive: true })
      .select("_id roomType hostLoginString")
      .lean(),
  ]);

  const roles = [];
  const flags = {
    isAgency: false,
    isHost: false,
    isCoinSeller: false,
    isBD: false,
    isReseller: false,
    isSubAdmin: false,
    isCountryManager: false,
  };
  const loginStrings = {
    agencyLoginString: "",
    hostLoginString: "",
    coinSellerLoginString: "",
    bdLoginString: "",
    resellerLoginString: "",
    subAdminLoginString: "",
    countryManagerLoginString: "",
    userPanelLoginString: "",
  };

  if (agency) {
    flags.isAgency = true;
    loginStrings.agencyLoginString =
      agency.loginString || `${config.AGENCY_PATH}?id=${agency._id}`;
    roles.push({
      role: "agency",
      label: "Agency Center",
      panelId: String(agency._id),
      agencyCode: agency.agencyCode,
      roomType: agency.roomType,
    });
  }

  if (hostProfile) {
    flags.isHost = true;
    loginStrings.hostLoginString =
      hostProfile.hostLoginString ||
      `${config.HOST_PATH}hostlogin?id=${userId}`;
    roles.push({
      role: "host",
      label: "Host Center",
      panelId: String(userId),
      roomType: hostProfile.roomType,
    });
  }

  if (coinSeller) {
    flags.isCoinSeller = true;
    loginStrings.coinSellerLoginString = `${config.COINSELLER_PATH}?id=${coinSeller._id}`;
    roles.push({
      role: "coinseller",
      label: "Coin Seller Center",
      panelId: String(coinSeller._id),
    });
  }

  for (const account of managementAccounts) {
    const id = String(account._id);
    const roleType = account.roleType;
    if (!MANAGEMENT_LABELS[roleType]) continue;

    roles.push({
      role: roleType,
      label: MANAGEMENT_LABELS[roleType],
      panelId: id,
      profileId: account.profileId,
    });

    switch (roleType) {
      case "country_manager":
        flags.isCountryManager = true;
        loginStrings.countryManagerLoginString = `${config.PHONE_PANEL_PATH}?id=${id}`;
        break;
      case "sub_admin":
        flags.isSubAdmin = true;
        loginStrings.subAdminLoginString = `${config.PHONE_PANEL_PATH}?id=${id}`;
        break;
      case "bd":
        flags.isBD = true;
        // Always production BD origin — never inherit a stale LAN base from env.
        loginStrings.bdLoginString = `https://bd.luplive.com/?id=${id}`;
        break;
      case "direct_seller":
        flags.isReseller = true;
        loginStrings.resellerLoginString = `${config.RESELLER_PATH}?id=${id}`;
        break;
      default: {
        const _exhaustive = roleType;
        void _exhaustive;
        break;
      }
    }
  }

  let primaryManagementRole = null;
  for (const roleType of MANAGEMENT_PRIORITY) {
    if (managementAccounts.some((a) => a.roleType === roleType)) {
      primaryManagementRole = roleType;
      break;
    }
  }

  const hasAnyPortalRole = roles.length > 0;
  loginStrings.userPanelLoginString = `${config.PHONE_PANEL_PATH}?id=${userId}`;

  return {
    roles,
    flags,
    loginStrings,
    primaryManagementRole,
    hasAnyPortalRole,
    isRegularUser: !hasAnyPortalRole,
  };
}

function emptyResult() {
  return {
    roles: [],
    flags: {
      isAgency: false,
      isHost: false,
      isCoinSeller: false,
      isBD: false,
      isReseller: false,
      isSubAdmin: false,
      isCountryManager: false,
    },
    loginStrings: {
      agencyLoginString: "",
      hostLoginString: "",
      coinSellerLoginString: "",
      bdLoginString: "",
      resellerLoginString: "",
      subAdminLoginString: "",
      countryManagerLoginString: "",
      userPanelLoginString: "",
    },
    primaryManagementRole: null,
    hasAnyPortalRole: false,
    isRegularUser: true,
  };
}

/** Flattened $set payload to keep User documents in sync with live roles. */
function portalRoleUserUpdate(resolved) {
  return {
    ...resolved.flags,
    agencyLoginString: resolved.loginStrings.agencyLoginString,
    hostLoginString: resolved.loginStrings.hostLoginString,
    coinSellerLoginString: resolved.loginStrings.coinSellerLoginString,
    bdLoginString: resolved.loginStrings.bdLoginString,
    resellerLoginString: resolved.loginStrings.resellerLoginString,
    subAdminLoginString: resolved.loginStrings.subAdminLoginString,
    countryManagerLoginString: resolved.loginStrings.countryManagerLoginString,
  };
}

module.exports = {
  MANAGEMENT_PRIORITY,
  resolveUserPortalRoles,
  portalRoleUserUpdate,
};
