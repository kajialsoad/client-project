/**
 * Phase A QA prep:
 * - Set production commission % for gift chain testing
 * - Create Voice Agency + Voice Host under same CM tree
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./server/user/user.model");
const Agency = require("./server/agency/agency.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const Setting = require("./server/setting/setting.model");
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

const PASSWORDS = {
  880011: "AgencyV880011@Qa",
  880012: "HostV880012@Qa",
};

async function ensureUser(uniqueId, name, password) {
  const hash = await bcrypt.hash(password, 10);
  let user = await User.findOne({ uniqueId });
  if (!user) {
    user = new User({
      uniqueId,
      name,
      username: `qa_${uniqueId}`,
      identity: `qa_${uniqueId}`,
      gender: "Male",
      email: `qa${uniqueId}@luplive.test`,
      country: "Bangladesh",
      loginType: 3,
      rCoin: 50000,
      diamond: 10000,
    });
  }
  user.name = name;
  user.portalPassword = hash;
  user.portalPasswordChangedAt = new Date();
  user.isBlock = false;
  user.gameBlock = false;
  await user.save();
  return user;
}

(async () => {
  await mongoose.connect(MONGODB_URI);

  // Commission for gift chain testing (Host keeps rest after cuts)
  const setting = await Setting.findOne();
  if (setting) {
    setting.agencyCommission = 15;
    setting.bdCommission = 5;
    setting.subAdminCommission = 3;
    setting.countryManagerCommission = 2;
    await setting.save();
    console.log("Commission set:", {
      agency: setting.agencyCommission,
      bd: setting.bdCommission,
      subAdmin: setting.subAdminCommission,
      cm: setting.countryManagerCommission,
    });
  }

  const cm = await ManagementAccount.findOne({
    user: (await User.findOne({ uniqueId: 880006 }).select("_id"))._id,
    roleType: "country_manager",
    isActive: true,
  });
  const bd = await ManagementAccount.findOne({
    user: (await User.findOne({ uniqueId: 880004 }).select("_id"))._id,
    roleType: "bd",
    isActive: true,
  });

  if (!cm || !bd) {
    console.error("CM or BD QA account missing — run seed_qa_demo_accounts.js first");
    process.exit(1);
  }

  const agencyUser = await ensureUser(
    880011,
    "QA Agency Voice",
    PASSWORDS[880011]
  );
  const hostUser = await ensureUser(880012, "QA Host Voice", PASSWORDS[880012]);

  let agency = await Agency.findOne({ user: agencyUser._id, roomType: 1 });
  if (!agency) {
    agency = await Agency.findOne({ agencyCode: 880011, roomType: 1 });
  }
  if (!agency) {
    agency = await Agency.create({
      user: agencyUser._id,
      name: agencyUser.name,
      agencyCode: 880011,
      uniqueId: 880011,
      roomType: 1,
      bd: bd._id,
      countryManager: cm._id,
      isActive: true,
      rCoin: 0,
      loginString: "",
    });
  } else {
    agency.user = agencyUser._id;
    agency.name = agencyUser.name;
    agency.agencyCode = 880011;
    agency.uniqueId = 880011;
    agency.isActive = true;
    agency.bd = bd._id;
    agency.countryManager = cm._id;
    await agency.save();
  }
  agency.loginString = `https://agency.luplive.com/?id=${agency._id}`;
  await agency.save();

  await upsertHostProfile({
    userId: hostUser._id,
    roomType: 1,
    agencyId: agency._id,
    hostLoginString: `https://host.luplive.com/hostlogin?id=${hostUser._id}`,
  });

  for (const u of [agencyUser, hostUser]) {
    const resolved = await resolveUserPortalRoles(u._id);
    await User.updateOne({ _id: u._id }, { $set: portalRoleUserUpdate(resolved) });
  }

  // Force production host/agency URLs on user flags
  await User.updateOne(
    { _id: agencyUser._id },
    { $set: { agencyLoginString: agency.loginString, isAgency: true } }
  );
  await User.updateOne(
    { _id: hostUser._id },
    {
      $set: {
        hostLoginString: `https://host.luplive.com/hostlogin?id=${hostUser._id}`,
        isHost: true,
      },
    }
  );

  console.log("\nVoice QA ready:");
  console.log("880011 / AgencyV880011@Qa  Agency Voice code=880011");
  console.log("880012 / HostV880012@Qa    Host Voice under agency 880011");
  console.log("Agency id:", agency._id.toString());

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
