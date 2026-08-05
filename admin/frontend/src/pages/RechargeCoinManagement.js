import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import {
  MASTER_ADMIN_POLL_MS,
  formatDateTime,
  formatStatusLabel,
  statusBadgeClass,
} from "../util/masterAdminFormat";

/**
 * Master Admin — Buy + Recharge coin requests from Phone Simulator.
 * Live API: GET coinRequest/?types=BUY,RECHARGE  PATCH coinRequest/:id/status
 */
const RechargeCoinManagement = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("coinRequest/", {
        params: { types: "BUY,RECHARGE", limit: 100, page: 1 },
      });
      const body = res?.data ?? res;
      if (body.status) {
        setData(body.data || []);
      } else {
        Toast("error", body.message || "Failed to load recharge requests");
      }
    } catch (err) {
      Toast("error", err.message || "Failed to load recharge requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, MASTER_ADMIN_POLL_MS);
    return () => clearInterval(timer);
  }, [fetchData]);

  const handleAction = async (id, newStatus) => {
    const apiStatus = newStatus === "Approved" ? "APPROVED" : "REJECTED";
    if (apiStatus === "APPROVED") {
      const ok = window.confirm(
        "Approve this request? Coin balances will be adjusted automatically."
      );
      if (!ok) return;
    }
    let reviewNote = "";
    if (apiStatus === "REJECTED") {
      reviewNote = window.prompt("Rejection note (optional):") || "";
    }
    setBusyId(id);
    try {
      const res = await axios.patch(`coinRequest/${id}/status`, {
        status: apiStatus,
        reviewNote,
      });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", `Recharge request ${newStatus.toLowerCase()} successfully`);
        fetchData();
      } else {
        Toast("error", body.message || "Action failed");
      }
    } catch (err) {
      Toast("error", err.message || "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const rows = useMemo(() => {
    return (data || []).map((item) => ({
      id: item._id,
      profileId: String(item.user?.uniqueId || item._id?.slice(-8) || "—"),
      name: item.user?.name || "Unknown",
      coins: Number(item.amount) || 0,
      channel: item.note || item.type || "—",
      amountUSD: Number(item.dollarAmount) || 0,
      date: formatDateTime(item.createdAt),
      status: formatStatusLabel(item.status),
      rawStatus: item.status,
      type: item.type,
    }));
  }, [data]);

  const filteredData = rows.filter((item) => {
    const s = search.toLowerCase();
    if (!s) return true;
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      String(item.channel).toLowerCase().includes(s) ||
      String(item.type).toLowerCase().includes(s)
    );
  });

  const pendingCount = rows.filter((d) => d.rawStatus === "PENDING").length;
  const approvedCount = rows.filter((d) => d.rawStatus === "APPROVED").length;
  const todayUsd = rows
    .filter((d) => {
      if (d.rawStatus !== "APPROVED") return false;
      const src = data.find((x) => x._id === d.id);
      if (!src?.createdAt) return false;
      const day = new Date(src.createdAt).toDateString();
      return day === new Date().toDateString();
    })
    .reduce((sum, d) => sum + d.amountUSD, 0);

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Recharge Coin Management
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
                      Recharge Coin Management
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #8e44ad, #9b59b6)" }}>
                <h6>Approved Today (USD)</h6>
                <h3>${todayUsd.toFixed(2)}</h3>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #d35400, #e67e22)" }}>
                <h6>Pending Requests</h6>
                <h3>{pendingCount}</h3>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #27ae60, #2ecc71)" }}>
                <h6>Total Approved</h6>
                <h3>{approvedCount}</h3>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-6">
                  <h4 className="text-light m-0">
                    BUY / RECHARGE REQUESTS {loading ? "(loading…)" : ""}
                  </h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0 gap-2">
                  <button className="btn btn-sm btn-outline-light" onClick={fetchData} type="button">
                    Refresh
                  </button>
                  <div className="input-group border rounded-pill" style={{ maxWidth: "280px" }}>
                    <input
                      type="search"
                      placeholder="Search requests..."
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
                    <th>USER NAME</th>
                    <th>TYPE</th>
                    <th>COINS AMOUNT</th>
                    <th>NOTE / CHANNEL</th>
                    <th>AMOUNT (USD)</th>
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td>
                          <span className="badge bg-info">{item.type}</span>
                        </td>
                        <td className="text-warning" style={{ fontWeight: "600" }}>
                          {item.coins.toLocaleString()}
                        </td>
                        <td>{item.channel}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>
                          ${item.amountUSD.toFixed(2)}
                        </td>
                        <td>{item.date}</td>
                        <td>
                          <span className={`badge ${statusBadgeClass(item.rawStatus)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.rawStatus === "PENDING" ? (
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm btn-success d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                disabled={busyId === item.id}
                                onClick={() => handleAction(item.id, "Approved")}
                              >
                                <i className="fas fa-check"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                disabled={busyId === item.id}
                                onClick={() => handleAction(item.id, "Rejected")}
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
                      <td colSpan="9" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No Buy / Recharge Requests Found"}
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

export default RechargeCoinManagement;
