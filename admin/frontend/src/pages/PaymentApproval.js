import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import {
  MASTER_ADMIN_POLL_MS,
  formatDateTime,
  statusBadgeClass,
} from "../util/masterAdminFormat";

/**
 * Master Admin — user redeem + agency redeem payout queue.
 * APIs: redeem?type=pending|solved|decline, redeem/:id?type=accept|decline
 *       agencyRedeem/getAgencyRedeem, agencyRedeem/update
 */
const PaymentApproval = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userPending, userSolved, userDeclined, agencyPending, agencyAccept, agencyDecline] =
        await Promise.all([
          axios.get("redeem", { params: { type: "pending", search: "ALL", start: 1, limit: 50 } }),
          axios.get("redeem", { params: { type: "solved", search: "ALL", start: 1, limit: 50 } }),
          axios.get("redeem", { params: { type: "decline", search: "ALL", start: 1, limit: 50 } }),
          axios.get("agencyRedeem/getAgencyRedeem", {
            params: { type: "pending", search: "ALL", start: 1, limit: 50 },
          }),
          axios.get("agencyRedeem/getAgencyRedeem", {
            params: { type: "accept", search: "ALL", start: 1, limit: 50 },
          }),
          axios.get("agencyRedeem/getAgencyRedeem", {
            params: { type: "decline", search: "ALL", start: 1, limit: 50 },
          }),
        ]);

      const mapUser = (list, statusLabel) =>
        (list || []).map((item) => {
          const user = item.user || item.userId || {};
          const dollar = Number(item.amount) || 0;
          const rCoin = Number(item.rCoin) || 0;
          return {
            id: item._id,
            source: "user",
            profileId: String(user.uniqueId || item._id?.slice(-8) || "—"),
            name: user.name || "User",
            type: "Host / User Cashout",
            dollar,
            equivalentBDT: Math.round(dollar * 115) || rCoin,
            paymentMethod: item.paymentGateway || "—",
            accountDetails: item.description || "—",
            date: formatDateTime(item.createdAt || item.date),
            status: statusLabel,
            pending: statusLabel === "Pending",
          };
        });

      const mapAgency = (list, statusLabel) =>
        (list || []).map((item) => {
          const agency = item.agency || {};
          const dollar = Number(item.amount) || 0;
          const rCoin = Number(item.rCoin) || 0;
          return {
            id: item._id,
            source: "agency",
            profileId: String(agency.agencyCode || agency._id?.slice(-6) || "AGE"),
            name: agency.name || "Agency",
            type: "Agency Withdraw",
            dollar,
            equivalentBDT: Math.round(dollar * 115) || rCoin,
            paymentMethod: item.paymentGateway || "—",
            accountDetails: item.description || "—",
            date: formatDateTime(item.createdAt || item.date),
            status: statusLabel,
            pending: statusLabel === "Pending",
          };
        });

      const unwrapUser = (body) => {
        const d = body?.data ?? body;
        if (Array.isArray(d?.redeem)) return d.redeem;
        if (Array.isArray(d?.data)) return d.data;
        if (Array.isArray(d)) return d;
        return [];
      };
      const unwrapAgency = (body) => {
        const d = body?.data ?? body;
        if (Array.isArray(d?.data)) return d.data;
        if (Array.isArray(d?.agencyRedeem)) return d.agencyRedeem;
        if (Array.isArray(d)) return d;
        return [];
      };

      const merged = [
        ...mapUser(unwrapUser(userPending), "Pending"),
        ...mapUser(unwrapUser(userSolved), "Approved"),
        ...mapUser(unwrapUser(userDeclined), "Rejected"),
        ...mapAgency(unwrapAgency(agencyPending), "Pending"),
        ...mapAgency(unwrapAgency(agencyAccept), "Approved"),
        ...mapAgency(unwrapAgency(agencyDecline), "Rejected"),
      ].sort((a, b) => {
        if (a.pending !== b.pending) return a.pending ? -1 : 1;
        return String(b.date).localeCompare(String(a.date));
      });

      setRows(merged);
    } catch (err) {
      Toast("error", err.message || "Failed to load payouts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, MASTER_ADMIN_POLL_MS);
    return () => clearInterval(timer);
  }, [fetchData]);

  const handleAction = async (item, approve) => {
    setBusyId(item.id);
    try {
      if (item.source === "user") {
        const type = approve ? "accept" : "decline";
        if (!approve) {
          const reason = window.prompt("Rejection reason (optional):") || "";
          void reason;
        } else {
          const ok = window.confirm(`Approve payout for ${item.name}?`);
          if (!ok) return;
        }
        const res = await axios.patch(`redeem/${item.id}?type=${type}`);
        const body = res?.data ?? res;
        if (!body.status) {
          Toast("error", body.message || "Action failed");
          return;
        }
        Toast("success", approve ? "Payout approved" : "Payout rejected");
      } else {
        if (approve) {
          const ok = window.confirm(`Approve agency payout for ${item.name}?`);
          if (!ok) return;
          const res = await axios.patch(
            `agencyRedeem/update?agencyRedeemId=${item.id}&type=accept`
          );
          const body = res?.data ?? res;
          if (!body.status) {
            Toast("error", body.message || "Action failed");
            return;
          }
        } else {
          const reason = window.prompt("Rejection reason (required):");
          if (!reason) {
            Toast("error", "Reason is required for agency decline");
            return;
          }
          const res = await axios.patch(
            `agencyRedeem/update?agencyRedeemId=${item.id}&type=decline&reason=${encodeURIComponent(
              reason
            )}`
          );
          const body = res?.data ?? res;
          if (!body.status) {
            Toast("error", body.message || "Action failed");
            return;
          }
        }
        Toast("success", approve ? "Agency payout approved" : "Agency payout rejected");
      }
      fetchData();
    } catch (err) {
      Toast("error", err.message || "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const filteredData = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return rows;
    return rows.filter(
      (item) =>
        item.name.toLowerCase().includes(s) ||
        item.profileId.toLowerCase().includes(s) ||
        item.paymentMethod.toLowerCase().includes(s) ||
        item.type.toLowerCase().includes(s)
    );
  }, [rows, search]);

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Payment Approval
                </h3>
              </div>
              <div className="col-12 col-md-6 order-md-2 order-first">
                <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
                  <ol className="breadcrumb">
                    <li className="breadcrumb-item">
                      <Link to="/admin/dashboard" className="text-danger">
                        Dashboard
                      </Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                      Payment Approval
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-6">
                  <h4 className="text-light m-0">
                    PAYOUT REQUEST QUEUE {loading ? "(loading…)" : `(${filteredData.length})`}
                  </h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0 gap-2">
                  <button className="btn btn-sm btn-outline-light" onClick={fetchData} type="button">
                    Refresh
                  </button>
                  <div className="input-group border rounded-pill" style={{ maxWidth: "280px" }}>
                    <input
                      type="search"
                      placeholder="Search payouts..."
                      className="form-control bg-none border-0 rounded-pill searchBar text-white"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="input-group-prepend border-0">
                      <div className="btn text-danger">
                        <i className="fas fa-search mt-1"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle">
                <thead>
                  <tr>
                    <th>PROFILE ID</th>
                    <th>ACCOUNT NAME</th>
                    <th>TYPE</th>
                    <th>DOLLAR ($)</th>
                    <th>EQUIVALENT / COIN</th>
                    <th>PAYMENT METHOD</th>
                    <th>ACCOUNT DETAILS</th>
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={`${item.source}-${item.id}`}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td>{item.type}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>
                          ${Number(item.dollar || 0).toFixed(2)}
                        </td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>
                          {Number(item.equivalentBDT || 0).toLocaleString()}
                        </td>
                        <td>{item.paymentMethod}</td>
                        <td style={{ fontFamily: "monospace" }}>{item.accountDetails}</td>
                        <td>{item.date}</td>
                        <td>
                          <span className={`badge ${statusBadgeClass(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.pending ? (
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm btn-success d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                disabled={busyId === item.id}
                                onClick={() => handleAction(item, true)}
                              >
                                <i className="fas fa-check"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                disabled={busyId === item.id}
                                onClick={() => handleAction(item, false)}
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            </div>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No Payout Requests Found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentApproval;
