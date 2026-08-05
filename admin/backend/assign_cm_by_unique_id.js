/**
 * One-off: assign Country Manager to an app user by uniqueId.
 * Usage: node assign_cm_by_unique_id.js 4444
 */
const mongoose = require("mongoose");
const User = require("./server/user/user.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const {
  resolveUserPortalRoles,
  portalRoleUserUpdate,
} = require("./util/resolveUserPortalRoles");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const UNIQUE_ID = Number(process.argv[2] || 4444);

const generateProfileId = () =>
  `CM${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(
    Math.random() * 90 + 10
  )}`;

async function main() {
  await mongoose.connect(MONGODB_URI);

  const user = await User.findOne({ uniqueId: UNIQUE_ID }).select(
    "_id name uniqueId image country isCountryManager countryManagerLoginString"
  );

  if (!user) {
    console.log(`ERROR: No user found with uniqueId ${UNIQUE_ID}`);
    process.exit(1);
  }

  console.log(
    `User: ${user._id.toString()} | ${user.name} | uniqueId: ${user.uniqueId}`
  );

  let account = await ManagementAccount.findOne({
    user: user._id,
    roleType: "country_manager",
    isActive: true,
  });

  if (account) {
    console.log(
      `Already has active CM account: ${account.profileId} (${account._id.toString()})`
    );
  } else {
    const inactive = await ManagementAccount.findOne({
      user: user._id,
      roleType: "country_manager",
      isActive: false,
    });

    if (inactive) {
      inactive.isActive = true;
      inactive.name = user.name || inactive.name;
      if (user.image) inactive.image = user.image;
      await inactive.save();
      account = inactive;
      console.log(
        `Reactivated CM account: ${account.profileId} (${account._id.toString()})`
      );
    } else {
      account = await ManagementAccount.create({
        roleType: "country_manager",
        roomType: 0,
        parent: null,
        user: user._id,
        profileId: generateProfileId(),
        name: user.name || `User ${UNIQUE_ID}`,
        image: user.image || "",
        country: user.country || "",
        isActive: true,
      });
      console.log(
        `Created CM account: ${account.profileId} (${account._id.toString()})`
      );
    }
  }

  const resolved = await resolveUserPortalRoles(user._id);
  await User.updateOne({ _id: user._id }, { $set: portalRoleUserUpdate(resolved) });

  const updated = await User.findById(user._id).select(
    "name uniqueId isCountryManager countryManagerLoginString"
  );

  console.log("Synced user flags:");
  console.log("  isCountryManager:", updated.isCountryManager);
  console.log("  countryManagerLoginString:", updated.countryManagerLoginString);
  console.log(
    "  roles:",
    resolved.roles.map((r) => `${r.role} (${r.label})`).join(", ") || "none"
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
