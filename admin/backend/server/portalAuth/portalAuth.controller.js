const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const config = require("../../config");
const User = require("../user/user.model");

const BCRYPT_ROUNDS = 10;
const TOKEN_TTL = "7d";
const MIN_PASSWORD_LENGTH = 6;

const ok = (res, payload) => res.status(200).json({ status: true, ...payload });
const fail = (res, message, code = 200) =>
  res.status(code).json({ status: false, message });

const signPortalToken = (user) =>
  jwt.sign(
    { _id: String(user._id), uniqueId: user.uniqueId, type: "portal" },
    config.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

/**
 * Collects every portal this account may open, with the id each panel needs.
 * Active seats are additive (BD + Country Manager can both appear). Revoking
 * a seat removes only that portal on the next login/refresh.
 */
const resolveRoles = async (userId) => {
  const { resolveUserPortalRoles } = require("../../util/resolveUserPortalRoles");
  const resolved = await resolveUserPortalRoles(userId);
  return resolved.roles;
};

const publicUser = (user, roles, extra = {}) => {
  const doc = user._doc || user;
  const sanitized = {
    ...doc,
    ...extra,
    _id: user._id,
    id: user._id,
    name: user.name,
    uniqueId: user.uniqueId,
    identity: user.identity || "",
    image: user.image || "",
    email: user.email || "",
    gender: user.gender || "Male",
    username: user.username || String(user.uniqueId || ""),
    rCoin: user.rCoin || 0,
    diamond: user.diamond || 0,
    isBlock: Boolean(user.isBlock),
    isHost: user.isHost !== false,
    enableToLive: user.enableToLive !== false,
    level: user.level,
    avatarFrame: user.avatarFrame,
    avatarFrameImage: user.avatarFrameImage,
    liveJoinSvga: user.liveJoinSvga,
    countryFlagImage: user.countryFlagImage,
    coverImage: user.coverImage,
    roles,
  };
  delete sanitized.portalPassword;
  return sanitized;
};

/**
 * Sign up from the app: creates a brand-new account with a password and returns
 * its generated user ID, which is what the member logs in with afterwards.
 */
exports.signup = async (req, res) => {
  try {
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword ?? password);
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!name) return fail(res, "Please enter your name");
    if (password.length < MIN_PASSWORD_LENGTH) {
      return fail(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (password !== confirmPassword) return fail(res, "Passwords do not match");

    if (email) {
      const emailTaken = await User.findOne({ email }).select("_id").lean();
      if (emailTaken) {
        return fail(res, "An account already exists with this email. Please log in.");
      }
    }

    // Reserve a user ID that is not already taken.
    let uniqueId;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const candidate = Math.floor(Math.random() * 1005101) + 10000000;
      // eslint-disable-next-line no-await-in-loop
      const exists = await User.exists({ uniqueId: candidate });
      if (!exists) {
        uniqueId = candidate;
        break;
      }
    }
    if (!uniqueId) return fail(res, "Could not allocate a user ID. Please try again.");

    const user = new User();
    user.name = name;
    user.uniqueId = uniqueId;
    user.email = email;
    user.identity = String(req.body.identity || "").trim() || `pwd-${uniqueId}`;
    user.fcmToken = String(req.body.fcmToken || "").trim();
    user.gender = String(req.body.gender || "").trim();
    user.age = Number(req.body.age) || 18;
    user.country = String(req.body.country || "").trim();
    user.ip = String(req.body.ip || "").trim();
    user.loginType = 3; // password based
    user.portalPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    user.portalPasswordChangedAt = new Date();
    user.analyticDate = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    user.enableToLive = true;
    user.isHost = true;

    const randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let referralCode = "";
    for (let i = 0; i < 8; i += 1) {
      referralCode += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
    }
    user.referralCode = referralCode;

    await user.save();

    const roles = await resolveRoles(user._id);
    return ok(res, {
      message: "Account created successfully",
      uniqueId: user.uniqueId,
      token: signPortalToken(user),
      user: publicUser(user, roles),
    });
  } catch (error) {
    console.error("portalAuth.signup", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/**
 * Claim an existing user ID by setting its first password.
 * Allowed once: accounts that already have a password must use normal login or
 * change-password instead.
 */
exports.claimAccount = async (req, res) => {
  try {
    const uniqueId = Number(req.body.uniqueId);
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword ?? password);

    if (!uniqueId) return fail(res, "User ID is required");
    if (password.length < MIN_PASSWORD_LENGTH) {
      return fail(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (password !== confirmPassword) return fail(res, "Passwords do not match");

    const user = await User.findOne({ uniqueId })
      .select("+portalPassword")
      .populate("level liveJoinSvga avatarFrame");
    if (!user) return fail(res, "User ID not found");
    if (user.isBlock) return fail(res, "You are blocked by admin");

    if (user.portalPassword) {
      return fail(
        res,
        "This account already has a password. Please sign in with your password."
      );
    }

    user.portalPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    user.portalPasswordChangedAt = new Date();
    await user.save();

    const roles = await resolveRoles(user._id);
    return ok(res, {
      message: "Password set successfully",
      token: signPortalToken(user),
      user: publicUser(user, roles),
    });
  } catch (error) {
    console.error("portalAuth.claimAccount", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/** Login with user ID + password. */
exports.login = async (req, res) => {
  try {
    const uniqueId = Number(req.body.uniqueId);
    const password = String(req.body.password || "");
    if (!uniqueId || !password) {
      return fail(res, "User ID and password are required");
    }

    const user = await User.findOne({ uniqueId })
      .select("+portalPassword")
      .populate("level liveJoinSvga avatarFrame");

    // Same message for unknown ID and wrong password: don't reveal which IDs exist.
    if (!user || !user.portalPassword) {
      return fail(res, "Invalid user ID or password");
    }
    if (user.isBlock) return fail(res, "You are blocked by admin");

    const matches = await bcrypt.compare(password, user.portalPassword);
    if (!matches) return fail(res, "Invalid user ID or password");

    const {
      resolveUserPortalRoles,
      portalRoleUserUpdate,
    } = require("../../util/resolveUserPortalRoles");
    const resolved = await resolveUserPortalRoles(user._id);
    const roleUpdate = portalRoleUserUpdate(resolved);

    user.lastLogin = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    await user.save();

    const userData = publicUser(user, resolved.roles, {
      ...roleUpdate,
      isHost: user.isHost !== false,
      enableToLive: user.enableToLive !== false,
      svgaImage: user?.liveJoinSvga?.image,
      portalRoles: resolved.roles,
      isRegularUser: resolved.isRegularUser,
      primaryManagementRole: resolved.primaryManagementRole,
    });

    return ok(res, {
      message: "Login successful",
      token: signPortalToken(user),
      user: userData,
    });
  } catch (error) {
    console.error("portalAuth.login", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/** Returns the signed-in account and its current roles from the token. */
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.portalUserId)
      .populate("level liveJoinSvga avatarFrame");
    if (!user) return fail(res, "Account not found");
    if (user.isBlock) return fail(res, "You are blocked by admin");

    const {
      resolveUserPortalRoles,
      portalRoleUserUpdate,
    } = require("../../util/resolveUserPortalRoles");
    const resolved = await resolveUserPortalRoles(user._id);
    const roleUpdate = portalRoleUserUpdate(resolved);

    const userData = publicUser(user, resolved.roles, {
      ...roleUpdate,
      isHost: user.isHost !== false,
      enableToLive: user.enableToLive !== false,
      svgaImage: user?.liveJoinSvga?.image,
      portalRoles: resolved.roles,
      isRegularUser: resolved.isRegularUser,
      primaryManagementRole: resolved.primaryManagementRole,
    });

    return ok(res, { user: userData });
  } catch (error) {
    console.error("portalAuth.me", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/** Change password for the signed-in account. */
exports.changePassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return fail(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const user = await User.findById(req.portalUserId).select("+portalPassword");
    if (!user) return fail(res, "Account not found");

    if (user.portalPassword) {
      const matches = await bcrypt.compare(currentPassword, user.portalPassword);
      if (!matches) return fail(res, "Current password is incorrect");
    }

    user.portalPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    user.portalPasswordChangedAt = new Date();
    await user.save();

    return ok(res, { message: "Password updated successfully" });
  } catch (error) {
    console.error("portalAuth.changePassword", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/**
 * Guard for portal endpoints: requires a valid portal token and, when a panel
 * id is supplied, that the token owner actually holds that panel.
 */
exports.requirePortalAuth = async (req, res, next) => {
  try {
    const header = req.get("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    if (!token) return fail(res, "Please log in to continue", 401);

    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (!decoded || decoded.type !== "portal" || !mongoose.isValidObjectId(decoded._id)) {
      return fail(res, "Your session is invalid. Please log in again.", 401);
    }
    req.portalUserId = decoded._id;
    return next();
  } catch (error) {
    return fail(res, "Your session has expired. Please log in again.", 401);
  }
};

/** Confirms the signed-in account owns the requested panel id. */
exports.assertOwnsPanel = async (req, res, next) => {
  try {
    const panelId = req.params.id || req.query.id;
    if (!panelId) return next();

    const roles = await resolveRoles(req.portalUserId);
    const owns =
      String(panelId) === String(req.portalUserId) ||
      roles.some((r) => r.panelId === String(panelId));

    if (!owns) return fail(res, "You do not have access to this panel", 403);
    return next();
  } catch (error) {
    console.error("portalAuth.assertOwnsPanel", error);
    return fail(res, error.message || "Server error", 500);
  }
};

exports.resolveRoles = resolveRoles;
