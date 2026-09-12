import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { baseURL } from "../util/Config";
import Male from "../assets/images/male.png";
import {
  getSalarySettlements,
  updateSalarySettlementStatus,
} from "../store/salary/action";
import { Toast } from "../util/Toast";

const currentPeriod = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const MasterAdmin = () => {
  const [search, setSearch] = useState("");
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roomTab, setRoomTab] = useState("live");
  const [period, setPeriod] = useState(currentPeriod());
  const [settlements, setSettlements] = useState([]);
  const [settlementLoading, setSettlementLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: sessionStorage.getItem("TOKEN"),
    key: sessionStorage.getItem("KEY") || "BS67Rfb0Tf",
  });

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseURL}staff/all`, { headers: getHeaders() });
      const data = await res.json();
      if (data.status) {
        const filtered = data.staff.filter(
          (s) => s.role && s.role.toLowerCase().includes("master admin")
        );
        setStaffList(filtered);
      }
    } catch (err) {
      console.error("fetchStaff error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSettlements = useCallback(async () => {
    setSettlementLoading(true);
    const rows = await getSalarySettlements({ roomType, period });
    setSettlements(rows || []);
    setSettlementLoading(false);
  }, [roomType, period]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    loadSettlements();
  }, [loadSettlements]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staffList;
    return staffList.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
    );
  }, [staffList, search]);

  const pendingSettlements = settlements.filter(
    (s) => s.status === "PENDING" || s.status === "APPROVED"
  );

  const handleApprove = async (item) => {
    const updated = await updateSalarySettlementStatus(item._id, {
      status: "APPROVED",
    });
    if (updated) loadSettlements();
  };

  const handlePay = async (item) => {
    let current = item;
    if (current.status === "PENDING") {
      current = await updateSalarySettlementStatus(item._id, {
        status: "APPROVED",
      });
      if (!current) return;
    }
    const paid = await updateSalarySettlementStatus(current._id || item._id, {
      status: "PAID",
    });
    if (paid) {
      Toast("success", "Salary marked as paid");
      loadSettlements();
    }
  };

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Master Admin Management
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
                      Master Admin
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Master Admin Asset & Privilege Upload Hub */}
          <div className="card mb-4" style={{ background: "linear-gradient(135deg, rgba(30,32,47,0.95), rgba(20,22,34,0.95))", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px" }}>
            <div className="card-header pb-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h4 className="text-light m-0 font-weight-bold">
                    <i className="fas fa-magic text-warning me-2"></i> Dynamic Assets & Privilege Management
                  </h4>
                  <p className="text-muted small mb-0 mt-1">
                    Upload & manage Frames, SVGA Entry Effects, Badges, and Levels. All updates sync dynamically across apps and simulators.
                  </p>
                </div>
              </div>
            </div>
            <div className="card-body py-3">
              <div className="row g-3">
                <div className="col-12 col-sm-6 col-md-3">
                  <div className="p-3 rounded text-center h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div>
                      <div className="mb-2" style={{ fontSize: "28px" }}>🖼️</div>
                      <h5 className="text-white mb-1">Avatar Frames</h5>
                      <p className="text-muted small mb-3">Upload animated SVGA or PNG frames for user profiles</p>
                    </div>
                    <Link to="/admin/avatarFrame" className="btn btn-sm btn-outline-info w-100">
                      <i className="fas fa-plus-circle me-1"></i> Upload & Manage
                    </Link>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-md-3">
                  <div className="p-3 rounded text-center h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div>
                      <div className="mb-2" style={{ fontSize: "28px" }}>🚀</div>
                      <h5 className="text-white mb-1">Entry Effects</h5>
                      <p className="text-muted small mb-3">Upload SVGA entrance cars & animations for live rooms</p>
                    </div>
                    <Link to="/admin/entryEffect" className="btn btn-sm btn-outline-warning w-100">
                      <i className="fas fa-plus-circle me-1"></i> Upload & Manage
                    </Link>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-md-3">
                  <div className="p-3 rounded text-center h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div>
                      <div className="mb-2" style={{ fontSize: "28px" }}>🎖️</div>
                      <h5 className="text-white mb-1">User Badges</h5>
                      <p className="text-muted small mb-3">Create & upload achievement and VIP user badges</p>
                    </div>
                    <Link to="/admin/badge" className="btn btn-sm btn-outline-success w-100">
                      <i className="fas fa-plus-circle me-1"></i> Upload & Manage
                    </Link>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-md-3">
                  <div className="p-3 rounded text-center h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div>
                      <div className="mb-2" style={{ fontSize: "28px" }}>🏆</div>
                      <h5 className="text-white mb-1">Level System</h5>
                      <p className="text-muted small mb-3">Upload level icons and configure coin thresholds</p>
                    </div>
                    <Link to="/admin/level" className="btn btn-sm btn-outline-primary w-100">
                      <i className="fas fa-plus-circle me-1"></i> Upload & Manage
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card mb-4" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-6">
                  <h4 className="text-light m-0">SALARY PAYOUT APPROVALS</h4>
                  <div className="btn-group mt-2">
                    <button
                      className={`btn btn-sm ${roomTab === "live" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setRoomTab("live")}
                    >
                      Live
                    </button>
                    <button
                      className={`btn btn-sm ${roomTab === "voice" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setRoomTab("voice")}
                    >
                      Voice
                    </button>
                  </div>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <input
                    type="month"
                    className="form-control"
                    style={{ maxWidth: 180 }}
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="card-body card-overflow pt-0">
              {settlementLoading ? (
                <div className="text-center text-muted py-4">Loading settlements...</div>
              ) : (
                <table className="table table-striped mt-2 text-center align-middle">
                  <thead>
                    <tr>
                      <th>HOST</th>
                      <th>PERIOD</th>
                      <th>GIFT INCOME</th>
                      <th>SALARY</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingSettlements.length ? (
                      pendingSettlements.map((item) => (
                        <tr key={item._id}>
                          <td>{item.user?.name || item.userId || "—"}</td>
                          <td>{item.period}</td>
                          <td>{Number(item.snapshot?.giftIncome || item.giftIncome || 0).toLocaleString()}</td>
                          <td className="text-success">
                            ${Number(item.snapshot?.finalSalary || item.hostSalary || 0).toFixed(2)}
                          </td>
                          <td>
                            <span className="badge bg-warning text-dark">{item.status}</span>
                          </td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              {item.status === "PENDING" && (
                                <button
                                  className="btn btn-sm btn-info"
                                  onClick={() => handleApprove(item)}
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => handlePay(item)}
                              >
                                Pay Now
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">
                          No pending salary payouts for this period
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3">
                <div className="col-12 col-md-6">
                  <h4 className="text-light">MASTER ADMIN STAFF</h4>
                </div>
                <div className="col-12 col-md-6">
                  <div className="input-group border rounded-pill float-end" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Master Admin..."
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
              {loading ? (
                <div className="text-center text-muted py-5">Loading...</div>
              ) : (
                <table className="table table-striped mt-2 text-center">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStaff.length ? (
                      filteredStaff.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <img
                              src={item.image || Male}
                              alt=""
                              height="50px"
                              width="50px"
                              style={{ borderRadius: "10px", objectFit: "cover" }}
                            />
                          </td>
                          <td>{item.name}</td>
                          <td>{item.email}</td>
                          <td>{item.role}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center text-muted py-5">
                          No Master Admin Found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MasterAdmin;
