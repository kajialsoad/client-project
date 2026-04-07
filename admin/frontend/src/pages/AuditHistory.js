import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";

// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
const API_BASE = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";

const getHeaders = () => ({
  Authorization: sessionStorage.getItem("TOKEN"),
  key: "BS67Rfb0Tf",
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const actionColor = (action) => {
  if (action === "Create") return { bg: "#00b894", label: "#fff" };
  if (action === "Delete") return { bg: "#e84393", label: "#fff" };
  if (action === "Update") return { bg: "#f39c12", label: "#fff" };
  if (action === "Toggle Status") return { bg: "#6c5ce7", label: "#fff" };
  return { bg: "#636e72", label: "#fff" };
};

const userTypeBadge = (type) => {
  if (type === "Admin") return { bg: "#e84393" };
  if (type === "Staff") return { bg: "#6c5ce7" };
  return { bg: "#636e72" };
};

const truncateId = (id) =>
  id && id.length > 18 ? id.slice(0, 18) + "…" : id;

// ── Format ISO date to "04 Apr 2026, 01:40:56 PM" ────────────────────────────
const formatDate = (iso) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const dayStr = d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }); // "04 Apr 2026"
    const timeStr = d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }); // "01:40:56 PM"
    return `${dayStr}, ${timeStr}`;
  } catch {
    return iso;
  }
};

// ── Detail Modal ──────────────────────────────────────────────────────────────
const DetailModal = ({ log, onClose }) => {
  if (!log) return null;
  const { bg: actBg, label: actLabel } = actionColor(log.action);
  const { bg: typeBg } = userTypeBadge(log.user?.type);

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", zIndex: 1055 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
        style={{ maxWidth: "520px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-content border-0 shadow-lg"
          style={{ backgroundColor: "#1e1e2d", borderRadius: "14px" }}
        >
          {/* Header */}
          <div className="modal-header border-0 pb-0 mt-2 mx-2 d-flex align-items-center">
            <h5 className="modal-title text-white fw-bold" style={{ fontSize: "17px" }}>
              Audit Log Detail
            </h5>
            <button type="button" className="btn-close btn-close-white ms-auto" onClick={onClose} />
          </div>

          {/* Body */}
          <div className="modal-body mx-3 mb-3 mt-2">
            <div className="d-flex flex-column gap-3">
              {/* Performed By */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>Performed By:&nbsp;</span>
                <span className="text-white fw-semibold">{log.user?.name}</span>
                <span className="text-muted" style={{ fontSize: "13px" }}> ({log.user?.email})</span>
              </div>

              {/* Type */}
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted" style={{ fontSize: "13px" }}>Type:</span>
                <span
                  className="badge"
                  style={{ backgroundColor: typeBg, color: "#fff", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500 }}
                >
                  {log.user?.type}
                </span>
              </div>

              {/* Module */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>Module:&nbsp;</span>
                <span className="text-white fw-semibold">{log.module}</span>
              </div>

              {/* Action */}
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted" style={{ fontSize: "13px" }}>Action:</span>
                <span
                  className="badge"
                  style={{ backgroundColor: actBg, color: actLabel, padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500 }}
                >
                  {log.action}
                </span>
              </div>

              {/* Date/Time */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>Date/Time:&nbsp;</span>
                <span className="text-white">{formatDate(log.createdAt)}</span>
              </div>

              {/* IP Address */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>IP Address:&nbsp;</span>
                <span className="text-white">{log.ip}</span>
              </div>

              {/* Route */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>Route:&nbsp;</span>
                <span className="text-white" style={{ fontFamily: "monospace", fontSize: "13px" }}>{log.route}</span>
              </div>

              {/* Description */}
              <div>
                <span className="text-muted" style={{ fontSize: "13px" }}>Description:&nbsp;</span>
                <span className="text-white">{log.description}</span>
              </div>

              {/* Divider */}
              <div style={{ borderTop: "1px solid #2d2d40" }} />

              {/* Request Data */}
              <div>
                <p className="text-muted mb-2" style={{ fontSize: "13px" }}>Request Data (Changes Submitted):</p>
                <div
                  style={{ backgroundColor: "#13131f", borderRadius: "8px", padding: "12px 14px", maxHeight: "220px", overflowY: "auto" }}
                >
                  <pre style={{ color: "#a29bfe", fontSize: "12px", margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {JSON.stringify(log.requestData, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const AuditHistory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [detailLog, setDetailLog] = useState(null);
  // ── All modules from navbar (dynamically defined) ────────────
  const ALL_MODULES = useMemo(() => [
    "Dashboard",
    "Banner",
    "User",
    "Fake User",
    "Live User",
    "Agency",
    "Agency History",
    "Agency Redeem",
    "Host Request",
    "Coin Seller",
    "User Redeem",
    "Plan",
    "Badges",
    "Tags",
    "Plan History",
    "Game",
    "Game History",
    "Gift Category",
    "Gift",
    "Reaction",
    "Entry Effect",
    "Avatar Frame",
    "Theme",
    "Song",
    "Hashtag",
    "Level",
    "Post",
    "Video",
    "Reported User",
    "Complain Request",
    "Google Ad",
    "Access Roles",
    "Staff",
    "Audit History",
    "Setting",
    "Profile",
  ], []);

  // ── Fetch logs from backend ──────────────────────────────────
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedModule) params.set("module", selectedModule);
      if (selectedAction) params.set("action", selectedAction);
      if (fromDate) params.set("fromDate", fromDate);
      if (toDate) params.set("toDate", toDate);
      if (search.trim()) params.set("search", search.trim());
      params.set("limit", "500");

      const res = await fetch(`${API_BASE}auditHistory/all?${params.toString()}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.status) setLogs(data.logs || []);
      else setLogs([]);
    } catch (err) {
      console.error("fetchLogs error:", err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [selectedModule, selectedAction, fromDate, toDate, search]);

  useEffect(() => {
    // Debounce search input by 400ms
    const timer = setTimeout(() => fetchLogs(), 400);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const ACTIONS = ["Create", "Update", "Delete", "Toggle Status"];

  const handleReset = () => {
    setSearch("");
    setSelectedModule("");
    setSelectedAction("");
    setFromDate("");
    setToDate("");
  };

  // ── Dropdown Styles ────────────────────────────────────────
  const dropStyle = {
    backgroundColor: "#1e1e2d",
    color: "#c8c8d8",
    border: "1px solid #323248",
    borderRadius: "8px",
    padding: "8px 14px",
    fontSize: "14px",
    cursor: "pointer",
    outline: "none",
    minWidth: "150px",
    appearance: "none",
    WebkitAppearance: "none",
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23a2a2b3' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
    paddingRight: "36px",
  };

  return (
    <>
      {/* Page Title */}
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-light">Audit History</h3>
          </div>
          <div className="col-12 col-md-6 order-md-2 order-first">
            <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard" className="text-danger">Dashboard</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Audit History</li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card-header">
        <div className="d-flex flex-wrap align-items-end gap-3 py-3">
          {/* Search */}
          <div className="input-group border rounded-pill" style={{ maxWidth: "280px", minWidth: "200px" }}>
            <span className="input-group-text border-0 bg-transparent">
              <i className="fas fa-search text-danger" style={{ fontSize: "13px" }} />
            </span>
            <input
              id="auditSearch"
              type="search"
              placeholder="Search by name, email, route..."
              className="form-control bg-none border-0 rounded-pill"
              style={{ fontSize: "13px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Module Dropdown */}
          <select
            id="auditModuleFilter"
            style={dropStyle}
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
          >
            <option value="">All Modules</option>
            {ALL_MODULES.map((m) => (
              <option key={m} value={m} style={{ backgroundColor: "#1e1e2d" }}>{m}</option>
            ))}
          </select>

          {/* Action Dropdown */}
          <select
            id="auditActionFilter"
            style={dropStyle}
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
          >
            <option value="">All Actions</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a} style={{ backgroundColor: "#1e1e2d" }}>{a}</option>
            ))}
          </select>

          {/* Date Range */}
          <div className="d-flex align-items-center gap-2">
            <input
              type="date"
              id="auditFromDate"
              className="form-control"
              style={{ backgroundColor: "#1e1e2d", color: "#c8c8d8", border: "1px solid #323248", borderRadius: "8px", fontSize: "13px", padding: "8px 12px", maxWidth: "160px", colorScheme: "dark" }}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <span className="text-muted" style={{ fontSize: "13px" }}>to</span>
            <input
              type="date"
              id="auditToDate"
              className="form-control"
              style={{ backgroundColor: "#1e1e2d", color: "#c8c8d8", border: "1px solid #323248", borderRadius: "8px", fontSize: "13px", padding: "8px 12px", maxWidth: "160px", colorScheme: "dark" }}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          {/* Reset */}
          <button
            id="auditResetBtn"
            className="btn"
            style={{ backgroundColor: "transparent", border: "1px solid #323248", color: "#a2a2b3", borderRadius: "8px", padding: "8px 20px", fontSize: "13px" }}
            onClick={handleReset}
          >
            Reset
          </button>
        </div>

        {/* Total Count */}
        <div className="mb-2 mt-1">
          <span className="text-muted" style={{ fontSize: "14px" }}>
            Total:{" "}
            <span style={{ color: "#e84393", fontWeight: 700 }}>
              {loading ? "..." : logs.length}
            </span>{" "}
            logs
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card-body card-overflow pt-0">
        <div className="table-responsive">
          <table className="table table-striped text-center mt-3" style={{ minWidth: "900px" }}>
            <thead>
              <tr>
                <th style={{ whiteSpace: "nowrap" }}>#</th>
                <th style={{ whiteSpace: "nowrap" }}>Date / Time</th>
                <th style={{ whiteSpace: "nowrap" }}>User</th>
                <th style={{ whiteSpace: "nowrap" }}>Module</th>
                <th style={{ whiteSpace: "nowrap" }}>Action</th>
                <th style={{ whiteSpace: "nowrap" }}>Description</th>
                <th style={{ whiteSpace: "nowrap" }}>Target ID</th>
                <th style={{ whiteSpace: "nowrap" }}>IP</th>
                <th style={{ whiteSpace: "nowrap" }}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-muted py-5">
                    <div className="d-flex flex-column align-items-center gap-2">
                      <div
                        className="spinner-border"
                        style={{ color: "#e84393", width: "28px", height: "28px" }}
                        role="status"
                      />
                      <span style={{ fontSize: "14px" }}>Loading audit logs...</span>
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-muted py-5">
                    <div className="d-flex flex-column align-items-center gap-2">
                      <i className="fas fa-search" style={{ fontSize: "28px", color: "#323248" }} />
                      <span style={{ fontSize: "14px" }}>No logs found for the selected filters.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log, index) => {
                  const { bg: actBg, label: actLabel } = actionColor(log.action);
                  const { bg: typeBg } = userTypeBadge(log.user?.type);
                  const dateStr = formatDate(log.createdAt);
                  const [datePart, timePart] = dateStr.split(", ");

                  return (
                    <tr key={log._id}>
                      {/* # */}
                      <td className="align-middle" style={{ fontSize: "13px" }}>{index + 1}</td>

                      {/* Date/Time */}
                      <td className="align-middle" style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                        <div className="fw-semibold text-light">{datePart}</div>
                        <div className="text-muted">{timePart}</div>
                      </td>

                      {/* User */}
                      <td className="align-middle" style={{ fontSize: "12px" }}>
                        <div className="fw-semibold text-light">{log.user?.name}</div>
                        <div className="text-muted">{log.user?.email}</div>
                        <span
                          className="badge"
                          style={{ backgroundColor: typeBg, color: "#fff", fontSize: "10px", padding: "2px 8px", borderRadius: "20px", fontWeight: 500 }}
                        >
                          {log.user?.type}
                        </span>
                      </td>

                      {/* Module */}
                      <td className="align-middle" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                        {log.module}
                      </td>

                      {/* Action */}
                      <td className="align-middle">
                        <span
                          className="badge"
                          style={{ backgroundColor: actBg, color: actLabel, padding: "5px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: 500, whiteSpace: "nowrap" }}
                        >
                          {log.action}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="align-middle" style={{ fontSize: "12px", color: "#a2a2b3" }}>
                        {log.description}
                      </td>

                      {/* Target ID */}
                      <td
                        className="align-middle"
                        style={{ fontSize: "11px", fontFamily: "monospace", color: "#a29bfe", whiteSpace: "nowrap", maxWidth: "130px", overflow: "hidden", textOverflow: "ellipsis" }}
                        title={log.targetId}
                      >
                        {truncateId(log.targetId)}
                      </td>

                      {/* IP */}
                      <td className="align-middle" style={{ fontSize: "12px", fontFamily: "monospace", whiteSpace: "nowrap", color: "#c8c8d8" }}>
                        {log.ip}
                      </td>

                      {/* Detail */}
                      <td className="align-middle">
                        <button
                          id={`auditDetail_${log._id}`}
                          type="button"
                          className="btn btn-sm btn-primary"
                          title="View Detail"
                          onClick={() => setDetailLog(log)}
                          style={{ padding: "5px 10px" }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {detailLog && <DetailModal log={detailLog} onClose={() => setDetailLog(null)} />}
    </>
  );
};

export default AuditHistory;
