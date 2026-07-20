import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import axios from "axios";

const unwrap = (res) => res?.data ?? res;

export const getManagementAccounts = async ({
  roleType,
  roomType,
  search = "",
  page = 1,
  limit = 100,
  parentId,
} = {}) => {
  const params = new URLSearchParams();
  if (roleType) params.set("roleType", roleType);
  if (roomType !== undefined && roomType !== null && roomType !== "") {
    params.set("roomType", roomType);
  }
  if (search) params.set("search", search);
  if (parentId) params.set("parentId", parentId);
  params.set("page", page);
  params.set("limit", limit);

  const res = await apiInstanceFetch.get(
    `managementAccount?${params.toString()}`
  );
  if (!res.status) {
    Toast("error", res.message || "Failed to load accounts");
    return { data: [], total: 0 };
  }
  return { data: res.data || [], total: res.total || 0 };
};

export const getManagementParents = async (roleType, roomType = 0) => {
  const res = await apiInstanceFetch.get(
    `managementAccount/parents?roleType=${roleType}&roomType=${roomType}`
  );
  if (!res.status) return [];
  return res.data || [];
};

export const getManagementTree = async (id) => {
  // Prefer public phone route when no admin JWT (Android WebView phone-panel)
  const hasAuth = !!sessionStorage.getItem("TOKEN");
  const path = hasAuth
    ? `managementAccount/${id}/tree`
    : `managementAccount/phone/${id}/tree`;
  const res = await apiInstanceFetch.get(path);
  if (!res.status) {
    // Fallback to the other path once
    const fallback = hasAuth
      ? `managementAccount/phone/${id}/tree`
      : `managementAccount/${id}/tree`;
    const retry = await apiInstanceFetch.get(fallback);
    if (!retry.status) {
      Toast("error", retry.message || res.message || "Failed to load hierarchy");
      return { account: null, children: [] };
    }
    return retry.data || { account: null, children: [] };
  }
  return res.data || { account: null, children: [] };
};

export const createManagementAccount = async (payload) => {
  const res = await axios.post("managementAccount", payload);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to create");
    return null;
  }
  Toast("success", body.message || "Created");
  return body.data;
};

export const updateManagementAccount = async (id, payload) => {
  const res = await axios.patch(`managementAccount/${id}`, payload);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to update");
    return null;
  }
  Toast("success", body.message || "Updated");
  return body.data;
};

export const deleteManagementAccount = async (id) => {
  const res = await axios.delete(`managementAccount/${id}`);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to delete");
    return false;
  }
  Toast("success", body.message || "Deleted");
  return true;
};

export const getHostProfiles = async ({
  roomType,
  search = "ALL",
  page = 1,
  limit = 50,
  agencyId,
} = {}) => {
  const params = new URLSearchParams();
  if (roomType !== undefined && roomType !== null && roomType !== "") {
    params.set("roomType", roomType);
  }
  if (search) params.set("search", search);
  if (agencyId) params.set("agencyId", agencyId);
  params.set("page", page);
  params.set("limit", limit);
  const res = await apiInstanceFetch.get(`hostProfile?${params.toString()}`);
  if (!res.status) {
    Toast("error", res.message || "Failed to load hosts");
    return { data: [], total: 0 };
  }
  return { data: res.data || [], total: res.total || 0 };
};

export const backfillHostProfiles = async () => {
  const res = await axios.post("hostProfile/backfill");
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Backfill failed");
    return null;
  }
  Toast("success", body.message || "Backfill complete");
  return body.data;
};
