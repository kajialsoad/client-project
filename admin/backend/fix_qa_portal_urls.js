const mongoose = require("mongoose");
const User = require("./server/user/user.model");
const Agency = require("./server/agency/agency.model");
const HostProfile = require("./server/hostProfile/hostProfile.model");
const {
  resolveUserPortalRoles,
  portalRoleUserUpdate,
} = require("./util/resolveUserPortalRoles");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

(async () => {
  await mongoose.connect(MONGODB_URI);
  const agency = await Agency.findOne({ agencyCode: 880003 });
  if (agency) {
    agency.loginString = `https://agency.luplive.com/?id=${agency._id}`;
    await agency.save();
  }
  const host = await User.findOne({ uniqueId: 880002 });
  if (host) {
    await HostProfile.updateOne(
      { user: host._id, roomType: 0 },
      {
        $set: {
          hostLoginString: `https://host.luplive.com/hostlogin?id=${host._id}`,
        },
      }
    );
  }
  for (const uid of [
    880001, 880002, 880003, 880004, 880005, 880006, 880007, 880008, 880009,
  ]) {
    const u = await User.findOne({ uniqueId: uid });
    if (!u) continue;
    const r = await resolveUserPortalRoles(u._id);
    await User.updateOne({ _id: u._id }, { $set: portalRoleUserUpdate(r) });
    const updated = await User.findById(u._id).select(
      "uniqueId name agencyLoginString hostLoginString bdLoginString subAdminLoginString countryManagerLoginString resellerLoginString coinSellerLoginString"
    );
    console.log(uid, updated.name);
    console.log("  agency:", updated.agencyLoginString);
    console.log("  host:", updated.hostLoginString);
    console.log("  bd:", updated.bdLoginString);
    console.log("  sub:", updated.subAdminLoginString);
    console.log("  cm:", updated.countryManagerLoginString);
    console.log("  reseller:", updated.resellerLoginString);
    console.log("  cs:", updated.coinSellerLoginString);
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
