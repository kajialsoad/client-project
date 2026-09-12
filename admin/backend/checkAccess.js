const jwt = require("jsonwebtoken");
const config = require("./config");
const Admin = require("./server/admin/admin.model");
const Staff = require("./server/staff/staff.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");

/**
 * Enhanced Access Control:
 * - Mobile app users must authenticate with JWT (not static key)
 * - Static key is ONLY for server-to-server or legacy migration
 * - Admin operations require proper role verification
 * 
 * @param {Object} options - Authorization options
 * @param {boolean} options.allowAppKey - Allow static API key (default: false)
 * @param {string[]} options.requireRoles - Required management roles (e.g., ['admin', 'sub_admin'])
 * @param {boolean} options.requireAdmin - Shortcut for requireRoles: ['admin']
 */
module.exports = (options = {}) => {
  const { 
    allowAppKey = false,
    requireRoles = [],
    requireAdmin = false
  } = options;

  return async (req, res, next) => {
    try {
      // 1. Static API key check (only if explicitly allowed)
      const incomingKey = req.headers.key || req.body.key || req.query.key;
      if (allowAppKey && incomingKey && incomingKey === config.secretKey) {
        req.authSource = "api_key";
        
        // If role validation needed, static key is NOT enough for admin operations
        if (requireAdmin || requireRoles.length > 0) {
          return res.status(403).json({ 
            status: false, 
            error: "This operation requires authenticated admin access. API key is not sufficient." 
          });
        }
        
        return next();
      }

      // 2. JWT Authentication (Admin/Staff/Management portals)
      const Authorization = req.get("Authorization");
      if (!Authorization) {
        return res.status(401).json({ 
          status: false, 
          error: "Authorization header required" 
        });
      }

      let decoded;
      try {
        decoded = jwt.verify(Authorization, config.JWT_SECRET);
      } catch (err) {
        return res.status(401).json({ 
          status: false, 
          error: "Invalid or expired token" 
        });
      }

      if (!decoded || !decoded._id) {
        return res.status(401).json({ 
          status: false, 
          error: "Malformed token" 
        });
      }

      // Verify user exists and is active
      let user;
      let userType;
      
      if (decoded.type === "staff") {
        user = await Staff.findById(decoded._id).select("passwordChangedAt isActive");
        if (!user || !user.isActive) {
          return res.status(401).json({ 
            status: false, 
            error: "Staff account is inactive" 
          });
        }
        userType = "staff";
      } else if (decoded.type === "admin") {
        user = await Admin.findById(decoded._id).select("passwordChangedAt");
        if (!user) {
          return res.status(401).json({ 
            status: false, 
            error: "Admin account not found" 
          });
        }
        userType = "admin";
      } else {
        // Management account (BD, Agency, Sub Admin, Country Manager, etc.)
        user = await ManagementAccount.findById(decoded._id).select(
          "passwordChangedAt isActive roleType user"
        );
        if (!user || !user.isActive) {
          return res.status(401).json({ 
            status: false, 
            error: "Management account is inactive" 
          });
        }
        userType = "management";
      }

      // Password change invalidation
      if (user.passwordChangedAt && decoded.iat && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
        return res.status(401).json({ 
          status: false, 
          error: "Password was changed. Please log in again." 
        });
      }

      // Role-based authorization
      if (requireAdmin) {
        if (userType !== "admin") {
          return res.status(403).json({ 
            status: false, 
            error: "Master admin access required" 
          });
        }
      } else if (requireRoles.length > 0) {
        if (userType === "admin") {
          // Admin can access everything
        } else if (userType === "management") {
          if (!requireRoles.includes(user.roleType)) {
            return res.status(403).json({ 
              status: false, 
              error: `This operation requires one of: ${requireRoles.join(", ")}` 
            });
          }
        } else {
          return res.status(403).json({ 
            status: false, 
            error: "Insufficient permissions" 
          });
        }
      }

      // Attach auth context to request
      req.auth = {
        userId: decoded._id,
        userType,
        roleType: user.roleType || null,
        authSource: "jwt"
      };

      return next();
    } catch (err) {
      console.error("checkAccess error:", err);
      return res.status(500).json({ 
        status: false, 
        error: "Authentication service error" 
      });
    }
  };
};
