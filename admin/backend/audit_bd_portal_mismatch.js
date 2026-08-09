const mongoose = require("mongoose");
const {
  resolveUserPortalRoles,
  portalRoleUserUpdate,
} = require("./util/resolveUserPortalRoles");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

(async () => {
  await mongoose.connect(MONGODB_URI);
  const since = new Date(Date.now() - 7 * 864e5);
  const recent = await mongoose.connection
    .collection("managementaccounts")
    .find({ roleType: "bd", createdAt: { $gte: since } })
    .project({
      profileId: 1,
      user: 1,
      isActive: 1,
      roomType: 1,
      parent: 1,
      createdAt: 1,
      name: 1,
    })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  console.log(`Recent BD seats (7d): ${recent.length}`);
  let fixed = 0;
  for (const a of recent) {
    const u = await mongoose.connection.collection("users").findOne(
      { _id: a.user },
      {
        projection: {
          uniqueId: 1,
          name: 1,
          isBD: 1,
          isAgency: 1,
          isHost: 1,
          bdLoginString: 1,
          agencyLoginString: 1,
          hostLoginString: 1,
        },
      }
    );
    const resolved = await resolveUserPortalRoles(a.user);
    const expectedBdUrl = `https://bd.luplive.com/?id=${a._id}`;
    const mismatch =
      !u?.isBD ||
      !String(u?.bdLoginString || "").includes(String(a._id)) ||
      String(u?.bdLoginString || "").includes("192.168");
    console.log(
      JSON.stringify({
        profileId: a.profileId,
        uniqueId: u?.uniqueId,
        name: u?.name,
        active: a.isActive,
        flags: {
          isBD: u?.isBD,
          isAgency: u?.isAgency,
          isHost: u?.isHost,
        },
        bdLogin: u?.bdLoginString,
        expectedBdUrl,
        agencyLogin: u?.agencyLoginString,
        resolvedRoles: resolved.roles.map((r) => r.role),
        mismatch,
      })
    );
    if (a.isActive !== false && mismatch) {
      await mongoose.connection
        .collection("users")
        .updateOne({ _id: a.user }, { $set: portalRoleUserUpdate(resolved) });
      // Force production BD URL even if config had LAN at resolve time
      await mongoose.connection.collection("users").updateOne(
        { _id: a.user },
        {
          $set: {
            isBD: true,
            bdLoginString: expectedBdUrl,
          },
        }
      );
      fixed += 1;
    }
  }

  // Also repair QA BD 880004 specifically
  const qa = await mongoose.connection
    .collection("users")
    .findOne({ uniqueId: 880004 });
  if (qa) {
    const resolved = await resolveUserPortalRoles(qa._id);
    await mongoose.connection
      .collection("users")
      .updateOne({ _id: qa._id }, { $set: portalRoleUserUpdate(resolved) });
    const bdSeat = await mongoose.connection
      .collection("managementaccounts")
      .findOne({ user: qa._id, roleType: "bd", isActive: true });
    if (bdSeat) {
      await mongoose.connection.collection("users").updateOne(
        { _id: qa._id },
        {
          $set: {
            isBD: true,
            bdLoginString: `https://bd.luplive.com/?id=${bdSeat._id}`,
          },
        }
      );
      console.log("Repaired QA 880004 bdLoginString");
    }
  }

  console.log(`Fixed ${fixed} mismatched BD users`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
