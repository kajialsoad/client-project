import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import axios from "axios";

const unwrap = (res) => res?.data ?? res;

export const getSalaryRules = async (roomType) => {
  const query =
    roomType === undefined || roomType === null || roomType === ""
      ? "salary/rules"
      : `salary/rules?roomType=${roomType}`;
  const res = await apiInstanceFetch.get(query);
  if (!res.status) {
    Toast("error", res.message || "Failed to load salary rules");
    return [];
  }
  return res.data || [];
};

export const createSalaryRule = async (payload) => {
  const res = await axios.post("salary/rules", payload);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to create salary rule");
    return null;
  }
  Toast("success", body.message || "Salary rule created");
  return body.data;
};

export const updateSalaryRule = async (id, payload) => {
  const res = await axios.patch(`salary/rules/${id}`, payload);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to update salary rule");
    return null;
  }
  Toast("success", body.message || "Salary rule updated");
  return body.data;
};

export const deleteSalaryRule = async (id) => {
  const res = await axios.delete(`salary/rules/${id}`);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to delete salary rule");
    return false;
  }
  Toast("success", body.message || "Salary rule deleted");
  return true;
};

export const getSalaryProgress = async ({
  roomType,
  period,
  search = "ALL",
  page = 1,
  limit = 50,
}) => {
  const res = await apiInstanceFetch.get(
    `salary/progress?roomType=${roomType}&period=${period || ""}&search=${
      search || "ALL"
    }&page=${page}&limit=${limit}`
  );
  if (!res.status) {
    Toast("error", res.message || "Failed to load salary progress");
    return { rows: [], pagination: { page: 1, limit, total: 0, pages: 0 } };
  }
  return res.data || { rows: [], pagination: { page: 1, limit, total: 0, pages: 0 } };
};

export const createSalarySettlement = async (userId, { roomType, period }) => {
  const res = await axios.post(`salary/settlements/${userId}`, {
    roomType,
    period,
  });
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to create settlement");
    return null;
  }
  Toast("success", body.message || "Settlement created");
  return body.data;
};

export const updateSalarySettlementStatus = async (id, payload) => {
  const res = await axios.patch(`salary/settlements/${id}/status`, payload);
  const body = unwrap(res);
  if (!body.status) {
    Toast("error", body.message || "Failed to update settlement");
    return null;
  }
  Toast("success", body.message || "Settlement updated");
  return body.data;
};

export const getSalarySettlements = async ({ roomType, period, status }) => {
  const params = new URLSearchParams();
  if (roomType !== undefined && roomType !== null) params.set("roomType", roomType);
  if (period) params.set("period", period);
  if (status) params.set("status", status);
  const res = await apiInstanceFetch.get(`salary/settlements?${params.toString()}`);
  if (!res.status) {
    Toast("error", res.message || "Failed to load settlements");
    return [];
  }
  return res.data || [];
};
