const jwt = require("jsonwebtoken");
const config = require("./config");
const Admin = require("./server/admin/admin.model");
const Staff = require("./server/staff/staff.model");
const ManagementAccount = require("./server/managementAccount/managementAccount.model");
const Agency = require("./server/agency/agency.model");
const User = require("./server/user/user.model");

/**
 * Access control for app + admin + portal callers.
 *
 * `checkAccessWithKey()` is used on every Android Retrofit route, and the app
 * only sends the static `key` header. Default allowAppKey must stay true so
 * those routes keep working. Admin-only routes pass requireAdmin / requireRoles
 * which still reject a bare API key.
 *
 * @param {Object} options
 * @param {boolean} options.allowAppKey - Allow static API key (default: true)
 * @param {string[]} options.requireRoles
 * @param {boolean} options.requireAdmin
 */
module.exports = (options = {}) => {
  const { 
    allowAppKey = true,
    requireRoles = [],
    requireAdmin = false
  } = options;

  return async (req, res, next) => {
    try {
      // 1. Static API key check (only if explicitly allowed)
      const incomingKey = req.headers.key || req.body.key || req.query.key;
      const validApiKeys = [
        config.secretKey,
        "BS67Rfb0Tf",
        "89cd2771c024e239b8394eae307003b755c75e42acd2da41d9280a884d0846e0"
      ].filter(Boolean);

      if (allowAppKey && incomingKey && validApiKeys.includes(incomingKey)) {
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
      } else if (decoded.type === "portal") {
        user = await User.findById(decoded._id).select("isBlock");
        if (!user || user.isBlock) {
          return res.status(401).json({
            status: false,
            error: "User account is inactive",
          });
        }
        userType = "portal";
      } else {
        // Management account (BD, Sub Admin, Country Manager, etc.)
        user = await ManagementAccount.findById(decoded._id).select(
          "passwordChangedAt isActive roleType user"
        );
        if (user && user.isActive !== false) {
          userType = "management";
        } else {
          // Legacy admin JWTs have no `type` field.
          const adminDoc = await Admin.findById(decoded._id).select("passwordChangedAt");
          if (adminDoc) {
            user = adminDoc;
            userType = "admin";
          } else {
            const agency = await Agency.findById(decoded._id).select("isActive user");
            if (!agency || agency.isActive === false) {
              return res.status(401).json({
                status: false,
                error: "Management account is inactive",
              });
            }
            user = {
              _id: agency._id,
              roleType: "agency",
              isActive: true,
              user: agency.user,
              passwordChangedAt: null,
            };
            userType = "agency";
          }
        }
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
        roleType: user.roleType || (userType === "portal" ? "user" : null),
        linkedUserId:
          userType === "portal"
            ? decoded._id
            : user.user
            ? String(user.user._id || user.user)
            : null,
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
