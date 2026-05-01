const jwt = require("jsonwebtoken");
const config = require("./config");
const Admin = require("./server/admin/admin.model");
const Staff = require("./server/staff/staff.model");

module.exports = () => {
  return async (req, res, next) => {
    // 1. Try JWT Authentication first (for Admin/Staff frontend)
    const Authorization = req.get("Authorization");
    if (Authorization) {
      try {
        const decoded = jwt.verify(Authorization, config.JWT_SECRET);
        if (decoded) {
          let user;
          if (decoded.type === "staff") {
            user = await Staff.findById(decoded._id).select("passwordChangedAt isActive");
            if (!user || !user.isActive) throw new Error("Inactive staff");
          } else {
            user = await Admin.findById(decoded._id).select("passwordChangedAt");
          }
          
          if (user && user.passwordChangedAt && decoded.iat && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
            return res.status(401).json({ status: false, error: "Password was changed. Please log in again." });
          }
          return next(); // Valid JWT, allow access
        }
      } catch (err) {
        // Ignore JWT error, fall through to check API key
      }
    }

    // 2. Fallback to static API key (for Mobile App / External clients)
    const token = req.headers.key || req.body.key || req.query.key;
    if (token) {
      if (token == config.secretKey) {
        return next();
      }
    }
    
    return res.status(401).json({ status: false, error: "Unauthorized Access" });
  };
};

