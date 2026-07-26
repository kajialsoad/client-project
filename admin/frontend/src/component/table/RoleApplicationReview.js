import React, { useEffect, useState } from "react";
import { Toast } from "../../util/Toast";
import axios from "axios";
import dayjs from "dayjs";

const ROLE_LABEL = {
  agency: "Agency",
  bd: "BD",
  sub_admin: "Sub Admin",
};

const STATUS_BADGE = {
  1: { text: "Pending", className: "badge bg-warning text-dark" },
  2: { text: "Accepted", className: "badge bg-success" },
  3: { text: "Rejected", className: "badge bg-danger" },
};

/**
 * Master admin oversight for every role application in the hierarchy:
 * user applications (with or without an upline code), upline direct adds
 * waiting for user activation, and already decided records.
 */
const RoleApplicationReview = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("1");
  const [filterRole, setFilterRole] = useState("");
  const [adminQueueOnly, setAdminQueueOnly] = useState(false);

  useEffect(() => {
    fetchRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, filterRole, adminQueueOnly]);

  const fetchRows = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterRole) params.targetRole = filterRole;
      if (adminQueueOnly) params.adminQueueOnly = true;
      const res = await axios.get("roleApplication/adminList", { params });
      const body = res?.data ?? res;
      if (body.status) {
        setRows(body.data || []);
      } else {
        Toast("error", body.message || "Failed to load applications");
      }
    } catch (error) {
      Toast("error", error.message || "Error loading applications");
    } finally {
      setLoading(false);
    }
  };

  const decide = async (row, type) => {
    const role = ROLE_LABEL[row.targetRole] || row.targetRole;
    if (type === "accept") {
      const confirmed = window.confirm(
        `Approve this ${role} request for ${row.user?.name || "this user"}? The role record will be created.`
      );
      if (!confirmed) return;
    }
    const reason = type === "decline" ? window.prompt("Rejection note (optional):") : "";
    try {
      const res = await axios.patch("roleApplication/adminDecide", null, {
        params: { requestId: row._id, type, reason: reason || "" },
      });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", body.message || "Done");
        fetchRows();
      } else {
        Toast("error", body.message || "Action failed");
      }
    } catch (error) {
      Toast("error", error.message || "Action failed");
    }
  };

  return (
    <div className="mainTable">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <h4 className="mb-2">Role Applications ({rows.length})</h4>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select form-select-sm"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">All Status</option>
            <option value="1">Pending</option>
            <option value="2">Accepted</option>
            <option value="3">Rejected</option>
          </select>
          <select
            className="form-select form-select-sm"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">All Roles</option>
            <option value="agency">Agency</option>
            <option value="bd">BD</option>
            <option value="sub_admin">Sub Admin</option>
          </select>
          <div className="form-check mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="adminQueueOnly"
              checked={adminQueueOnly}
              onChange={(e) => setAdminQueueOnly(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="adminQueueOnly" style={{ fontSize: "13px" }}>
              Admin queue only
            </label>
          </div>
          <button className="btn btn-sm btn-outline-secondary" onClick={fetchRows}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-5">Loading...</div>
      ) : rows.length === 0 ? (
        <div className="text-center p-5 text-muted">No applications found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>User ID</th>
                <th>Role</th>
                <th>Room</th>
                <th>Source</th>
                <th>Reviewer</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const badge = STATUS_BADGE[row.status] || STATUS_BADGE[1];
                return (
                  <tr key={row._id}>
                    <td>{row.user?.name || "-"}</td>
                    <td>{row.user?.uniqueId ?? "-"}</td>
                    <td>{ROLE_LABEL[row.targetRole] || row.targetRole}</td>
                    <td>{row.roomType === 1 ? "Voice" : "Live"}</td>
                    <td>
                      {row.origin === "direct_assign"
                        ? `Added by ${row.assignedBy?.profileId || "upline"} (awaiting user)`
                        : row.referralCode
                        ? `Applied with ${row.referralCode}`
                        : "Applied to admin"}
                    </td>
                    <td>{row.reviewer?.profileId || "Master Admin"}</td>
                    <td>
                      <span className={badge.className}>{badge.text}</span>
                      {row.status === 3 && row.reason ? (
                        <div style={{ fontSize: "11px" }} className="text-muted">
                          {row.reason}
                        </div>
                      ) : null}
                    </td>
                    <td>{row.createdAt ? dayjs(row.createdAt).format("DD MMM YYYY HH:mm") : "-"}</td>
                    <td>
                      {row.status === 1 ? (
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm btn-success" onClick={() => decide(row, "accept")}>
                            Approve
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => decide(row, "decline")}>
                            Reject
                          </button>
                        </div>
                      ) : row.status === 2 ? (
                        <span className="text-muted" style={{ fontSize: "12px" }}>
                          {row.decidedByType === "admin" ? "By admin" : "By upline"}
                        </span>
                      ) : (
                        <button className="btn btn-sm btn-outline-success" onClick={() => decide(row, "accept")}>
                          Approve anyway
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RoleApplicationReview;
