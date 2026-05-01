const Staff = require("../staff/staff.model");
const jwt = require("jsonwebtoken");
const config = require("../../config");

// Staff JWT middleware — verifies token and attaches staff + permissions to req
module.exports = async (req, res, next) => {
  try {
    const Authorization = req.get("Authorization");
    if (!Authorization) {
      return res.status(401).json({ status: false, message: "Unauthorized: No token provided" });
    }

    const decoded = jwt.verify(Authorization, config.JWT_SECRET);

    if (decoded.type !== "staff") {
      return res.status(403).json({ status: false, message: "Forbidden: Not a staff token" });
    }

    const staff = await Staff.findById(decoded._id).populate("role");
    if (!staff || !staff.isActive) {
      return res.status(401).json({ status: false, message: "Staff account is inactive or not found" });
    }

    if (staff.passwordChangedAt && decoded.iat && decoded.iat * 1000 < staff.passwordChangedAt.getTime()) {
      return res.status(401).json({ status: false, message: "Password was changed. Please log in again." });
    }

    req.staff = staff;
    req.permissions = staff.role?.permissions ? Object.fromEntries(staff.role.permissions) : {};
    next();
  } catch (error) {
    console.error("staff middleware error:", error);
    return res.status(401).json({ status: false, message: "Invalid or expired token" });
  }
};
