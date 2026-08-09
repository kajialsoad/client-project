import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import {
  MASTER_ADMIN_POLL_MS,
  ROLE_REQUEST_LABEL,
  formatDateTime,
  formatStatusLabel,
  statusBadgeClass,
} from "../util/masterAdminFormat";

/**
 * Master Admin — role applications + KYC from Phone Simulator / app.
 * After a user submits KYC, it appears here so Master Admin can review
 * documents and mark APPROVED (legal) or REJECTED (illegal / invalid).
 * APIs: roleApplication/adminList, adminDecide; kyc/, kyc/:id, kyc/:id/status
 */
const RequestApproval = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [kycDetail, setKycDetail] = useState(null);
  const [kycDetailLoading, setKycDetailLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [roleRes, kycRes] = await Promise.all([
        axios.get("roleApplication/adminList"),
        axios.get("kyc/", { params: { limit: 100, page: 1 } }),
      ]);
      const roleBody = roleRes?.data ?? roleRes;
      const kycBody = kycRes?.data ?? kycRes;

      const roleRows = (roleBody.status ? roleBody.data || [] : []).map((item) => {
        const statusNum = Number(item.status);
        const statusLabel =
          statusNum === 1 ? "Pending" : statusNum === 2 ? "Approved" : "Rejected";
        let reference = "—";
        if (item.origin === "direct_assign") {
          reference = `Added by ${item.assignedBy?.profileId || "upline"} (awaiting user)`;
        } else if (item.referralCode) {
          reference = `Code: ${item.referralCode}`;
        } else if (item.reviewer?.profileId) {
          reference = `Reviewer: ${item.reviewer.profileId}`;
        } else {
          reference = "Applied to admin";
        }
        return {
          id: item._id,
          source: "role",
          profileId: String(item.user?.uniqueId || "—"),
          name: item.user?.name || "Unknown",
          requestType: ROLE_REQUEST_LABEL[item.targetRole] || item.targetRole || "Role Request",
          reference,
          date: formatDateTime(item.createdAt),
          status: statusLabel,
          rawStatus: statusNum,
          pending: statusNum === 1,
        };
      });

      const kycRows = (kycBody.status ? kycBody.data || [] : []).map((item) => {
        const st = String(item.status || "PENDING").toUpperCase();
        const displayName =
          item.fullName || item.user?.name || "Unknown";
        return {
          id: item._id,
          source: "kyc",
          profileId: String(item.user?.uniqueId || "—"),
          name: displayName,
          requestType: ROLE_REQUEST_LABEL.kyc,
          reference: `${item.idType || "ID"} · ${item.idNumber || "—"} · ${item.phone || "—"}`,
          date: formatDateTime(item.createdAt),
          status: formatStatusLabel(st),
          rawStatus: st,
          pending: st === "PENDING",
          fullName: item.fullName || "",
          idType: item.idType || "",
          idNumber: item.idNumber || "",
          phone: item.phone || "",
        };
      });

      const merged = [...roleRows, ...kycRows].sort((a, b) => {
        if (a.pending !== b.pending) return a.pending ? -1 : 1;
        return String(b.date).localeCompare(String(a.date));
      });
      setRows(merged);
    } catch (err) {
      Toast("error", err.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, MASTER_ADMIN_POLL_MS);
    return () => clearInterval(timer);
  }, [fetchData]);

  const openKycDetail = async (id) => {
    setKycDetailLoading(true);
    try {
      const res = await axios.get(`kyc/${id}`);
      const body = res?.data ?? res;
      if (body.status && body.data) {
        setKycDetail(body.data);
      } else {
        Toast("error", body.message || "Failed to load KYC details");
      }
    } catch (err) {
      Toast("error", err.message || "Failed to load KYC details");
    } finally {
      setKycDetailLoading(false);
    }
  };

  const handleAction = async (item, approve) => {
    setBusyId(item.id);
    try {
      if (item.source === "role") {
        const type = approve ? "accept" : "decline";
        if (approve) {
          const ok = window.confirm(`Approve ${item.requestType} for ${item.name}?`);
          if (!ok) return;
        }
        const reason = approve ? "" : window.prompt("Rejection note (optional):") || "";
        const res = await axios.patch("roleApplication/adminDecide", null, {
          params: { requestId: item.id, type, reason },
        });
        const body = res?.data ?? res;
        if (!body.status) {
          Toast("error", body.message || "Action failed");
          return;
        }
        Toast("success", body.message || `Request ${approve ? "approved" : "rejected"}`);
      } else {
        const status = approve ? "APPROVED" : "REJECTED";
        if (approve) {
          const ok = window.confirm(
            `Approve KYC for ${item.name}? Confirm documents look legal / valid.`
          );
          if (!ok) return;
        }
        const note = approve
          ? ""
          : window.prompt("Rejection reason (why illegal / invalid):") || "";
        if (!approve && !String(note).trim()) {
          Toast("error", "Please enter a rejection reason");
          return;
        }
        const res = await axios.patch(`kyc/${item.id}/status`, { status, note });
        const body = res?.data ?? res;
        if (!body.status) {
          Toast("error", body.message || "KYC action failed");
          return;
        }
        Toast("success", `KYC ${approve ? "approved" : "rejected"}`);
        setKycDetail(null);
      }
      fetchData();
    } catch (err) {
      Toast("error", err.message || "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const filteredData = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return rows;
    return rows.filter(
      (item) =>
        item.name.toLowerCase().includes(s) ||
        item.profileId.toLowerCase().includes(s) ||
        item.requestType.toLowerCase().includes(s) ||
        String(item.reference).toLowerCase().includes(s)
    );
  }, [rows, search]);

  const imgBox = (url, label) => (
    <div className="col-md-4 mb-3">
      <label className="form-label small fw-bold text-light">{label}</label>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="d-block">
          <img
            src={url}
            alt={label}
            className="img-fluid rounded border"
            style={{ maxHeight: "160px", width: "100%", objectFit: "cover", background: "#111" }}
          />
          <span className="small text-info d-inline-block mt-1">Open / Download</span>
        </a>
      ) : (
        <div className="text-muted small border rounded p-3">Not provided</div>
      )}
    </div>
  );

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Request Approval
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
                      Request Approval
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-6">
                  <h4 className="text-light m-0">
                    ROLE & KYC REQUESTS {loading ? "(loading…)" : `(${filteredData.length})`}
                  </h4>
                  <p className="text-muted small mb-0 mt-1">
                    KYC submissions from Phone Simulator appear here. Open details to check ID
                    photos, then Approve (legal) or Reject (illegal / invalid).
                  </p>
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
                    <th>REQUEST TYPE</th>
                    <th>REFERENCE INFO</th>
                    <th>REQUESTED DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={`${item.source}-${item.id}`}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td style={{ fontWeight: "600" }}>{item.requestType}</td>
                        <td>{item.reference}</td>
                        <td>{item.date}</td>
                        <td>
                          <span className={`badge ${statusBadgeClass(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex justify-content-center gap-1 flex-wrap">
                            {item.source === "kyc" && (
                              <button
                                className="btn btn-sm btn-info"
                                title="View KYC documents"
                                disabled={kycDetailLoading}
                                onClick={() => openKycDetail(item.id)}
                              >
                                <i className="fas fa-eye"></i>
                              </button>
                            )}
                            {item.pending ? (
                              <>
                                <button
                                  className="btn btn-sm btn-success d-flex align-items-center justify-content-center"
                                  style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                  disabled={busyId === item.id}
                                  title="Approve"
                                  onClick={() => handleAction(item, true)}
                                >
                                  <i className="fas fa-check"></i>
                                </button>
                                <button
                                  className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                                  style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                  disabled={busyId === item.id}
                                  title="Reject"
                                  onClick={() => handleAction(item, false)}
                                >
                                  <i className="fas fa-times"></i>
                                </button>
                              </>
                            ) : item.source !== "kyc" ? (
                              <span className="text-muted">—</span>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No Requests Found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {kycDetail && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
          onClick={() => setKycDetail(null)}
        >
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content" style={{ background: "#1a1f2e", color: "#eef2ff" }}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title">
                  KYC Details — {kycDetail.fullName || kycDetail.user?.name || "User"}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setKycDetail(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">App User ID</small>
                    <div>{kycDetail.user?.uniqueId || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">Status</small>
                    <div>
                      <span
                        className={`badge ${statusBadgeClass(
                          formatStatusLabel(String(kycDetail.status || "").toUpperCase())
                        )}`}
                      >
                        {kycDetail.status}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">Full Name</small>
                    <div>{kycDetail.fullName || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">Date of Birth</small>
                    <div>{kycDetail.dob || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">Nationality</small>
                    <div>{kycDetail.nationality || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">ID Type</small>
                    <div>{kycDetail.idType || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">ID Number</small>
                    <div>{kycDetail.idNumber || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-2">
                    <small className="text-muted">Phone</small>
                    <div>{kycDetail.phone || "—"}</div>
                  </div>
                  <div className="col-12 mb-3">
                    <small className="text-muted">Address</small>
                    <div>{kycDetail.address || "—"}</div>
                  </div>
                </div>
                <div className="row">
                  {imgBox(kycDetail.idFrontImage, "ID Front")}
                  {imgBox(kycDetail.idBackImage, "ID Back")}
                  {imgBox(kycDetail.selfieImage, "Selfie with ID")}
                </div>
                {kycDetail.note ? (
                  <div className="mt-2">
                    <small className="text-muted">Review note</small>
                    <div>{kycDetail.note}</div>
                  </div>
                ) : null}
              </div>
              <div className="modal-footer border-secondary">
                {String(kycDetail.status || "").toUpperCase() === "PENDING" && (
                  <>
                    <button
                      className="btn btn-success"
                      disabled={busyId === kycDetail._id}
                      onClick={() =>
                        handleAction(
                          {
                            id: kycDetail._id,
                            source: "kyc",
                            name: kycDetail.fullName || kycDetail.user?.name || "User",
                          },
                          true
                        )
                      }
                    >
                      Approve (Legal)
                    </button>
                    <button
                      className="btn btn-danger"
                      disabled={busyId === kycDetail._id}
                      onClick={() =>
                        handleAction(
                          {
                            id: kycDetail._id,
                            source: "kyc",
                            name: kycDetail.fullName || kycDetail.user?.name || "User",
                          },
                          false
                        )
                      }
                    >
                      Reject (Illegal / Invalid)
                    </button>
                  </>
                )}
                <button className="btn btn-secondary" onClick={() => setKycDetail(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RequestApproval;
