const Admin = require("../admin/admin.model");
const Staff = require("../staff/staff.model");
const jwt = require("jsonwebtoken");
const config = require("../../config");

module.exports = async (req, res, next) => {
  try {
    const Authorization = req.get("Authorization");
    if (!Authorization) {
      return res.status(401).json({ status: false, message: "You are not Authorized" });
    }

    const decodeToken = await jwt.verify(Authorization, config.JWT_SECRET);

    // Check if it's a staff or admin based on token type
    if (decodeToken.type === "staff") {
      const staff = await Staff.findById(decodeToken._id).populate("role");
      if (!staff) {
        return res.status(401).json({ status: false, message: "Staff not found" });
      }
      req.admin = staff; // Keep req.admin for backward compatibility
      req.isStaff = true;
      req.staff = staff;
    } else {
      const admin = await Admin.findById(decodeToken._id);
      if (!admin) {
        return res.status(401).json({ status: false, message: "Admin not found" });
      }
      req.admin = admin;
      req.isStaff = false;
    }
    
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error });
  }
};
