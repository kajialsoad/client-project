import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";

const HostSalaries = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [rules] = useState([
    { levelName: "LV 1", target: 10000, host: 10, agencyShare: 30, bdShare: 30, subAdminShare: 20, superAdminShare: 10, extraMultiLive: 0.3 },
    { levelName: "LV 2", target: 20000, host: 25, agencyShare: 30, bdShare: 30, subAdminShare: 20, superAdminShare: 10, extraMultiLive: 0.5 },
    { levelName: "LV 3", target: 50000, host: 70, agencyShare: 35, bdShare: 30, subAdminShare: 25, superAdminShare: 10, extraMultiLive: 1.0 }
  ]);

  const [hosts, setHosts] = useState([
    { id: 1, name: "Farhana Yasmin", profileId: "HST10123", levelName: "LV 1", actualCoins: 12500, paid: false },
    { id: 2, name: "Amit Kumar", profileId: "HST10543", levelName: "LV 2", actualCoins: 21000, paid: false },
    { id: 3, name: "Md. Naim", profileId: "HST10998", levelName: "LV 3", actualCoins: 54000, paid: true },
    { id: 4, name: "Sultana Rimi", profileId: "HST10777", levelName: "LV 1", actualCoins: 8500, paid: false },
    { id: 5, name: "Rajesh Roy", profileId: "HST10212", levelName: "LV 2", actualCoins: 19500, paid: false }
  ]);

  const calculatedSalaries = useMemo(() => {
    return hosts.map(h => {
      const rule = rules.find(r => r.levelName === h.levelName);
      const isTargetMet = rule ? h.actualCoins >= rule.target : false;
      
      const hostUsd = isTargetMet ? rule.host : 0;
      const agencyComm = isTargetMet ? (rule.host * rule.agencyShare) / 100 : 0;
      const bdComm = isTargetMet ? (rule.host * rule.bdShare) / 100 : 0;
      const subAdminComm = isTargetMet ? (rule.host * rule.subAdminShare) / 100 : 0;
      const superAdminComm = isTargetMet ? (rule.host * rule.superAdminShare) / 100 : 0;

      return {
        ...h,
        targetCoins: rule ? rule.target : 0,
        isTargetMet,
        hostUsd,
        agencyComm,
        bdComm,
        subAdminComm,
        superAdminComm
      };
    });
  }, [hosts, rules]);

  const filteredHosts = calculatedSalaries.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || h.profileId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" ? true : statusFilter === "paid" ? h.paid : !h.paid;
    return matchesSearch && matchesStatus;
  });

  const totals = useMemo(() => {
    return filteredHosts.reduce((acc, curr) => {
      acc.hostUsd += curr.hostUsd;
      acc.agencyComm += curr.agencyComm;
      acc.bdComm += curr.bdComm;
      acc.subAdminComm += curr.subAdminComm;
      acc.superAdminComm += curr.superAdminComm;
      return acc;
    }, { hostUsd: 0, agencyComm: 0, bdComm: 0, subAdminComm: 0, superAdminComm: 0 });
  }, [filteredHosts]);

  const handlePay = (id) => {
    setHosts(prev => prev.map(h => h.id === id ? { ...h, paid: true } : h));
    Toast("success", "Salary paid successfully!");
  };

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
                  Host Salaries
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
                      Host Salaries
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* KPI Widget Cards */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-md-3">
              <div className="card p-3 text-white d-flex flex-row align-items-center justify-content-between" style={{ background: "#1f1f2b", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div>
                  <h6 className="text-muted" style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase" }}>Total Host Usd</h6>
                  <h4 style={{ fontWeight: "700", margin: 0, color: "#2ecc71" }}>${totals.hostUsd.toFixed(2)}</h4>
                </div>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(46, 204, 113, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#2ecc71" }}>
                  <i className="fas fa-dollar-sign"></i>
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-3">
              <div className="card p-3 text-white d-flex flex-row align-items-center justify-content-between" style={{ background: "#1f1f2b", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div>
                  <h6 className="text-muted" style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase" }}>Total Agency Comm</h6>
                  <h4 style={{ fontWeight: "700", margin: 0, color: "#ffd2df" }}>${totals.agencyComm.toFixed(2)}</h4>
                </div>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(255, 210, 223, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffd2df" }}>
                  <i className="fas fa-building"></i>
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-3">
              <div className="card p-3 text-white d-flex flex-row align-items-center justify-content-between" style={{ background: "#1f1f2b", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div>
                  <h6 className="text-muted" style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase" }}>Total BD Comm</h6>
                  <h4 style={{ fontWeight: "700", margin: 0, color: "#9b5de5" }}>${totals.bdComm.toFixed(2)}</h4>
                </div>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(155, 93, 229, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#9b5de5" }}>
                  <i className="fas fa-user-tie"></i>
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-6 col-md-3">
              <div className="card p-3 text-white d-flex flex-row align-items-center justify-content-between" style={{ background: "#1f1f2b", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div>
                  <h6 className="text-muted" style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase" }}>Total Manager Comm</h6>
                  <h4 style={{ fontWeight: "700", margin: 0, color: "#00d2d3" }}>${totals.superAdminComm.toFixed(2)}</h4>
                </div>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(0, 210, 211, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00d2d3" }}>
                  <i className="fas fa-globe"></i>
                </div>
              </div>
            </div>
          </div>

          {/* Main Card */}
          <div className="card" style={{ background: "#1f1f2b", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
            <div className="card-header pb-0" style={{ background: "transparent", borderBottom: "none" }}>
              <div className="row my-3 align-items-center justify-content-between">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0" style={{ letterSpacing: "0.5px" }}>HOST SALARY SHEET</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <select
                    className="form-select border border-secondary text-white"
                    style={{ maxWidth: "150px", background: "#1f1f2b", fontSize: "13px" }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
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
                    <th>HOST</th>
                    <th>TARGET LEVEL</th>
                    <th>COMPLETED COINS</th>
                    <th>TARGET MET</th>
                    <th>HOST USD</th>
                    <th>AGENCY COMM</th>
                    <th>BD COMM</th>
                    <th>SUB ADMIN COMM</th>
                    <th>COUNTRY MANAGER COMM</th>
                    <th>PAY STATUS</th>
                    <th>ACTION</th>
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
                        <td>{h.levelName}</td>
                        <td style={{ fontWeight: "600" }}>
                          {h.actualCoins.toLocaleString()} / {h.targetCoins.toLocaleString()}
                        </td>
                        <td>
                          {h.isTargetMet ? (
                            <span className="badge bg-success" style={{ fontSize: "10px" }}>Yes</span>
                          ) : (
                            <span className="badge bg-danger" style={{ fontSize: "10px" }}>No</span>
                          )}
                        </td>
                        <td style={{ color: h.isTargetMet ? "#2ecc71" : "#747d8c", fontWeight: "700" }}>${h.hostUsd.toFixed(2)}</td>
                        <td>${h.agencyComm.toFixed(2)}</td>
                        <td>${h.bdComm.toFixed(2)}</td>
                        <td>${h.subAdminComm.toFixed(2)}</td>
                        <td>${h.superAdminComm.toFixed(2)}</td>
                        <td>
                          {h.paid ? (
                            <span className="badge bg-success rounded-pill px-3 py-1" style={{ fontSize: "10px" }}>Paid</span>
                          ) : (
                            <span className="badge bg-warning rounded-pill px-3 py-1" style={{ fontSize: "10px" }}>Unpaid</span>
                          )}
                        </td>
                        <td>
                          {!h.paid && h.isTargetMet ? (
                            <button
                              className="btn btn-sm text-white rounded-pill px-3"
                              style={{ background: "linear-gradient(135deg, #e84393 0%, #9b5de5 100%)", border: "none", fontSize: "11px", fontWeight: "600" }}
                              onClick={() => handlePay(h.id)}
                            >
                              Pay Now
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm btn-secondary rounded-pill px-3"
                              style={{ fontSize: "11px", fontWeight: "600" }}
                              disabled
                            >
                              {h.paid ? "Paid" : "N/A"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" className="text-center text-muted py-5" style={{ background: "transparent" }}>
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

export default HostSalaries;
