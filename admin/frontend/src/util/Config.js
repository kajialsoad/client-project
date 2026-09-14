// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || (typeof window !== 'undefined' && window.location.hostname === 'localhost');

exports.baseURL = isDevelopment
  ? "http://localhost:5000/"
  : "https://admin.luplive.com/api/";

exports.assetURL = isDevelopment
  ? "http://localhost:5000/"
  : "https://admin.luplive.com/";

function assetBase() {
  if (typeof window !== "undefined" && window.location.hostname && window.location.hostname !== "localhost") {
    return `${window.location.origin}/`;
  }
  return exports.assetURL;
}

// Gift/SVGA/storage files must hit nginx static paths, not /api/*.
exports.resolveMediaUrl = function resolveMediaUrl(value) {
  if (!value || typeof value !== "string") return "";
  let url = value.trim().replace(/\\/g, "/");
  if (!url) return "";

  if (url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }

  const origin = assetBase().replace(/\/+$/, "");
  url = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):5000/i, origin);

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const path = url.replace(/^\/+/, "").replace(/^api\/+/i, "");
  if (
    /^(storage|svga)\//i.test(path) ||
    /\.(png|jpe?g|gif|webp|svga|mp4|apk|svg)$/i.test(path)
  ) {
    return `${origin}/${path}`;
  }

  return `${exports.baseURL.replace(/\/+$/, "")}/${path}`;
};

// SECURITY: This key must match backend SECRET_KEY
// For production, load from build-time environment variable
exports.key = process.env.REACT_APP_API_KEY || "BS67Rfb0Tf";
exports.projectName = "LupLive"
