const config = require("../config");

const toPublicAssetUrl = (rawPath) => {
  if (!rawPath) return "";
  const trimmed = String(rawPath).trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${config.baseURL}${trimmed.replace(/^\/+/, "")}`;
};

/** Append ?v= or &v= so clients/CDN fetch fresh assets after admin uploads. */
const withCacheBuster = (url, version) => {
  if (!url) return "";
  if (version === undefined || version === null || version === "") return url;
  const stamp =
    version instanceof Date
      ? version.getTime()
      : typeof version === "number"
        ? version
        : String(version);
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${stamp}`;
};

const publicAssetWithCacheBuster = (rawPath, version) =>
  withCacheBuster(toPublicAssetUrl(rawPath), version);

module.exports = {
  toPublicAssetUrl,
  withCacheBuster,
  publicAssetWithCacheBuster,
};
