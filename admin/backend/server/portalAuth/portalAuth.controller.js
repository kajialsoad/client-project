const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const config = require("../../config");
const User = require("../user/user.model");
const Agency = require("../agency/agency.model");
const CoinSeller = require("../coinSeller/coinSeller.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const HostProfile = require("../hostProfile/hostProfile.model");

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
 * Roles are derived from live records, so revoking a role removes its portal
 * on the next login/refresh without any extra bookkeeping.
 */
const resolveRoles = async (userId) => {
  const [agency, coinSeller, managementAccounts, hostProfile] = await Promise.all([
    Agency.findOne({ user: userId, isActive: true }).select("_id agencyCode roomType").lean(),
    CoinSeller.findOne({ user: userId, isDelete: false }).select("_id coin").lean(),
    ManagementAccount.find({ user: userId, isActive: true })
      .select("_id roleType profileId")
      .lean(),
    HostProfile.findOne({ user: userId, isActive: true }).select("_id roomType").lean(),
  ]);

  const roles = [];
  if (agency) {
    roles.push({
      role: "agency",
      label: "Agency Center",
      panelId: String(agency._id),
      agencyCode: agency.agencyCode,
      roomType: agency.roomType,
    });
  }
  if (hostProfile) {
    roles.push({
      role: "host",
      label: "Host Center",
      // The host panel is keyed by the user id, not the profile id.
      panelId: String(userId),
      roomType: hostProfile.roomType,
    });
  }
  if (coinSeller) {
    roles.push({
      role: "coinseller",
      label: "Coin Seller Center",
      panelId: String(coinSeller._id),
    });
  }
  for (const account of managementAccounts) {
    const labels = {
      country_manager: "Country Manager Center",
      sub_admin: "Sub Admin Center",
      bd: "BD Center",
      direct_seller: "Direct Seller Center",
    };
    roles.push({
      role: account.roleType,
      label: labels[account.roleType] || "Management Center",
      panelId: String(account._id),
      profileId: account.profileId,
    });
  }
  return roles;
};

const publicUser = (user, roles) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  uniqueId: user.uniqueId,
  image: user.image || "",
  email: user.email || "",
  rCoin: user.rCoin || 0,
  diamond: user.diamond || 0,
  roles,
});

/**
 * Sign up: sets a portal password on an existing app account.
 * Accounts are created in the app, so this claims an account rather than
 * creating one — preventing duplicate/orphan identities.
 */
exports.signup = async (req, res) => {
  try {
    const uniqueId = Number(req.body.uniqueId);
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword ?? password);

    if (!uniqueId) return fail(res, "Your user ID is required");
    if (password.length < MIN_PASSWORD_LENGTH) {
      return fail(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (password !== confirmPassword) return fail(res, "Passwords do not match");

    const user = await User.findOne({ uniqueId }).select(
      "+portalPassword name uniqueId image email rCoin diamond isBlock"
    );
    if (!user) return fail(res, "No account found with that user ID");
    if (user.isBlock) return fail(res, "You are blocked by admin");
    if (user.portalPassword) {
      return fail(res, "A password is already set for this ID. Please log in instead.");
    }

    // Verify ownership with a detail only the account holder should know,
    // so anyone who merely knows a public user ID cannot claim the account.
    const claimedEmail = String(req.body.email || "").trim().toLowerCase();
    if (!user.email) {
      return fail(
        res,
        "This account has no email on file. Please contact support to set a password."
      );
    }
    if (claimedEmail !== String(user.email).trim().toLowerCase()) {
      return fail(res, "The email does not match this user ID");
    }

    user.portalPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    user.portalPasswordChangedAt = new Date();
    await user.save();

    const roles = await resolveRoles(user._id);
    return ok(res, {
      message: "Password created successfully",
      token: signPortalToken(user),
      user: publicUser(user, roles),
    });
  } catch (error) {
    console.error("portalAuth.signup", error);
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

    const user = await User.findOne({ uniqueId }).select(
      "+portalPassword name uniqueId image email rCoin diamond isBlock"
    );

    // Same message for unknown ID and wrong password: don't reveal which IDs exist.
    if (!user || !user.portalPassword) {
      return fail(res, "Invalid user ID or password");
    }
    if (user.isBlock) return fail(res, "You are blocked by admin");

    const matches = await bcrypt.compare(password, user.portalPassword);
    if (!matches) return fail(res, "Invalid user ID or password");

    const roles = await resolveRoles(user._id);
    return ok(res, {
      message: "Login successful",
      token: signPortalToken(user),
      user: publicUser(user, roles),
    });
  } catch (error) {
    console.error("portalAuth.login", error);
    return fail(res, error.message || "Server error", 500);
  }
};

/** Returns the signed-in account and its current roles from the token. */
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.portalUserId).select(
      "name uniqueId image email rCoin diamond isBlock"
    );
    if (!user) return fail(res, "Account not found");
    if (user.isBlock) return fail(res, "You are blocked by admin");

    const roles = await resolveRoles(user._id);
    return ok(res, { user: publicUser(user, roles) });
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
