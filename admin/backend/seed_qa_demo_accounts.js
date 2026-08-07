/**
 * QA demo accounts for end-to-end testing.
 * Usage: node seed_qa_demo_accounts.js
 *
 * Creates/updates uniqueIds 880001–880009 with portalPassword QaTest@2026
 * and wires CM → Sub Admin → BD → Agency → Host hierarchy (Live roomType 0).
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./server/user/user.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const Agency = require("./server/agency/agency.model");
const CoinSeller = require("./server/coinSeller/coinSeller.model");
const {
  upsertHostProfile,
} = require("./server/hostProfile/hostProfile.service");
const {
  resolveUserPortalRoles,
  portalRoleUserUpdate,
} = require("./util/resolveUserPortalRoles");
const config = require("./config");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const PORTAL_PASSWORDS = {
  880001: "User880001@Qa",
  880002: "Host880002@Qa",
  880003: "Agency880003@Qa",
  880004: "Bd880004@Qa",
  880005: "Sub880005@Qa",
  880006: "Cm880006@Qa",
  880007: "Dsl880007@Qa",
  880008: "Cs880008@Qa",
  880009: "Gift880009@Qa",
};

const ACCOUNTS = [
  { uniqueId: 880001, name: "QA General User", role: "user" },
  { uniqueId: 880002, name: "QA Host Live", role: "host" },
  { uniqueId: 880003, name: "QA Agency Live", role: "agency" },
  { uniqueId: 880004, name: "QA BD Live", role: "bd" },
  { uniqueId: 880005, name: "QA Sub Admin", role: "sub_admin" },
  { uniqueId: 880006, name: "QA Country Manager", role: "country_manager" },
  { uniqueId: 880007, name: "QA Direct Seller", role: "direct_seller" },
  { uniqueId: 880008, name: "QA Coin Seller", role: "coinseller" },
  { uniqueId: 880009, name: "QA Gift Sender", role: "user" },
];

async function ensureUser(def) {
  const passwordHash = await bcrypt.hash(
    PORTAL_PASSWORDS[def.uniqueId] || `Qa${def.uniqueId}@Test`,
    10
  );
  let user = await User.findOne({ uniqueId: def.uniqueId });
  if (!user) {
    user = new User({
      uniqueId: def.uniqueId,
      name: def.name,
      username: `qa_${def.uniqueId}`,
      identity: `qa_${def.uniqueId}`,
      gender: "Male",
      email: `qa${def.uniqueId}@luplive.test`,
      country: "Bangladesh",
      loginType: 3,
      rCoin: 50000,
      diamond: 10000,
    });
  } else {
    user.name = def.name;
  }
  user.portalPassword = passwordHash;
  user.portalPasswordChangedAt = new Date();
  user.isBlock = false;
  await user.save();
  return user;
}

async function ensureManagement(user, roleType, parentId, profilePrefix) {
  let account = await ManagementAccount.findOne({
    user: user._id,
    roleType,
  });
  if (!account) {
    account = await ManagementAccount.create({
      roleType,
      roomType: roleType === "direct_seller" ? 0 : 0,
      parent: parentId || null,
      user: user._id,
      profileId: `${profilePrefix}${String(user.uniqueId).slice(-6)}`,
      name: user.name,
      country: "Bangladesh",
      isActive: true,
      walletCoin: 10000,
      dollar: 100,
    });
  } else {
    account.isActive = true;
    account.parent = parentId || null;
    account.name = user.name;
    await account.save();
  }
  return account;
}

async function ensureAgency(user, bdId, cmId) {
  let agency = await Agency.findOne({ user: user._id, roomType: 0 });
  if (!agency) {
    agency = await Agency.create({
      user: user._id,
      name: user.name,
      agencyCode: Number(user.uniqueId),
      roomType: 0,
      bd: bdId || null,
      countryManager: cmId || null,
      isActive: true,
      rCoin: 0,
      loginString: "",
    });
  } else {
    agency.isActive = true;
    agency.bd = bdId || agency.bd;
    agency.countryManager = cmId || agency.countryManager;
    await agency.save();
  }
  agency.loginString = `${config.AGENCY_PATH}?id=${agency._id}`;
  await agency.save();
  return agency;
}

async function ensureCoinSeller(user, parentDirectSellerId) {
  let cs = await CoinSeller.findOne({ user: user._id, isDelete: false });
  if (!cs) {
    cs = await CoinSeller.create({
      user: user._id,
      coin: 100000,
      parentDirectSeller: parentDirectSellerId || null,
      isDelete: false,
    });
  } else {
    cs.coin = Math.max(Number(cs.coin) || 0, 100000);
    if (parentDirectSellerId) cs.parentDirectSeller = parentDirectSellerId;
    await cs.save();
  }
  return cs;
}

async function syncFlags(userId) {
  const resolved = await resolveUserPortalRoles(userId);
  await User.updateOne({ _id: userId }, { $set: portalRoleUserUpdate(resolved) });
  return resolved;
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  const byRole = {};

  byRole.user = await ensureUser(ACCOUNTS[0]);
  byRole.host = await ensureUser(ACCOUNTS[1]);
  byRole.agency = await ensureUser(ACCOUNTS[2]);
  byRole.bd = await ensureUser(ACCOUNTS[3]);
  byRole.sub_admin = await ensureUser(ACCOUNTS[4]);
  byRole.country_manager = await ensureUser(ACCOUNTS[5]);
  byRole.direct_seller = await ensureUser(ACCOUNTS[6]);
  byRole.coinseller = await ensureUser(ACCOUNTS[7]);
  byRole.gifter = await ensureUser(ACCOUNTS[8]);

  const cm = await ensureManagement(
    byRole.country_manager,
    "country_manager",
    null,
    "CMQA"
  );
  const sub = await ensureManagement(
    byRole.sub_admin,
    "sub_admin",
    cm._id,
    "SUBQA"
  );
  const bd = await ensureManagement(byRole.bd, "bd", sub._id, "BDQA");
  const dsl = await ensureManagement(
    byRole.direct_seller,
    "direct_seller",
    sub._id,
    "DSLQ"
  );
  const agency = await ensureAgency(byRole.agency, bd._id, cm._id);
  await upsertHostProfile({
    userId: byRole.host._id,
    roomType: 0,
    agencyId: agency._id,
    hostLoginString: `${config.HOST_PATH}hostlogin?id=${byRole.host._id}`,
  });
  const coinSeller = await ensureCoinSeller(byRole.coinseller, dsl._id);

  for (const u of Object.values(byRole)) {
    await syncFlags(u._id);
  }

  // Refresh login strings after sync
  const printRow = async (label, uniqueId, portalHint) => {
    const u = await User.findOne({ uniqueId }).select(
      "name uniqueId isHost isAgency isBD isSubAdmin isCountryManager isReseller isCoinSeller agencyLoginString hostLoginString bdLoginString subAdminLoginString countryManagerLoginString resellerLoginString coinSellerLoginString"
    );
    console.log("\n---", label, "---");
    console.log("uniqueId:", uniqueId);
    console.log("password:", PORTAL_PASSWORDS[uniqueId]);
    console.log("name:", u.name);
    console.log("portal:", portalHint);
    if (u.countryManagerLoginString) console.log("CM URL:", u.countryManagerLoginString);
    if (u.subAdminLoginString) console.log("SubAdmin URL:", u.subAdminLoginString);
    if (u.bdLoginString) console.log("BD URL:", u.bdLoginString);
    if (u.agencyLoginString) console.log("Agency URL:", u.agencyLoginString);
    if (u.hostLoginString) console.log("Host URL:", u.hostLoginString);
    if (u.resellerLoginString) console.log("Reseller URL:", u.resellerLoginString);
    if (u.coinSellerLoginString) console.log("CoinSeller URL:", u.coinSellerLoginString);
  };

  console.log("\n========== QA DEMO ACCOUNTS READY ==========");
  console.log("Agency code:", agency.agencyCode);
  console.log("Agency id:", agency._id.toString());
  console.log("CM id:", cm._id.toString());
  console.log("SubAdmin id:", sub._id.toString());
  console.log("BD id:", bd._id.toString());
  console.log("DirectSeller id:", dsl._id.toString());
  console.log("CoinSeller id:", coinSeller._id.toString());
  console.log("Host user id:", byRole.host._id.toString());

  await printRow("General User", 880001, "App only / User Panel");
  await printRow("Host", 880002, "host.luplive.com");
  await printRow("Agency", 880003, "agency.luplive.com");
  await printRow("BD", 880004, "bd.luplive.com");
  await printRow("Sub Admin", 880005, "admin phone-panel");
  await printRow("Country Manager", 880006, "admin phone-panel");
  await printRow("Direct Seller", 880007, "reseller.luplive.com");
  await printRow("Coin Seller", 880008, "coinseller.luplive.com");
  await printRow("Gift Sender", 880009, "App only (send gifts in live)");

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
