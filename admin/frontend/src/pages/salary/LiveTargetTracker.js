import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";

const LiveTargetTracker = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [hosts] = useState([
    { id: 1, name: "Farhana Yasmin", profileId: "HST10123", levelName: "LV 1", targetDays: 10, completedDays: 10, targetHours: 20, completedHours: 21, targetCoins: 10000, completedCoins: 12500 },
    { id: 2, name: "Amit Kumar", profileId: "HST10543", levelName: "LV 2", targetDays: 12, completedDays: 11, targetHours: 24, completedHours: 23, targetCoins: 20000, completedCoins: 21000 },
    { id: 3, name: "Md. Naim", profileId: "HST10998", levelName: "LV 3", targetDays: 15, completedDays: 15, targetHours: 30, completedHours: 32, targetCoins: 50000, completedCoins: 54000 },
    { id: 4, name: "Sultana Rimi", profileId: "HST10777", levelName: "LV 1", targetDays: 10, completedDays: 8, targetHours: 20, completedHours: 14, targetCoins: 10000, completedCoins: 8500 },
    { id: 5, name: "Rajesh Roy", profileId: "HST10212", levelName: "LV 2", targetDays: 12, completedDays: 9, targetHours: 24, completedHours: 19, targetCoins: 20000, completedCoins: 19500 }
  ]);

  const trackedHosts = useMemo(() => {
    return hosts.map(h => {
      const daysPct = Math.min(100, Math.round((h.completedDays / h.targetDays) * 100));
      const hoursPct = Math.min(100, Math.round((h.completedHours / h.targetHours) * 100));
      const coinsPct = Math.min(100, Math.round((h.completedCoins / h.targetCoins) * 100));
      
      const overallPct = Math.round((daysPct + hoursPct + coinsPct) / 3);
      const isTargetMet = h.completedDays >= h.targetDays && h.completedHours >= h.targetHours && h.completedCoins >= h.targetCoins;

      return {
        ...h,
        daysPct,
        hoursPct,
        coinsPct,
        overallPct,
        isTargetMet
      };
    });
  }, [hosts]);

  const filteredHosts = trackedHosts.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || h.profileId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" ? true : statusFilter === "achieved" ? h.isTargetMet : !h.isTargetMet;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          {/* Header */}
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

          {/* Main Card */}
          <div className="card" style={{ background: "#1f1f2b", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
            <div className="card-header pb-0" style={{ background: "transparent", borderBottom: "none" }}>
              <div className="row my-3 align-items-center justify-content-between">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0" style={{ letterSpacing: "0.5px" }}>HOST LIVE PROGRESS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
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

            {/* Table */}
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
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: "12px" }}>
                  {filteredHosts.length > 0 ? (
                    filteredHosts.map((h) => (
                      <tr key={h.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ textAlign: "left" }}>
                          <span style={{ fontWeight: "700", color: "#e4eeff", display: "block" }}>{h.name}</span>
                          <span style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600" }}>{h.profileId}</span>
                        </td>
                        <td style={{ fontWeight: "700" }}>{h.levelName}</td>
                        
                        {/* Days Progress */}
                        <td style={{ minWidth: "150px" }}>
                          <div className="d-flex justify-content-between mb-1" style={{ fontSize: "10px" }}>
                            <span>{h.completedDays} / {h.targetDays} Days</span>
                            <span style={{ fontWeight: "600" }}>{h.daysPct}%</span>
                          </div>
                          <div className="progress" style={{ height: "6px", background: "rgba(255,255,255,0.1)" }}>
                            <div className="progress-bar bg-info" style={{ width: `${h.daysPct}%` }}></div>
                          </div>
                        </td>

                        {/* Hours Progress */}
                        <td style={{ minWidth: "150px" }}>
                          <div className="d-flex justify-content-between mb-1" style={{ fontSize: "10px" }}>
                            <span>{h.completedHours} / {h.targetHours} Hours</span>
                            <span style={{ fontWeight: "600" }}>{h.hoursPct}%</span>
                          </div>
                          <div className="progress" style={{ height: "6px", background: "rgba(255,255,255,0.1)" }}>
                            <div className="progress-bar bg-primary" style={{ width: `${h.hoursPct}%` }}></div>
                          </div>
                        </td>

                        {/* Coins Progress */}
                        <td style={{ minWidth: "150px" }}>
                          <div className="d-flex justify-content-between mb-1" style={{ fontSize: "10px" }}>
                            <span>{h.completedCoins.toLocaleString()} / {h.targetCoins.toLocaleString()}</span>
                            <span style={{ fontWeight: "600" }}>{h.coinsPct}%</span>
                          </div>
                          <div className="progress" style={{ height: "6px", background: "rgba(255,255,255,0.1)" }}>
                            <div className="progress-bar bg-success" style={{ width: `${h.coinsPct}%` }}></div>
                          </div>
                        </td>

                        {/* Overall Progress */}
                        <td>
                          <div className="d-inline-block rounded-circle p-2 text-center" style={{
                            width: "42px",
                            height: "42px",
                            lineHeight: "26px",
                            border: `3px solid ${h.overallPct === 100 ? "#2ecc71" : "#ffd2df"}`,
                            fontSize: "11px",
                            fontWeight: "700",
                            color: "#e4eeff"
                          }}>
                            {h.overallPct}%
                          </div>
                        </td>

                        <td>
                          {h.isTargetMet ? (
                            <span className="badge bg-success rounded-pill px-3 py-1" style={{ fontSize: "10px" }}>Achieved</span>
                          ) : (
                            <span className="badge bg-warning rounded-pill px-3 py-1" style={{ fontSize: "10px" }}>Pending</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5" style={{ background: "transparent" }}>
                        No Host Data Found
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

export default LiveTargetTracker;
