const RelationLevel = require("../relationLevel/relationLevel.model");
const Svga = require("../svga/svga.model");
const Frame = require("../avatarFrame/avatarFrame.model");
const RelationshipRewardEntitlement = require("./relationshipRewardEntitlement.model");
const RelationshipRewardGrant = require("./relationshipRewardGrant.model");

const DAY_MS = 24 * 60 * 60 * 1000;

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeRewardGiftType(type) {
  const normalized = normalizeText(type);
  if (["anti_effect", "antieffect", "arrival_effect", "arrivaleffect"].includes(normalized)) {
    return { rewardType: "anti_effect", storeItemType: "svga", displayName: "Anti Effect" };
  }

  if (["exclusive_frame", "exclusiveframe", "frame", "avatar_frame", "avatarframe"].includes(normalized)) {
    return { rewardType: "exclusive_frame", storeItemType: "frame", displayName: "Exclusive Frame" };
  }

  return null;
}

function buildLegacyRewardKey(storeItemType, imagePath) {
  return `${storeItemType}:${normalizeText(imagePath).slice(0, 180)}`;
}

function normalizeRelationTypeForRewardKey(relationType) {
  const normalized = normalizeText(relationType);
  if (normalized === "couple") return "cp";
  return normalized === "friend" ? "friend" : normalized;
}

function buildRewardKey(relationType, level, giftIndex, config) {
  const normalizedRelationType = normalizeRelationTypeForRewardKey(relationType);
  const levelId = level?._id ? String(level._id) : normalizeText(level?.name || "level");
  const rewardType = config?.rewardType || "reward";
  return `${normalizedRelationType}:${levelId}:${rewardType}:${Math.max(0, Number(giftIndex || 0))}`;
}

function addDays(date, days) {
  return new Date(date.getTime() + Math.max(0, toNumber(days, 0)) * DAY_MS);
}

function isEntitlementActive(entitlement, now = new Date()) {
  if (!entitlement || entitlement.ownershipEndedAt) {
    return false;
  }

  const expiresAt = entitlement.expiresAt ? new Date(entitlement.expiresAt) : null;
  if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
    return false;
  }

  return expiresAt.getTime() > now.getTime();
}

async function getCoupleLevels() {
  return RelationLevel.find({ type: "couple" }).sort({ target: 1 });
}

async function findExistingRewardStoreItem({ config, rewardKey, legacyRewardKey, level, giftIndex }) {
  if (config.storeItemType === "svga") {
    let item = await Svga.findOne({
      rewardManaged: true,
      $or: [{ relationRewardKey: rewardKey }, ...(legacyRewardKey ? [{ relationRewardKey: legacyRewardKey }] : [])],
    });

    if (!item && level?._id) {
      const grant = await RelationshipRewardGrant.findOne({
        relationLevelId: level._id,
        giftIndex,
        rewardType: config.rewardType,
        svga: { $ne: null },
      })
        .sort({ updatedAt: -1 })
        .select("svga");

      if (grant?.svga) {
        item = await Svga.findById(grant.svga);
      }
    }

    return item;
  }

  let item = await Frame.findOne({
    rewardManaged: true,
    $or: [{ relationRewardKey: rewardKey }, ...(legacyRewardKey ? [{ relationRewardKey: legacyRewardKey }] : [])],
  });

  if (!item && level?._id) {
    const grant = await RelationshipRewardGrant.findOne({
      relationLevelId: level._id,
      giftIndex,
      rewardType: config.rewardType,
      frame: { $ne: null },
    })
      .sort({ updatedAt: -1 })
      .select("frame");

    if (grant?.frame) {
      item = await Frame.findById(grant.frame);
    }
  }

  return item;
}

async function ensureRewardStoreItem({ config, rewardKey, legacyRewardKey, gift, relationType, level, giftIndex }) {
  const sharedFields = {
    image: gift.image || "",
    diamond: 0,
    name: `${relationType === "cp" ? "CP" : "Friend"} ${level?.name || ""} ${config.displayName}`.trim(),
    validity: Math.max(0, toNumber(gift.validity, 0)),
    validityType: "day",
    validationTag: "Relationship Reward",
    rewardManaged: true,
    relationRewardKey: rewardKey,
    relationRewardType: config.rewardType,
  };

  if (config.storeItemType === "svga") {
    let item = await findExistingRewardStoreItem({ config, rewardKey, legacyRewardKey, level, giftIndex });
    if (!item) {
      item = await new Svga({
        ...sharedFields,
        thumbnail: gift.image || "",
      }).save();
    } else {
      item.image = sharedFields.image;
      item.thumbnail = gift.image || item.thumbnail || "";
      item.name = sharedFields.name;
      item.validity = sharedFields.validity;
      item.validityType = sharedFields.validityType;
      item.validationTag = sharedFields.validationTag;
      item.rewardManaged = true;
      item.relationRewardKey = rewardKey;
      item.relationRewardType = config.rewardType;
      await item.save();
    }

    return { storeItemType: "svga", rewardKey, svga: item, frame: null };
  }

  let item = await findExistingRewardStoreItem({ config, rewardKey, legacyRewardKey, level, giftIndex });
  if (!item) {
    item = await new Frame({
      ...sharedFields,
      exclusive: false,
      exclusiveFor: [],
    }).save();
  } else {
    item.image = sharedFields.image;
    item.name = sharedFields.name;
    item.validity = sharedFields.validity;
    item.validityType = sharedFields.validityType;
    item.validationTag = sharedFields.validationTag;
    item.rewardManaged = true;
    item.relationRewardKey = rewardKey;
    item.relationRewardType = config.rewardType;
    await item.save();
  }

  return { storeItemType: "frame", rewardKey, svga: null, frame: item };
}

async function syncLevelRewardStoreItems(level) {
  if (!level?._id) {
    return [];
  }

  const relationType = normalizeRelationTypeForRewardKey(level.type);
  const gifts = Array.isArray(level.gifts) ? level.gifts : [];
  const syncedItems = [];

  for (let giftIndex = 0; giftIndex < gifts.length; giftIndex += 1) {
    const gift = gifts[giftIndex];
    if (!gift?.image) {
      continue;
    }

    const config = normalizeRewardGiftType(gift.type);
    if (!config) {
      continue;
    }

    const rewardKey = buildRewardKey(relationType, level, giftIndex, config);
    const legacyRewardKey = buildLegacyRewardKey(config.storeItemType, gift.image);
    const item = await ensureRewardStoreItem({
      config,
      rewardKey,
      legacyRewardKey,
      gift,
      relationType,
      level,
      giftIndex,
    });
    if (item) {
      syncedItems.push(item);
    }
  }

  return syncedItems;
}

async function extendRewardEntitlement(binding, level, gift, giftIndex, now = new Date()) {
  if (!binding || !level || !gift?.image) {
    return null;
  }

  const config = normalizeRewardGiftType(gift.type);
  const validityDays = Math.max(0, toNumber(gift.validity, 0));
  if (!config || validityDays <= 0) {
    return null;
  }

  const rewardKey = buildRewardKey(binding.relationType, level, giftIndex, config);
  const legacyRewardKey = buildLegacyRewardKey(config.storeItemType, gift.image);
  const existingGrant = await RelationshipRewardGrant.findOne({
    bindingId: binding._id,
    relationLevelId: level._id,
    giftIndex,
    rewardType: config.rewardType,
  });
  if (existingGrant) {
    return null;
  }

  const users = [binding.inviterUserId, binding.targetUserId].filter(Boolean);
  const item = await ensureRewardStoreItem({
    config,
    rewardKey,
    legacyRewardKey,
    gift,
    relationType: binding.relationType,
    level,
    giftIndex,
  });

  await new RelationshipRewardGrant({
    bindingId: binding._id,
    relationType: binding.relationType,
    relationLevelId: level._id,
    relationLevelName: level.name || "",
    rewardType: config.rewardType,
    storeItemType: config.storeItemType,
    rewardKey,
    svga: item.svga?._id || null,
    frame: item.frame?._id || null,
    giftIndex,
    validityDays,
    userIds: users,
  }).save();

  let entitlement = await RelationshipRewardEntitlement.findOne({
    bindingId: binding._id,
    rewardKey,
    rewardType: config.rewardType,
  });

  if (!entitlement) {
    entitlement = new RelationshipRewardEntitlement({
      bindingId: binding._id,
      relationType: binding.relationType,
      userIds: users,
      rewardType: config.rewardType,
      storeItemType: config.storeItemType,
      rewardKey,
      svga: item.svga?._id || null,
      frame: item.frame?._id || null,
      currentLevelId: level._id,
      currentLevelName: level.name || "",
      giftIndex,
      grantCount: 0,
      totalGrantedDays: 0,
    });
  }

  const baseDate = isEntitlementActive(entitlement, now) ? new Date(entitlement.expiresAt) : now;
  entitlement.userIds = users;
  entitlement.svga = item.svga?._id || null;
  entitlement.frame = item.frame?._id || null;
  entitlement.currentLevelId = level._id;
  entitlement.currentLevelName = level.name || "";
  entitlement.giftIndex = giftIndex;
  entitlement.grantCount = Math.max(0, toNumber(entitlement.grantCount, 0)) + 1;
  entitlement.totalGrantedDays = Math.max(0, toNumber(entitlement.totalGrantedDays, 0)) + validityDays;
  entitlement.lastGrantedAt = now;
  entitlement.ownershipEndedAt = null;
  entitlement.deactivationReason = "";
  entitlement.expiresAt = addDays(baseDate, validityDays);
  await entitlement.save();

  return entitlement;
}

async function grantLevelRewards(binding, level, now = new Date()) {
  const gifts = Array.isArray(level?.gifts) ? level.gifts : [];
  const grants = [];
  for (let index = 0; index < gifts.length; index += 1) {
    const entitlement = await extendRewardEntitlement(binding, level, gifts[index], index, now);
    if (entitlement) {
      grants.push(entitlement);
    }
  }
  return grants;
}

function getCpCompletedLevelIndex(totalDiamond, levels) {
  const normalizedLevels = Array.isArray(levels) ? levels.filter(Boolean) : [];
  let completedLevelIndex = -1;
  for (let i = 0; i < normalizedLevels.length; i += 1) {
    if (Number(totalDiamond || 0) >= Number(normalizedLevels[i]?.target || 0)) {
      completedLevelIndex = i;
    }
  }
  return completedLevelIndex;
}

async function grantCpRewardsForProgressChange(binding, previousTotalDiamond, currentTotalDiamond, levels, now = new Date()) {
  const normalizedLevels = Array.isArray(levels) ? levels.filter(Boolean) : [];
  if (!binding || !normalizedLevels.length) {
    return [];
  }

  const previousCompletedLevelIndex = getCpCompletedLevelIndex(previousTotalDiamond, normalizedLevels);
  const currentCompletedLevelIndex = getCpCompletedLevelIndex(currentTotalDiamond, normalizedLevels);
  if (currentCompletedLevelIndex <= previousCompletedLevelIndex) {
    return [];
  }

  const grants = [];
  for (let levelIndex = previousCompletedLevelIndex + 1; levelIndex <= currentCompletedLevelIndex; levelIndex += 1) {
    const rewardResults = await grantLevelRewards(binding, normalizedLevels[levelIndex], now);
    grants.push(...rewardResults);
  }
  return grants;
}

async function grantFriendRewardsForProgressChange(binding, previousCompletedLevelIndex, currentCompletedLevelIndex, levels, now = new Date()) {
  const normalizedLevels = Array.isArray(levels) ? levels.filter(Boolean) : [];
  if (!binding || !normalizedLevels.length || currentCompletedLevelIndex <= previousCompletedLevelIndex) {
    return [];
  }

  const grants = [];
  for (let levelIndex = previousCompletedLevelIndex + 1; levelIndex <= currentCompletedLevelIndex; levelIndex += 1) {
    const rewardResults = await grantLevelRewards(binding, normalizedLevels[levelIndex], now);
    grants.push(...rewardResults);
  }
  return grants;
}

async function deactivateRelationshipRewards(bindingId, reason = "unbound", now = new Date()) {
  if (!bindingId) {
    return;
  }

  await RelationshipRewardEntitlement.updateMany(
    {
      bindingId,
      ownershipEndedAt: null,
    },
    {
      $set: {
        ownershipEndedAt: now,
        deactivationReason: reason,
      },
    }
  );
}

async function getRewardEntitlementsForUser(userId, storeItemType, rewardTypes = []) {
  if (!userId) {
    return [];
  }

  const query = {
    userIds: userId,
    storeItemType,
  };

  const normalizedRewardTypes = Array.isArray(rewardTypes)
    ? rewardTypes.filter(Boolean)
    : rewardTypes
      ? [rewardTypes]
      : [];

  if (normalizedRewardTypes.length) {
    query.rewardType = { $in: normalizedRewardTypes };
  }

  return RelationshipRewardEntitlement.find(query).sort({ updatedAt: -1 });
}

async function findActiveRewardEntitlement(userId, storeItemType, itemId, now = new Date()) {
  if (!userId || !itemId) {
    return null;
  }

  const query = {
    userIds: userId,
    storeItemType,
    ownershipEndedAt: null,
  };
  query[storeItemType] = itemId;

  const entitlement = await RelationshipRewardEntitlement.findOne(query).sort({ expiresAt: -1 });
  return isEntitlementActive(entitlement, now) ? entitlement : null;
}

module.exports = {
  getCoupleLevels,
  getCpCompletedLevelIndex,
  grantCpRewardsForProgressChange,
  grantFriendRewardsForProgressChange,
  getRewardEntitlementsForUser,
  findActiveRewardEntitlement,
  deactivateRelationshipRewards,
  isEntitlementActive,
  syncLevelRewardStoreItems,
};
