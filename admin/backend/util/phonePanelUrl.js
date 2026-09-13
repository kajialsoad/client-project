const config = require("../config");

function phonePanelBase() {
  return String(
    config.PHONE_PANEL_PATH || "https://admin.luplive.com/phone-panel/"
  ).replace(/\/?$/, "/");
}

function phonePanelUrl(id, role) {
  if (!id) return "";
  const params = new URLSearchParams({ id: String(id) });
  if (role) params.set("role", String(role));
  return `${phonePanelBase()}?${params.toString()}`;
}

function rebaseToPhonePanel(storedUrl, fallbackRole) {
  const raw = String(storedUrl || "").trim();
  if (!raw || raw.toLowerCase() === "null" || raw.toLowerCase() === "undefined") {
    return "";
  }

  let id = "";
  let role = fallbackRole || "";
  try {
    const stored = new URL(raw, "https://admin.luplive.com");
    id = stored.searchParams.get("id") || "";
    role = role || stored.searchParams.get("role") || "";
  } catch {
    const idMatch = raw.match(/[?&]id=([^&#]+)/i);
    const roleMatch = raw.match(/[?&]role=([^&#]+)/i);
    id = idMatch ? decodeURIComponent(idMatch[1]) : "";
    role = role || (roleMatch ? decodeURIComponent(roleMatch[1]) : "");
  }

  return phonePanelUrl(id, role);
}

module.exports = {
  phonePanelUrl,
  rebaseToPhonePanel,
};
