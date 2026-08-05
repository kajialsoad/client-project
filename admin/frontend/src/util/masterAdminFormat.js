/** Shared formatters for Master Admin sidebar pages. */

export const STATUS_UI = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  0: "Pending",
  1: "Pending",
  2: "Approved",
  3: "Rejected",
};

export const statusBadgeClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "pending" || s === "0" || s === "1") return "bg-warning";
  if (s === "approved" || s === "2" || s === "accepted" || s === "solved") return "bg-success";
  return "bg-danger";
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return String(value);
  }
};

export const formatStatusLabel = (status) => {
  if (status === null || status === undefined) return "—";
  if (STATUS_UI[status] !== undefined) return STATUS_UI[status];
  const upper = String(status).toUpperCase();
  return STATUS_UI[upper] || String(status);
};

export const ROLE_REQUEST_LABEL = {
  agency: "Agency Join Request",
  bd: "BD Role Request",
  sub_admin: "Sub-Admin Role Request",
  direct_seller: "Direct Seller Verification",
  country_manager: "Country Manager Request",
  host: "Host Request",
  kyc: "KYC Verification",
};

/** Poll interval so Phone Simulator submissions appear without full page reload. */
export const MASTER_ADMIN_POLL_MS = 20000;
