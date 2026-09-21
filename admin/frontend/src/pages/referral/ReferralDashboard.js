import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { getReferralDashboard, getReferralList } from "../../store/referral/action";
import Pagination from "../Pagination";
import { defaultAvatarUrl, resolveMediaUrl } from "../../util/Config";

const ReferralDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalInvites: 0,
    totalRegistered: 0,
    activeUsers: 0,
    totalCoinsPaid: 0,
  });
  const [invites, setInvites] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [dashData, listData] = await Promise.all([
      getReferralDashboard(),
      getReferralList({ page, limit, search, status: statusFilter }),
    ]);

    if (dashData) setMetrics(dashData);
    if (listData) {
      setInvites(listData.data || []);
      setTotal(listData.total || 0);
    }
    setLoading(false);
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "rewarded":
        return <span className="badge bg-success text-white">Rewarded</span>;
      case "active":
        return <span className="badge bg-primary text-white">Active</span>;
      case "registered":
        return <span className="badge bg-info text-white">Registered</span>;
      case "opened":
        return <span className="badge bg-warning text-dark">Opened</span>;
      case "sent":
      default:
        return <span className="badge bg-secondary text-white">Sent</span>;
    }
  };

  return (
    <div className="main-content container-fluid" style={{ minHeight: "85vh" }}>
      <div className="page-title mb-4">
        <div className="row align-items-center">
          <div className="col-12 col-md-6">
            <h3 className="text-light mb-1" style={{ fontWeight: "700" }}>
              Share & Invite Management
            </h3>
            <p className="text-muted mb-0">
              Overview of invitations, user registrations, reward payouts & viral growth
            </p>
          </div>
          <div className="col-12 col-md-6 text-md-end mt-3 mt-md-0">
            <Link to="/referral-settings" className="btn btn-primary" style={{ borderRadius: "8px", fontWeight: "600" }}>
              <i className="bi bi-gear-fill me-2"></i>Reward & Anti-Spam Settings
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Metric Cards matching Image 2 */}
      <div className="row mb-4">
        <div className="col-6 col-lg-3">
          <div className="card shadow-sm border-0" style={{ background: "linear-gradient(135deg, #1e2640 0%, #2a3556 100%)", borderRadius: "14px" }}>
            <div className="card-body p-4 text-center">
              <div className="text-muted text-uppercase small font-weight-bold mb-2">Total Invites</div>
              <h2 className="text-white mb-0" style={{ fontWeight: "800" }}>
                {Number(metrics.totalInvites).toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="card shadow-sm border-0" style={{ background: "linear-gradient(135deg, #18333f 0%, #1e4b5f 100%)", borderRadius: "14px" }}>
            <div className="card-body p-4 text-center">
              <div className="text-muted text-uppercase small font-weight-bold mb-2">Registered</div>
              <h2 className="text-info mb-0" style={{ fontWeight: "800" }}>
                {Number(metrics.totalRegistered).toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3 mt-3 mt-lg-0">
          <div className="card shadow-sm border-0" style={{ background: "linear-gradient(135deg, #1d3326 0%, #245238 100%)", borderRadius: "14px" }}>
            <div className="card-body p-4 text-center">
              <div className="text-muted text-uppercase small font-weight-bold mb-2">Active Users</div>
              <h2 className="text-success mb-0" style={{ fontWeight: "800" }}>
                {Number(metrics.activeUsers).toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3 mt-3 mt-lg-0">
          <div className="card shadow-sm border-0" style={{ background: "linear-gradient(135deg, #3d2a1b 0%, #5e3f22 100%)", borderRadius: "14px" }}>
            <div className="card-body p-4 text-center">
              <div className="text-muted text-uppercase small font-weight-bold mb-2">Reward Paid (Coins)</div>
              <h2 className="text-warning mb-0" style={{ fontWeight: "800" }}>
                {Number(metrics.totalCoinsPaid).toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card border-0 shadow-sm mb-4" style={{ backgroundColor: "#1e2235", borderRadius: "12px" }}>
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-dark border-secondary text-muted">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-dark border-secondary text-light"
                  placeholder="Search by Invite Code or Source..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select bg-dark border-secondary text-light"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="sent">Sent</option>
                <option value="opened">Opened</option>
                <option value="registered">Registered</option>
                <option value="active">Active</option>
                <option value="rewarded">Rewarded</option>
              </select>
            </div>

            <div className="col-12 col-md-3 text-md-end">
              <button className="btn btn-outline-info w-100" onClick={loadData}>
                <i className="bi bi-arrow-clockwise me-1"></i> Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invites Data Table */}
      <div className="card border-0 shadow-sm" style={{ backgroundColor: "#1e2235", borderRadius: "12px" }}>
        <div className="card-body p-0 table-responsive">
          <table className="table table-hover text-light align-middle mb-0">
            <thead style={{ backgroundColor: "#171a29", color: "#9ca3af" }}>
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3">Sender (Referrer)</th>
                <th className="py-3">Receiver (Friend)</th>
                <th className="py-3">Invite Code</th>
                <th className="py-3">Channel / Source</th>
                <th className="py-3">Reward</th>
                <th className="py-3">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    <div className="spinner-border text-primary" role="status"></div>
                    <div className="mt-2">Loading invites...</div>
                  </td>
                </tr>
              ) : invites.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    No referral records found.
                  </td>
                </tr>
              ) : (
                invites.map((inv, idx) => (
                  <tr key={inv._id} style={{ borderBottom: "1px solid #282d45" }}>
                    <td className="px-4 text-muted">{(page - 1) * limit + idx + 1}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <img
                          src={resolveMediaUrl(inv.sender?.image) || defaultAvatarUrl}
                          alt=""
                          className="rounded-circle me-2"
                          style={{ width: "36px", height: "36px", objectFit: "cover" }}
                          onError={(e) => { e.currentTarget.src = defaultAvatarUrl; }}
                        />
                        <div>
                          <div style={{ fontWeight: "600" }}>{inv.sender?.name || "Unknown"}</div>
                          <div className="small text-muted">ID: {inv.sender?.uniqueId || "-"}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {inv.receiver ? (
                        <div className="d-flex align-items-center">
                          <img
                            src={resolveMediaUrl(inv.receiver?.image) || defaultAvatarUrl}
                            alt=""
                            className="rounded-circle me-2"
                            style={{ width: "36px", height: "36px", objectFit: "cover" }}
                            onError={(e) => { e.currentTarget.src = defaultAvatarUrl; }}
                          />
                          <div>
                            <div style={{ fontWeight: "600" }}>{inv.receiver?.name || "Friend"}</div>
                            <div className="small text-muted">ID: {inv.receiver?.uniqueId || "-"}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted italic">{inv.receiverPhone || "Pending Registration"}</span>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-dark text-info border border-secondary px-2 py-1" style={{ fontSize: "0.85rem" }}>
                        {inv.inviteCode}
                      </span>
                    </td>
                    <td>
                      <span className="text-capitalize text-muted">{inv.source || "Direct"}</span>
                    </td>
                    <td>
                      <span className="text-warning font-weight-bold">
                        {inv.rewardCoinsEarned > 0 ? `+${inv.rewardCoinsEarned} Coins` : "-"}
                      </span>
                    </td>
                    <td>{getStatusBadge(inv.status)}</td>
                    <td className="px-4 text-muted small">
                      {new Date(inv.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {total > limit && (
          <div className="p-3">
            <Pagination
              activePage={page}
              rowsPerPage={limit}
              userTotal={total}
              handlePageChange={(newPage) => setPage(newPage)}
              handleRowsPerPage={(newLimit) => setLimit(newLimit)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferralDashboard;
