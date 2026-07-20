import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSalaryProgress } from "../../store/salary/action";

const currentPeriod = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const LiveTargetTracker = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomTab, setRoomTab] = useState("live");
  const [period, setPeriod] = useState(currentPeriod());
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const loadProgress = useCallback(async () => {
    setLoading(true);
    const result = await getSalaryProgress({
      roomType,
      period,
      search: search.trim() || "ALL",
      page: 1,
      limit: 100,
    });
    const rows = (result.rows || []).map((row) => {
      const requiredHours =
        Number(row.requiredHoursPerDay || 0) *
        Number(row.requiredDaysPerMonth || 0);
      return {
        id: row.userId,
        name: row.user?.name || "-",
        profileId: String(row.user?.uniqueId || ""),
        levelName: row.rule?.levelName || "-",
        targetDays: Number(row.requiredDaysPerMonth || 0),
        completedDays: Number(row.completedDays || 0),
        targetHours: requiredHours,
        completedHours: Number(row.totalHours || 0),
        targetCoins: Number(row.giftTarget || 0),
        completedCoins: Number(row.giftIncome || 0),
        isTargetMet: Boolean(row.eligible),
        estimatedSalary: Number(row.estimatedSalary || 0),
      };
    });
    setHosts(rows);
    setLoading(false);
  }, [roomType, period, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProgress();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadProgress]);

  const trackedHosts = useMemo(() => {
    return hosts.map((h) => {
      const daysPct = h.targetDays
        ? Math.min(100, Math.round((h.completedDays / h.targetDays) * 100))
        : 0;
      const hoursPct = h.targetHours
        ? Math.min(100, Math.round((h.completedHours / h.targetHours) * 100))
        : 0;
      const coinsPct = h.targetCoins
        ? Math.min(100, Math.round((h.completedCoins / h.targetCoins) * 100))
        : 0;
      const overallPct = Math.round((daysPct + hoursPct + coinsPct) / 3);
      return { ...h, daysPct, hoursPct, coinsPct, overallPct };
    });
  }, [hosts]);

  const filteredHosts = trackedHosts.filter((h) => {
    const matchesSearch =
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.profileId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "achieved"
        ? h.isTargetMet
        : !h.isTargetMet;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff", fontWeight: "700" }}>
                  Live Target Tracker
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
                      Live Target Tracker
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2 mb-3">
            <button
              className={`btn px-4 py-2 rounded-pill fw-bold ${roomTab === "live" ? "btn-danger" : "btn-outline-secondary text-white"}`}
              style={{ fontSize: "13px", letterSpacing: "0.5px" }}
              onClick={() => setRoomTab("live")}
            >
              <i className="fas fa-video me-2"></i>Live Room
            </button>
            <button
              className={`btn px-4 py-2 rounded-pill fw-bold ${roomTab === "voice" ? "btn-info" : "btn-outline-secondary text-white"}`}
              style={{ fontSize: "13px", letterSpacing: "0.5px" }}
              onClick={() => setRoomTab("voice")}
            >
              <i className="fas fa-microphone me-2"></i>Voice Room
            </button>
          </div>

          <div className="card" style={{ background: "#1f1f2b", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
            <div className="card-header pb-0" style={{ background: "transparent", borderBottom: "none" }}>
              <div className="row my-3 align-items-center justify-content-between">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0" style={{ letterSpacing: "0.5px" }}>
                    HOST {roomTab === "live" ? "LIVE" : "VOICE"} PROGRESS
                  </h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0 flex-wrap">
                  <input
                    type="month"
                    className="form-control border border-secondary text-white"
                    style={{ maxWidth: "160px", background: "#1f1f2b", fontSize: "13px" }}
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                  />
                  <select
                    className="form-select border border-secondary text-white"
                    style={{ maxWidth: "180px", background: "#1f1f2b", fontSize: "13px" }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Achievements</option>
                    <option value="achieved">Target Achieved</option>
                    <option value="pending">In Progress</option>
                  </select>
                  <div className="input-group border border-secondary rounded-pill" style={{ maxWidth: "320px", background: "rgba(255,255,255,0.05)" }}>
                    <input
                      type="search"
                      placeholder="Search Host..."
                      className="form-control bg-none border-0 rounded-pill text-white searchBar"
                      style={{ fontSize: "13px" }}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="input-group-prepend border-0">
                      <div className="btn text-danger">
                        <i className="fas fa-search"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle text-white" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                <thead>
                  <tr style={{ color: "#a4b0be", fontSize: "11px", fontWeight: "700" }}>
                    <th style={{ textAlign: "left" }}>HOST</th>
                    <th>TARGET</th>
                    <th>LIVE DAYS PROGRESS</th>
                    <th>LIVE HOURS PROGRESS</th>
                    <th>COIN PROGRESS</th>
                    <th>OVERALL PROGRESS</th>
                    <th>EST. SALARY</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: "12px" }}>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-5">Loading...</td>
                    </tr>
                  ) : filteredHosts.length > 0 ? (
                    filteredHosts.map((h) => (
                      <tr key={h.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ textAlign: "left" }}>
                          <span style={{ fontWeight: "700", color: "#e4eeff", display: "block" }}>{h.name}</span>
                          <span style={{ color: "#a4b0be" }}>{h.profileId} · {h.levelName}</span>
                        </td>
                        <td>{Number(h.targetCoins || 0).toLocaleString()}</td>
                        <td>
                          <div>{h.completedDays}/{h.targetDays} ({h.daysPct}%)</div>
                          <div className="progress mt-1" style={{ height: "6px", background: "rgba(255,255,255,0.08)" }}>
                            <div className="progress-bar bg-info" style={{ width: `${h.daysPct}%` }} />
                          </div>
                        </td>
                        <td>
                          <div>{h.completedHours}/{h.targetHours} ({h.hoursPct}%)</div>
                          <div className="progress mt-1" style={{ height: "6px", background: "rgba(255,255,255,0.08)" }}>
                            <div className="progress-bar bg-warning" style={{ width: `${h.hoursPct}%` }} />
                          </div>
                        </td>
                        <td>
                          <div>{Number(h.completedCoins || 0).toLocaleString()}/{Number(h.targetCoins || 0).toLocaleString()} ({h.coinsPct}%)</div>
                          <div className="progress mt-1" style={{ height: "6px", background: "rgba(255,255,255,0.08)" }}>
                            <div className="progress-bar bg-success" style={{ width: `${h.coinsPct}%` }} />
                          </div>
                        </td>
                        <td style={{ fontWeight: "700" }}>{h.overallPct}%</td>
                        <td style={{ color: "#2ecc71", fontWeight: "700" }}>${h.estimatedSalary}</td>
                        <td>
                          <span className={`badge ${h.isTargetMet ? "bg-success" : "bg-warning text-dark"}`}>
                            {h.isTargetMet ? "Achieved" : "In Progress"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-5">No Host Progress Found</td>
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

export default LiveTargetTracker;
