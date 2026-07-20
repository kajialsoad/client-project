const HostProfile = require("./hostProfile.model");
const User = require("../user/user.model");

/**
 * Keep legacy User.isHost / hostAgency in sync with HostProfile rows.
 * Prefer Live (0) agency when both profiles are active.
 */
async function syncUserHostFlags(userId) {
  const profiles = await HostProfile.find({
    user: userId,
    isActive: true,
  }).sort({ roomType: 1 });

  if (!profiles.length) {
    await User.updateOne(
      { _id: userId },
      {
        $set: {
          isHost: false,
          hostAgency: null,
          hostLoginString: "",
        },
      }
    );
    return null;
  }

  const preferred = profiles.find((p) => p.roomType === 0) || profiles[0];
  await User.updateOne(
    { _id: userId },
    {
      $set: {
        isHost: true,
        hostAgency: preferred.agency || null,
        hostLoginString: preferred.hostLoginString || "",
        ...(preferred.bankDetails
          ? { bankDetails: preferred.bankDetails }
          : {}),
      },
    }
  );
  return preferred;
}

async function upsertHostProfile({
  userId,
  roomType = 0,
  agencyId = null,
  bankDetails = "",
  hostLoginString = "",
  isActive = true,
}) {
  const profile = await HostProfile.findOneAndUpdate(
    { user: userId, roomType },
    {
      $set: {
        agency: agencyId,
        bankDetails: bankDetails || "",
        hostLoginString: hostLoginString || "",
        isActive,
        ...(isActive ? {} : {}),
      },
      $setOnInsert: {
        user: userId,
        roomType,
        joinedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  await syncUserHostFlags(userId);
  return profile;
}

async function deactivateHostProfile(userId, roomType) {
  const profile = await HostProfile.findOneAndUpdate(
    { user: userId, roomType },
    { $set: { isActive: false } },
    { new: true }
  );
  if (profile) {
    await syncUserHostFlags(userId);
  }
  return profile;
}

async function backfillFromLegacyHosts() {
  const hosts = await User.find({ isHost: true }).select(
    "_id hostAgency bankDetails hostLoginString"
  );
  let created = 0;
  for (const host of hosts) {
    const exists = await HostProfile.exists({
      user: host._id,
      roomType: 0,
    });
    if (exists) continue;
    await HostProfile.create({
      user: host._id,
      roomType: 0,
      agency: host.hostAgency || null,
      bankDetails: host.bankDetails || "",
      hostLoginString: host.hostLoginString || "",
      isActive: true,
      joinedAt: new Date(),
    });
    created += 1;
  }
  return created;
}

module.exports = {
  syncUserHostFlags,
  upsertHostProfile,
  deactivateHostProfile,
  backfillFromLegacyHosts,
};
