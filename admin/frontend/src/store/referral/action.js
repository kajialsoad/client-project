import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";

export const getReferralDashboard = async () => {
  try {
    const res = await apiInstanceFetch.get("invite/admin/dashboard");
    if (!res.status) {
      Toast("error", res.message || "Failed to load dashboard metrics");
      return null;
    }
    return res.data;
  } catch (err) {
    console.error("getReferralDashboard", err);
    Toast("error", "Error fetching dashboard");
    return null;
  }
};

export const getReferralList = async ({ page = 1, limit = 20, search = "", status = "ALL" } = {}) => {
  try {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", limit);
    if (search) params.set("search", search);
    if (status && status !== "ALL") params.set("status", status);

    const res = await apiInstanceFetch.get(`invite/admin/list?${params.toString()}`);
    if (!res.status) {
      Toast("error", res.message || "Failed to load invites");
      return { data: [], total: 0 };
    }
    return { data: res.data || [], total: res.total || 0, page: res.page, limit: res.limit };
  } catch (err) {
    console.error("getReferralList", err);
    Toast("error", "Error fetching referral list");
    return { data: [], total: 0 };
  }
};

export const getReferralSettings = async () => {
  try {
    const res = await apiInstanceFetch.get("referralSetting/get");
    if (!res.status) {
      Toast("error", res.message || "Failed to load settings");
      return null;
    }
    return res.data;
  } catch (err) {
    console.error("getReferralSettings", err);
    Toast("error", "Error fetching referral settings");
    return null;
  }
};

export const updateReferralSettings = async (payload) => {
  try {
    const res = await apiInstanceFetch.post("referralSetting/update", payload);
    if (!res.status) {
      Toast("error", res.message || "Failed to update settings");
      return false;
    }
    Toast("success", "Referral settings updated successfully!");
    return true;
  } catch (err) {
    console.error("updateReferralSettings", err);
    Toast("error", "Error updating referral settings");
    return false;
  }
};
