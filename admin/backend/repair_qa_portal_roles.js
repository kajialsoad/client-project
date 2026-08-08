/**
 * Re-activate QA Agency/Host seats and sync User.isAgency / login strings
 * so the Android My Profile shows Agency Center (not User Panel).
 */
const mongoose = require("mongoose");
const User = require("./server/user/user.model");
const Agency = require("./server/agency/agency.model");
const HostProfile = require("./server/hostProfile/hostProfile.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const {
  resolveUserPortalRoles,
  portalRoleUserUpdate,
} = require("./util/resolveUserPortalRoles");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const QA_IDS = [
  880001, 880002, 880003, 880004, 880005, 880006, 880007, 880008, 880009,
  880011, 880012,
];

(async () => {
  await mongoose.connect(MONGODB_URI);

  const users = await User.find({ uniqueId: { $in: QA_IDS } }).select("_id uniqueId name");
  console.log(`Found ${users.length} QA users`);

  for (const u of users) {
    await Agency.updateMany(
      { user: u._id },
      { $set: { isActive: true } }
    );
    await HostProfile.updateMany(
      { user: u._id },
      { $set: { isActive: true } }
    );
    await ManagementAccount.updateMany(
      { user: u._id },
      { $set: { isActive: true } }
    );

    // Ensure agency loginString is production URL
    const agencies = await Agency.find({ user: u._id });
    for (const agency of agencies) {
      agency.isActive = true;
      agency.loginString = `https://agency.luplive.com/?id=${agency._id}`;
      if (!agency.uniqueId) agency.uniqueId = u.uniqueId;
      await agency.save();
    }

    const hosts = await HostProfile.find({ user: u._id });
    for (const host of hosts) {
      host.isActive = true;
      host.hostLoginString = `https://host.luplive.com/hostlogin?id=${u._id}`;
      await host.save();
    }

    const resolved = await resolveUserPortalRoles(u._id);
    await User.updateOne({ _id: u._id }, { $set: portalRoleUserUpdate(resolved) });

    const roles = resolved.roles.map((r) => r.role).join(", ") || "(none → User Panel)";
    console.log(
      `${u.uniqueId} ${u.name}: isAgency=${resolved.flags.isAgency} isHost=${resolved.flags.isHost} roles=[${roles}]`
    );
  }

  await mongoose.disconnect();
  console.log("\nDone. Relogin / refresh profile in the app to see Agency Center.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
