/**
 * auditLogger.middleware.js
 * ─────────────────────────────────────────────────────────────
 * Global middleware that transparently intercepts every mutating
 * API request (POST / PUT / PATCH / DELETE) after a successful
 * response and saves an audit log entry to MongoDB.
 *
 * ✅ Zero changes needed to existing controllers.
 * ✅ Identifies Admin vs Staff from JWT automatically.
 * ✅ Captures real client IP (even behind proxies).
 * ✅ Sanitises request body (removes passwords / tokens).
 * ✅ Only saves on HTTP 2xx responses.
 */

const jwt = require("jsonwebtoken");
const config = require("../../config");
const Admin = require("../admin/admin.model");
const Staff = require("../staff/staff.model");
const AuditHistory = require("../auditHistory/auditHistory.model");

// ── URL segment → pretty module name map ─────────────────────
const MODULE_MAP = {
  banner: "Banner",
  accessrole: "Access Roles",
  staff: "Staff",
  theme: "Theme",
  gift: "Gift",
  giftcategory: "Gift Category",
  reaction: "Reaction",
  hashtag: "Hashtag",
  level: "Level",
  song: "Song",
  currency: "Currency",
  location: "Country",
  setting: "Setting",
  advertisement: "Google Ad",
  coinplan: "Coin Plan",
  vipplan: "VIP Plan",
  coinSeller: "Coin Seller",
  coinseller: "Coin Seller",
  agency: "Agency",
  agencyredeem: "Agency Redeem",
  hostrequest: "Host Request",
  host: "Host",
  commission: "Commission",
  badge: "Badges",
  tags: "Tags",
  sticker: "Sticker",
  svga: "SVGA",
  avatarframe: "Avatar Frame",
  paymentmethod: "Payment Method",
  notification: "Notification",
  user: "User",
  liveuser: "Live User",
  post: "Post",
  video: "Video",
  report: "Report",
  complain: "Complain",
  redeem: "Redeem",
  admin: "Admin",
  role: "Access Roles",
};

// Routes to completely skip logging (GET-only, auth, uploads with
// no admin action, etc.)
const SKIP_PATHS = [
  "/auditHistory",
  "/login",
  "/logout",
  "/admin/login",
  "/forgetPassword",
  "/changePassword",
  "/getProfile",
  "/profile",
  "/refresh",
  "/dashboard",
  "/getStreamingSummary",
  "/history",
  "/follower",
  "/chat",
  "/comment",
  "/fakeComment",
  "/block",
  "/favorite",
  "/pkGiftHistory",
  "/fansRanking",
  "/coinSellerHistory",
  "/agencySettlement",
  "/hostSettlement",
];

// ── Helper: infer module name from URL ───────────────────────
function inferModule(url) {
  // Strip query string
  const clean = url.split("?")[0].toLowerCase();
  // Try each key in order of specificity (longer keys first)
  const keys = Object.keys(MODULE_MAP).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (clean.includes(key.toLowerCase())) return MODULE_MAP[key];
  }
  // Fallback: capitalise the first path segment
  const segment = clean.split("/").filter(Boolean)[0] || "Unknown";
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

// ── Helper: infer action from method + URL ───────────────────
function inferAction(method, url, body = {}) {
  const u = url.toLowerCase();
  
  // Special handling for badge assignment
  if (u.includes("assignbadge") && body.action) {
    if (body.action === "remove") return "Delete";
    if (body.action === "clear") return "Delete";
    if (body.action === "add") return "Create";
  }
  
  const isToggle =
    u.includes("status") ||
    u.includes("switch") ||
    u.includes("active") ||
    u.includes("toggle") ||
    u.includes("vipbanner");
  if (method === "DELETE") return "Delete";
  if (method === "POST") return "Create";
  if (isToggle) return "Toggle Status";
  return "Update";
}

// ── Helper: extract a target ID from params or body ──────────
function extractTargetId(req) {
  // Try URL params first (e.g. /:bannerId, /:id)
  const paramId = Object.values(req.params || {}).find((v) =>
    /^[a-f\d]{24}$/i.test(v)
  );
  if (paramId) return paramId;
  // Try body
  const body = req.body || {};
  const bodyId =
    body._id ||
    body.id ||
    body.roleId ||
    body.bannerId ||
    body.themeId ||
    body.userId ||
    null;
  return bodyId ? String(bodyId) : "";
}

// ── Helper: get real client IP ───────────────────────────────
function getClientIp(req) {
  return (
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.headers["x-real-ip"] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    "unknown"
  );
}

// ── Helper: sanitise body (remove sensitive keys) ────────────
function sanitiseBody(body = {}) {
  const REDACT = ["password", "token", "secret", "Authorization", "key"];
  const clean = { ...body };
  for (const k of REDACT) {
    if (k in clean) clean[k] = "***";
  }
  return clean;
}

// ── Helper: decode JWT and fetch user info ───────────────────
async function resolveUser(req) {
  try {
    const token = req.get("Authorization");
    if (!token) return null;
    const decoded = jwt.verify(token, config.JWT_SECRET);

    if (decoded.type === "staff") {
      const staff = await Staff.findById(decoded._id).select("name email").lean();
      if (staff) return { name: staff.name, email: staff.email, type: "Staff" };
    } else {
      const admin = await Admin.findById(decoded._id).select("name email").lean();
      if (admin) return { name: admin.name || "Admin", email: admin.email, type: "Admin" };
    }
  } catch (_) {
    // ignore JWT errors — action still proceeds, just won't be attributed
  }
  return null;
}

// ── Exported middleware ───────────────────────────────────────
module.exports = async (req, res, next) => {
  // Only intercept mutating methods
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();

  // Skip excluded paths
  const url = req.originalUrl || req.url || "";
  if (SKIP_PATHS.some((p) => url.toLowerCase().startsWith(p.toLowerCase()))) {
    return next();
  }

  // Capture a snapshot of the body now (before controllers may mutate it)
  const bodySnapshot = sanitiseBody(req.body);
  const ip = getClientIp(req);
  const route = url.split("?")[0];
  const method = req.method;
  const module = inferModule(url);
  const action = inferAction(method, url, req.body);
  const targetId = extractTargetId(req);

  // Capture response body for toggle status actions
  let responseData = null;
  if (action === "Toggle Status") {
    const originalJson = res.json.bind(res);
    res.json = function (data) {
      responseData = data;
      return originalJson(data);
    };
  }

  // Intercept after response is finished
  res.on("finish", async () => {
    // Only log successful responses
    if (res.statusCode < 200 || res.statusCode >= 300) return;
    // Don't log read-only responses to mutating paths
    // (some controllers reply 200 to "not found" with status:false — acceptable)

    try {
      const user = await resolveUser(req);
      if (!user) return; // unauthenticated — skip

      let description = `${action} action on ${module} completed successfully.`;
      
      // Special description for toggle status actions
      if (action === "Toggle Status" && responseData) {
        // Check various possible response formats
        const newStatus = responseData.isActive ?? responseData.status ?? responseData.data?.isActive;
        if (newStatus !== undefined) {
          const statusText = newStatus ? "enabled" : "disabled";
          description = `${module} status ${statusText} successfully.`;
        }
      }

      await AuditHistory.create({
        user,
        module,
        action,
        description,
        targetId,
        ip,
        route,
        requestData: bodySnapshot,
      });
    } catch (err) {
      // Never let audit logging break the main flow
      console.error("[AuditLogger] Failed to save log:", err.message);
    }
  });

  next();
};
