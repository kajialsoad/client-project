const jwt = require("jsonwebtoken");
const config = require("./config");

module.exports = () => {
  return async (req, res, next) => {
    // 1. Try JWT Authentication first (for Admin/Staff frontend)
    const Authorization = req.get("Authorization");
    if (Authorization) {
      try {
        const decoded = jwt.verify(Authorization, config.JWT_SECRET);
        if (decoded) {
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

