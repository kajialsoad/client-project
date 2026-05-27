const RelationLevel = require("../relationLevel/relationLevel.model");

const VALIDITY_RESET_MODES = ["keep_progress", "restart_level", "restart_from_level_1"];
const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeValidityResetMode(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return VALIDITY_RESET_MODES.includes(normalized) ? normalized : "keep_progress";
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toDateOrNull(value) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getLevelId(level) {
  return level?._id ? String(level._id) : "";
}

async function getFriendLevels() {
  return RelationLevel.find({ type: "friend" }).sort({ target: 1 });
}

function buildEmptyFriendProgress(binding) {
  return {
    bindingId: String(binding?._id || ""),
    totalDiamond: toNumber(binding?.friendDiamondTotal || 0),
    completedLevelIndex: -1,
    completedLevelId: "",
    completedLevelName: "",
    unlockedLevelIndex: -1,
    unlockedLevelId: "",
    unlockedLevelName: "",
    currentLevelIndex: -1,
    currentLevelId: "",
    currentLevelName: "",
    currentLevelTarget: 0,
    currentLevelValidityDays: 0,
    currentLevelValidityResetMode: "keep_progress",
    currentLevelStartedAt: null,
    currentLevelExpiresAt: null,
    progressCurrent: 0,
    progressNeeded: 0,
    progressPercent: 0,
    maxLevelReached: false,
    validityExpiredAt: toDateOrNull(binding?.friendValidityExpiredAt),
  };
}

function sanitizeFriendState(binding, levels, now = new Date()) {
  const normalizedLevels = Array.isArray(levels) ? levels.filter(Boolean) : [];
  if (!binding || !normalizedLevels.length) {
    return {
      changed: false,
      maxLevelReached: false,
      levels: normalizedLevels,
      state: {
        totalDiamond: toNumber(binding?.friendDiamondTotal || 0),
        currentLevelIndex: 0,
        completedLevelIndex: -1,
        currentLevelId: "",
        progress: 0,
        startedAt: toDateOrNull(binding?.friendLevelStartedAt) || toDateOrNull(binding?.createdAt) || now,
        validityExpiredAt: toDateOrNull(binding?.friendValidityExpiredAt),
      },
    };
  }

  let changed = false;
  let currentLevelIndex = Math.max(0, Math.min(normalizedLevels.length - 1, Math.floor(toNumber(binding.friendLevelIndex, 0))));
  let completedLevelIndex = Math.max(-1, Math.min(normalizedLevels.length - 1, Math.floor(toNumber(binding.friendCompletedLevelIndex, -1))));
  let progress = Math.max(0, toNumber(binding.friendLevelProgress, 0));
  const totalDiamond = Math.max(0, toNumber(binding.friendDiamondTotal, 0));
  let startedAt = toDateOrNull(binding.friendLevelStartedAt) || toDateOrNull(binding.createdAt) || now;
  let validityExpiredAt = toDateOrNull(binding.friendValidityExpiredAt);

  const storedLevelId = binding.friendCurrentLevelId ? String(binding.friendCurrentLevelId) : "";
  if (storedLevelId) {
    const levelIndexById = normalizedLevels.findIndex((item) => getLevelId(item) === storedLevelId);
    if (levelIndexById >= 0 && levelIndexById !== currentLevelIndex) {
      currentLevelIndex = levelIndexById;
      changed = true;
    }
  }

  if (!binding.friendLevelStartedAt) {
    changed = true;
  }

  let loopGuard = 0;
  while (loopGuard < 12 && currentLevelIndex < normalizedLevels.length) {
    loopGuard += 1;
    const currentLevel = normalizedLevels[currentLevelIndex];
    const validityDays = Math.max(0, toNumber(currentLevel?.validity, 0));
    if (validityDays <= 0) {
      break;
    }

    const expiresAt = new Date(startedAt.getTime() + validityDays * DAY_MS);
    if (expiresAt.getTime() > now.getTime()) {
      break;
    }

    validityExpiredAt = expiresAt;
    const resetMode = normalizeValidityResetMode(currentLevel?.validityResetMode);
    changed = true;

    if (resetMode === "keep_progress") {
      startedAt = expiresAt;
      continue;
    }

    if (resetMode === "restart_from_level_1") {
      currentLevelIndex = 0;
      completedLevelIndex = -1;
      progress = 0;
      startedAt = now;
      break;
    }

    progress = 0;
    startedAt = now;
    break;
  }

  let maxLevelReached = false;
  loopGuard = 0;
  while (loopGuard < normalizedLevels.length && currentLevelIndex < normalizedLevels.length) {
    loopGuard += 1;
    const currentLevel = normalizedLevels[currentLevelIndex];
    const target = Math.max(1, toNumber(currentLevel?.target, 0));
    if (progress < target) {
      break;
    }

    if (currentLevelIndex >= normalizedLevels.length - 1) {
      progress = target;
      completedLevelIndex = normalizedLevels.length - 1;
      maxLevelReached = true;
      changed = true;
      break;
    }

    progress -= target;
    completedLevelIndex = currentLevelIndex;
    currentLevelIndex += 1;
    startedAt = now;
    changed = true;
  }

  if (completedLevelIndex >= normalizedLevels.length - 1 && normalizedLevels.length > 0) {
    currentLevelIndex = normalizedLevels.length - 1;
    maxLevelReached = true;
  }

  const currentLevelId = getLevelId(normalizedLevels[currentLevelIndex]);
  if (currentLevelId !== String(binding.friendCurrentLevelId || "")) {
    changed = true;
  }

  return {
    changed,
    maxLevelReached,
    levels: normalizedLevels,
    state: {
      totalDiamond,
      currentLevelIndex,
      completedLevelIndex,
      currentLevelId,
      progress,
      startedAt,
      validityExpiredAt,
    },
  };
}

function syncBindingWithState(binding, normalizedState, now = new Date()) {
  if (!binding || !normalizedState) {
    return false;
  }

  const state = normalizedState.state;
  let changed = !!normalizedState.changed;

  const currentLevelId = state.currentLevelId || null;
  const updates = {
    friendDiamondTotal: state.totalDiamond,
    friendLevelIndex: state.currentLevelIndex,
    friendCurrentLevelId: currentLevelId,
    friendLevelProgress: state.progress,
    friendCompletedLevelIndex: state.completedLevelIndex,
    friendLevelStartedAt: state.startedAt,
    friendValidityExpiredAt: state.validityExpiredAt,
  };

  Object.entries(updates).forEach(([key, value]) => {
    const currentValue = binding[key];
    const currentComparable =
      currentValue instanceof Date ? currentValue.getTime() : currentValue && typeof currentValue === "object" && currentValue._id ? String(currentValue._id) : String(currentValue ?? "");
    const nextComparable =
      value instanceof Date ? value.getTime() : value && typeof value === "object" && value._id ? String(value._id) : String(value ?? "");
    if (currentComparable !== nextComparable) {
      binding[key] = value;
      changed = true;
    }
  });

  return changed;
}

async function buildFriendProgress(binding, levels, { persist = false, now = new Date() } = {}) {
  const normalized = sanitizeFriendState(binding, levels, now);
  if (persist && syncBindingWithState(binding, normalized, now)) {
    await binding.save();
  }

  const normalizedLevels = normalized.levels;
  if (!normalizedLevels.length) {
    return buildEmptyFriendProgress(binding);
  }

  const state = normalized.state;
  const currentLevel = normalizedLevels[state.currentLevelIndex] || null;
  const completedLevel =
    state.completedLevelIndex >= 0 && state.completedLevelIndex < normalizedLevels.length ? normalizedLevels[state.completedLevelIndex] : null;
  const target = Math.max(1, toNumber(currentLevel?.target, 0));
  const maxLevelReached = normalized.maxLevelReached;
  const expiresAt =
    currentLevel && toNumber(currentLevel.validity, 0) > 0
      ? new Date(state.startedAt.getTime() + toNumber(currentLevel.validity, 0) * DAY_MS)
      : null;

  return {
    bindingId: String(binding?._id || ""),
    totalDiamond: state.totalDiamond,
    completedLevelIndex: state.completedLevelIndex,
    completedLevelId: getLevelId(completedLevel),
    completedLevelName: completedLevel?.name || "",
    unlockedLevelIndex: state.currentLevelIndex,
    unlockedLevelId: getLevelId(currentLevel),
    unlockedLevelName: currentLevel?.name || "",
    currentLevelIndex: state.currentLevelIndex,
    currentLevelId: getLevelId(currentLevel),
    currentLevelName: currentLevel?.name || "",
    currentLevelTarget: target,
    currentLevelValidityDays: Math.max(0, toNumber(currentLevel?.validity, 0)),
    currentLevelValidityResetMode: normalizeValidityResetMode(currentLevel?.validityResetMode),
    currentLevelStartedAt: state.startedAt,
    currentLevelExpiresAt: expiresAt,
    progressCurrent: maxLevelReached ? target : Math.min(state.progress, target),
    progressNeeded: maxLevelReached ? 0 : Math.max(0, target - state.progress),
    progressPercent: maxLevelReached ? 100 : Math.max(0, Math.min(100, (Math.min(state.progress, target) / target) * 100)),
    maxLevelReached,
    validityExpiredAt: state.validityExpiredAt,
  };
}

async function applyFriendGiftProgress(binding, diamondValue, levels, { persist = true, now = new Date() } = {}) {
  const progressDiamond = Math.max(0, toNumber(diamondValue, 0));
  if (!binding || progressDiamond <= 0) {
    return null;
  }

  const normalized = sanitizeFriendState(binding, levels, now);
  normalized.state.totalDiamond += progressDiamond;
  normalized.state.progress += progressDiamond;
  normalized.changed = true;

  const previousCompletedLevelIndex = Math.max(-1, toNumber(binding.friendCompletedLevelIndex, -1));
  const progress = await buildFriendProgress(
    {
      ...binding.toObject(),
      friendDiamondTotal: normalized.state.totalDiamond,
      friendLevelIndex: normalized.state.currentLevelIndex,
      friendCurrentLevelId: normalized.state.currentLevelId || null,
      friendLevelProgress: normalized.state.progress,
      friendCompletedLevelIndex: normalized.state.completedLevelIndex,
      friendLevelStartedAt: normalized.state.startedAt,
      friendValidityExpiredAt: normalized.state.validityExpiredAt,
      _id: binding._id,
      createdAt: binding.createdAt,
    },
    levels,
    { persist: false, now }
  );

  binding.friendDiamondTotal = progress.totalDiamond;
  binding.friendLevelIndex = progress.currentLevelIndex >= 0 ? progress.currentLevelIndex : 0;
  binding.friendCurrentLevelId = progress.currentLevelId || null;
  binding.friendLevelProgress = progress.progressCurrent;
  binding.friendCompletedLevelIndex = progress.completedLevelIndex;
  binding.friendLevelStartedAt = progress.currentLevelStartedAt;
  binding.friendValidityExpiredAt = progress.validityExpiredAt;
  if (progress.completedLevelIndex > previousCompletedLevelIndex) {
    binding.friendLastLevelCompletedAt = now;
  }

  if (persist) {
    await binding.save();
  }

  return progress;
}

module.exports = {
  buildEmptyFriendProgress,
  buildFriendProgress,
  getFriendLevels,
  applyFriendGiftProgress,
  normalizeValidityResetMode,
};
