import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import {
  createSalarySettlement,
  getSalaryProgress,
  getSalarySettlements,
  updateSalarySettlementStatus,
} from "../../store/salary/action";

const currentPeriod = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const HostSalaries = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomTab, setRoomTab] = useState("live");
  const [period, setPeriod] = useState(currentPeriod());
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const loadData = useCallback(async () => {
    setLoading(true);
    const [progress, settlements] = await Promise.all([
      getSalaryProgress({
        roomType,
        period,
        search: search.trim() || "ALL",
        page: 1,
        limit: 100,
      }),
      getSalarySettlements({ roomType, period }),
    ]);

    const settlementMap = new Map(
      (settlements || []).map((item) => [String(item.user?._id || item.user), item])
    );

    const rows = (progress.rows || []).map((row) => {
      const settlement = settlementMap.get(String(row.userId));
      const rule = row.rule || {};
      const hostUsd = Number(row.estimatedSalary || 0);
      const isTargetMet = Boolean(row.eligible);
      return {
        id: row.userId,
        name: row.user?.name || "-",
        profileId: String(row.user?.uniqueId || ""),
        levelName: rule.levelName || "-",
        actualCoins: Number(row.giftIncome || 0),
        targetCoins: Number(row.giftTarget || 0),
        isTargetMet,
        hostUsd,
        agencyComm: isTargetMet
          ? (Number(rule.baseSalary || 0) * Number(rule.agencyShare || 0)) / 100
          : 0,
        bdComm: isTargetMet
          ? (Number(rule.baseSalary || 0) * Number(rule.bdShare || 0)) / 100
          : 0,
        subAdminComm: isTargetMet
          ? (Number(rule.baseSalary || 0) * Number(rule.subAdminShare || 0)) / 100
          : 0,
        superAdminComm: isTargetMet
          ? (Number(rule.baseSalary || 0) * Number(rule.countryManagerShare || 0)) / 100
          : 0,
        settlement,
        paid: settlement?.status === "PAID",
        settlementStatus: settlement?.status || "NOT_CREATED",
      };
    });

    setHosts(rows);
    setLoading(false);
  }, [roomType, period, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadData]);

  const filteredHosts = hosts.filter((h) => {
    const matchesSearch =
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.profileId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "paid"
        ? h.paid
        : !h.paid;
    return matchesSearch && matchesStatus;
  });

  const totals = useMemo(() => {
    return filteredHosts.reduce(
      (acc, curr) => {
        acc.hostUsd += curr.hostUsd;
        acc.agencyComm += curr.agencyComm;
        acc.bdComm += curr.bdComm;
        acc.subAdminComm += curr.subAdminComm;
        acc.superAdminComm += curr.superAdminComm;
        return acc;
      },
      {
        hostUsd: 0,
        agencyComm: 0,
        bdComm: 0,
        subAdminComm: 0,
        superAdminComm: 0,
      }
    );
  }, [filteredHosts]);

  const handlePay = async (host) => {
    if (!host.isTargetMet) {
      Toast("error", "Host has not completed gift and working-time requirements");
      return;
    }

    let settlement = host.settlement;
    if (!settlement) {
      settlement = await createSalarySettlement(host.id, { roomType, period });
      if (!settlement) return;
    }

    if (settlement.status === "PENDING") {
      settlement = await updateSalarySettlementStatus(settlement._id, {
        status: "APPROVED",
      });
      if (!settlement) return;
    }

    if (settlement.status === "APPROVED") {
      settlement = await updateSalarySettlementStatus(settlement._id, {
        status: "PAID",
        paymentReference: `ADMIN-${Date.now()}`,
      });
      if (!settlement) return;
    }

    await loadData();
  };

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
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
                    HOST {roomTab === "live" ? "LIVE" : "VOICE"} SALARIES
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
                    style={{ maxWidth: "160px", background: "#1f1f2b", fontSize: "13px" }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="paid">Paid</option>
                    <option value="unpaid">Unpaid</option>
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
                    <th>LEVEL</th>
                    <th>COINS</th>
                    <th>TARGET</th>
                    <th>HOST USD</th>
                    <th>AGENCY</th>
                    <th>BD</th>
                    <th>SUB ADMIN</th>
                    <th>CM</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: "12px" }}>
                  {loading ? (
                    <tr>
                      <td colSpan="11" className="text-center text-muted py-5">Loading...</td>
                    </tr>
                  ) : filteredHosts.length > 0 ? (
                    filteredHosts.map((h) => (
                      <tr key={h.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ textAlign: "left" }}>
                          <span style={{ fontWeight: "700", color: "#e4eeff", display: "block" }}>{h.name}</span>
                          <span style={{ color: "#a4b0be" }}>{h.profileId}</span>
                        </td>
                        <td>{h.levelName}</td>
                        <td>{Number(h.actualCoins || 0).toLocaleString()}</td>
                        <td>{Number(h.targetCoins || 0).toLocaleString()}</td>
                        <td style={{ color: "#2ecc71", fontWeight: "700" }}>${h.hostUsd.toFixed(2)}</td>
                        <td>${h.agencyComm.toFixed(2)}</td>
                        <td>${h.bdComm.toFixed(2)}</td>
                        <td>${h.subAdminComm.toFixed(2)}</td>
                        <td>${h.superAdminComm.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${h.paid ? "bg-success" : h.isTargetMet ? "bg-warning text-dark" : "bg-secondary"}`}>
                            {h.settlementStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-success rounded-pill px-3"
                            disabled={h.paid || !h.isTargetMet}
                            onClick={() => handlePay(h)}
                          >
                            {h.paid ? "Paid" : "Pay Now"}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" className="text-center text-muted py-5">No Host Salaries Found</td>
                    </tr>
                  )}
                </tbody>
                {!loading && filteredHosts.length > 0 && (
                  <tfoot>
                    <tr style={{ fontWeight: "700", color: "#e4eeff" }}>
                      <td colSpan="4" style={{ textAlign: "right" }}>Totals</td>
                      <td>${totals.hostUsd.toFixed(2)}</td>
                      <td>${totals.agencyComm.toFixed(2)}</td>
                      <td>${totals.bdComm.toFixed(2)}</td>
                      <td>${totals.subAdminComm.toFixed(2)}</td>
                      <td>${totals.superAdminComm.toFixed(2)}</td>
                      <td colSpan="2"></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HostSalaries;
