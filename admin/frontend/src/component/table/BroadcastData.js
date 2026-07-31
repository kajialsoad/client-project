import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import { baseURL } from "../../util/Config";
import axios from "axios";

// Date range presets understood by the backend (giftHistory.allBroadcastData).
const RANGE_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "last7", label: "Last 7 Days" },
  { key: "last30", label: "Last 30 Days" },
  { key: "thismonth", label: "This Month" },
  { key: "prevmonth", label: "Previous Month" },
  { key: "all", label: "All Time" },
  { key: "custom", label: "Custom" },
];

const ROOM_OPTIONS = [
  { key: "all", label: "All Rooms" },
  { key: "1", label: "Voice Room" },
  { key: "0", label: "Live Room" },
];

const REFRESH_MS = 5000; // real-time poll interval

/**
 * All-User Real-time Broadcast Data.
 *
 * Admin-wide live feed of every Voice / Live room gift transaction with
 * sender / receiver, gift value, dollar earning and date-time. Auto-refreshes
 * every few seconds when Live mode is on, and supports date-range, room-type
 * and free-text filters plus pagination.
 */
const BroadcastData = () => {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [range, setRange] = useState("today");
  const [roomType, setRoomType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(30);

  const [live, setLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const didLoadRef = useRef(false);

  // Debounce the search box so typing doesn't hammer the API.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Reset to first page whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [range, roomType, fromDate, toDate, debouncedSearch]);

  const fetchRows = useCallback(
    async (background = false) => {
      if (!background) setLoading(true);
      try {
        const params = { range, page, limit };
        if (roomType === "0" || roomType === "1") params.roomType = roomType;
        if (range === "custom") {
          if (fromDate) params.fromDate = fromDate;
          if (toDate) params.toDate = toDate;
        }
        if (debouncedSearch) params.search = debouncedSearch;

        const res = await axios.get("giftHistory/allBroadcastData", { params });
        const body = res?.data ?? res;
        if (body.status) {
          setRows(body.data || []);
          setSummary(body.summary || null);
          setTotal(body.total || 0);
          setLastUpdated(new Date());
        } else if (!background) {
          Toast("error", body.message || "Failed to load broadcast data");
        }
      } catch (error) {
        if (!background) Toast("error", error.message || "Error loading broadcast data");
      } finally {
        if (!background) setLoading(false);
        didLoadRef.current = true;
      }
    },
    [range, roomType, fromDate, toDate, debouncedSearch, page, limit]
  );

  // Load on filter / page change.
  useEffect(() => {
    fetchRows(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, roomType, fromDate, toDate, debouncedSearch, page]);

  // Real-time polling (background refresh, no spinner) while Live is on.
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => fetchRows(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [live, fetchRows]);

  const totalPages = Math.max(Math.ceil(total / limit), 1);

  const summaryCards = [
    { label: "Total Transactions", value: Number(summary?.totalTransactions || 0).toLocaleString(), color: "#3498db" },
    { label: "Total Gift Value", value: Number(summary?.totalGiftValue || 0).toLocaleString(), color: "#f39c12" },
    { label: "Total Dollar Earned", value: "$" + Number(summary?.totalDollarEarned || 0).toLocaleString(), color: "#20bf6b" },
    { label: "Voice Room Earning", value: Number(summary?.totalVoiceRoomEarning || 0).toLocaleString(), color: "#8854d0" },
    { label: "Live Room Earning", value: Number(summary?.totalLiveRoomEarning || 0).toLocaleString(), color: "#eb3b5a" },
  ];

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Broadcast Data</h3>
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
                  Broadcast Data
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="mainTable p-3" style={{ background: "#fff", borderRadius: "10px" }}>
        {/* Summary cards */}
        <div className="row g-3 mb-3">
          {summaryCards.map((card) => (
            <div className="col-6 col-md-4 col-lg" key={card.label}>
              <div
                style={{
                  background: card.color,
                  borderRadius: "12px",
                  padding: "14px 16px",
                  color: "#fff",
                  height: "100%",
                }}
              >
                <div style={{ fontSize: "12px", opacity: 0.9, fontWeight: 600 }}>{card.label}</div>
                <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>{card.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="form-select form-select-sm"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              style={{ width: "auto" }}
            >
              {RANGE_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>

            {range === "custom" && (
              <>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  style={{ width: "auto" }}
                />
                <span className="text-muted">to</span>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  style={{ width: "auto" }}
                />
              </>
            )}

            <select
              className="form-select form-select-sm"
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              style={{ width: "auto" }}
            >
              {ROOM_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search name / user id / room / gift"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "230px" }}
            />
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {lastUpdated && (
              <span className="text-muted" style={{ fontSize: "12px" }}>
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              className={`btn btn-sm ${live ? "btn-success" : "btn-outline-secondary"}`}
              onClick={() => setLive((v) => !v)}
              title="Toggle real-time auto refresh"
            >
              <i className={`fas ${live ? "fa-circle" : "fa-pause"}`} style={{ fontSize: "9px", marginRight: "6px" }}></i>
              {live ? "Live" : "Paused"}
            </button>
            <button className="btn btn-sm btn-outline-primary" onClick={() => fetchRows(false)}>
              <i className="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>

        {/* Table */}
        {loading && !didLoadRef.current ? (
          <div className="text-center p-5">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="text-center p-5 text-muted">
            No gift transactions found for the selected filters. Try a wider date range or clear the search.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Gift Sender</th>
                  <th>Gift Receiver</th>
                  <th>Gift</th>
                  <th>Amount</th>
                  <th>$ Earned</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row._id}>
                    <td style={{ fontSize: "12px" }}>{row.roomId || "-"}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: row.roomType === 1 ? "#8854d0" : "#eb3b5a",
                          color: "#fff",
                          fontSize: "11px",
                        }}
                      >
                        {row.roomTypeLabel}
                      </span>
                    </td>
                    <td>
                      {row.senderName || "-"}
                      {row.senderUserId ? (
                        <div className="text-muted" style={{ fontSize: "11px" }}>
                          ID: {row.senderUserId}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      {row.receiverName || "-"}
                      {row.receiverUserId ? (
                        <div className="text-muted" style={{ fontSize: "11px" }}>
                          ID: {row.receiverUserId}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {row.giftImage ? (
                          <img
                            src={row.giftImage.startsWith("http") ? row.giftImage : baseURL + row.giftImage}
                            alt={row.giftName}
                            style={{ width: "28px", height: "28px", borderRadius: "6px", objectFit: "cover" }}
                          />
                        ) : null}
                        <span style={{ fontSize: "12px" }}>
                          {row.giftName || "Gift"}
                          {row.giftCount > 1 ? ` ×${row.giftCount}` : ""}
                        </span>
                      </div>
                    </td>
                    <td className="fw-bold" style={{ color: "#f39c12" }}>
                      {Number(row.giftAmount || 0).toLocaleString()}
                    </td>
                    <td className="fw-bold text-success">
                      +${Number(row.dollarEarning || 0).toFixed(2)}
                    </td>
                    <td style={{ fontSize: "12px" }}>
                      {row.date}
                      {row.time ? (
                        <div className="text-muted" style={{ fontSize: "11px" }}>
                          {row.time}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="d-flex justify-content-between align-items-center mt-2 flex-wrap gap-2">
            <span className="text-muted" style={{ fontSize: "12px" }}>
              Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total.toLocaleString()}
            </span>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <span style={{ fontSize: "12px" }}>
                Page {page} / {totalPages}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BroadcastData;
