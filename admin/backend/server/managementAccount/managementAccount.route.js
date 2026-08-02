const express = require("express");
const jwt = require("jsonwebtoken");
const controller = require("./managementAccount.controller");
const adminMiddleware = require("../middleware/admin.middleware");
const checkAccessWithKey = require("../../checkAccess");
const portalAuth = require("../portalAuth/portalAuth.controller");
const config = require("../../config");

const router = express.Router();

/**
 * Phone-panel profile (Android WebView / My Profile).
 *
 * When the caller presents a portal session token we verify the account really
 * owns the requested panel, so a signed-in user cannot read another account's
 * panel by editing the id. Requests without a token keep working on the app key
 * alone for backward compatibility with already-installed app builds.
 */
/**
 * Only enforces portal ownership when the Authorization header is actually a
 * portal session token. The admin frontend (staff/admin JWT) and the app's
 * own key-only calls also reach this route with either no header or a
 * different token type; those must fall through to the app-key check instead
 * of being rejected as an invalid portal session.
 */
const portalOwnershipIfAuthenticated = (req, res, next) => {
  const header = req.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;
  if (!token) return next();

  let decoded;
  try {
    decoded = jwt.verify(token, config.JWT_SECRET);
  } catch (e) {
    // Not a valid portal token (e.g. an admin/staff JWT) — let the app-key
    // check on this route decide access instead of failing here.
    return next();
  }
  if (!decoded || decoded.type !== "portal") return next();

  req.portalUserId = decoded._id;
  return portalAuth.assertOwnsPanel(req, res, next);
};

router.get(
  "/phone/:id",
  checkAccessWithKey(),
  portalOwnershipIfAuthenticated,
  controller.getOne
);
router.get(
  "/phone/:id/tree",
  checkAccessWithKey(),
  portalOwnershipIfAuthenticated,
  controller.tree
);

/** User App portal: remove/unassign a team member (app key, no admin JWT). */
router.post(
  "/phone/unassign",
  checkAccessWithKey(),
  controller.panelUnassign
);

router.use(adminMiddleware, checkAccessWithKey());

const staffAnyManagement = (req, res, next) => {
  if (!req.isStaff) {
    next();
    return;
  }
  const permissions = req.admin?.role?.permissions;
  const modules = [
    "admin/superAdmin",
    "admin/subAdmin",
    "admin/bd",
    "admin/directSeller",
    "admin/agency",
    "admin/host",
    "admin/masterAdmin",
  ];
  const allowed = modules.some((mod) => {
    const perm =
      typeof permissions?.get === "function"
        ? permissions.get(mod)
        : permissions?.[mod];
    return (
      perm?.List === true ||
      perm?.Create === true ||
      perm?.Edit === true ||
      perm?.Delete === true
    );
  });
  if (!allowed) {
    res.status(403).json({
      status: false,
      message: "Access denied for management accounts",
    });
    return;
  }
  next();
};

router.use(staffAnyManagement);

router.get("/", controller.list);
router.get("/parents", controller.parents);
router.get("/:id/tree", controller.tree);
router.get("/:id", controller.getOne);
router.post("/", controller.create);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
