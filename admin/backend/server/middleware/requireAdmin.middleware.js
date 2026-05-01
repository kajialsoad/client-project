/**
 * requireAdmin.middleware.js
 * ──────────────────────────
 * Must be used AFTER admin.middleware.js (which sets req.isStaff).
 * Blocks staff from accessing Admin-only endpoints.
 * Does NOT affect any feature — only adds role enforcement.
 */
module.exports = (req, res, next) => {
  if (req.isStaff === true) {
    return res.status(403).json({
      status: false,
      message: "Access Denied: This action requires Admin privileges.",
    });
  }
  next();
};
