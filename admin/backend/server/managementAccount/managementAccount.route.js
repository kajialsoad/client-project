const express = require("express");
const controller = require("./managementAccount.controller");
const adminMiddleware = require("../middleware/admin.middleware");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

// Public phone-panel profile (Android WebView / My Profile) — key only, no admin JWT
router.get("/phone/:id", checkAccessWithKey(), controller.getOne);
router.get("/phone/:id/tree", checkAccessWithKey(), controller.tree);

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
