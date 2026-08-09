import React, { useEffect, useState } from "react";
import { Toast } from "../../util/Toast";
import axios from "axios";
import dayjs from "dayjs";

const KycReview = () => {
  const [kycs, setKycs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedKyc, setSelectedKyc] = useState(null);

  useEffect(() => {
    fetchKycs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterStatus]);

  const fetchKycs = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (filterStatus) params.status = filterStatus;
      const res = await axios.get("kyc/", { params });
      const body = res?.data ?? res;
      if (body.status) {
        setKycs(body.data || []);
        setTotal(body.total || 0);
      } else {
        Toast("error", body.message || "Failed to load KYC submissions");
      }
    } catch (error) {
      Toast("error", error.message || "Error loading KYC submissions");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Approve this KYC submission?")) return;
    try {
      const res = await axios.patch(`kyc/${id}/status`, { status: "APPROVED" });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", "KYC approved");
        fetchKycs();
      } else {
        Toast("error", body.message || "Approval failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error approving KYC");
    }
  };

  const handleReject = async (id) => {
    const note = prompt("Rejection reason (required):");
    if (!note || !note.trim()) {
      Toast("error", "Please provide a rejection reason");
      return;
    }
    try {
      const res = await axios.patch(`kyc/${id}/status`, { status: "REJECTED", note });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", "KYC rejected");
        fetchKycs();
      } else {
        Toast("error", body.message || "Rejection failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error rejecting KYC");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.patch(`kyc/${id}/status`, { status: newStatus });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", `Status changed to ${newStatus}`);
        fetchKycs();
      } else {
        Toast("error", body.message || "Status change failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error changing status");
    }
  };

  const viewDetails = async (id) => {
    try {
      const res = await axios.get(`kyc/${id}`);
      const body = res?.data ?? res;
      if (body.status && body.data) {
        setSelectedKyc(body.data);
      } else {
        Toast("error", "Failed to load KYC details");
      }
    } catch (error) {
      Toast("error", error.message || "Error loading KYC details");
    }
  };

  return (
    <div className="mainTable">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <h4 className="mb-2">KYC Verification Review ({total})</h4>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select className="form-select form-select-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} style={{ width: "auto" }}>
            <option value="">All Status</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => { setPage(1); fetchKycs(); }}>Refresh</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-5">Loading...</div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Full Name</th>
                  <th>ID Type</th>
                  <th>ID Number</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kycs.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center text-muted py-4">No KYC submissions found</td>
                  </tr>
                ) : (
                  kycs.map((kyc) => (
                    <tr key={kyc._id}>
                      <td style={{ fontSize: "11px" }}>{kyc._id.substring(0, 8)}...</td>
                      <td>
                        {kyc.user?.image ? (
                          <img src={kyc.user.image} alt="" className="rounded-circle" style={{ width: "28px", height: "28px", objectFit: "cover", marginRight: "6px" }} />
                        ) : null}
                        <span style={{ fontSize: "12px", fontWeight: "600" }}>{kyc.user?.name || "N/A"}</span>
                        <div style={{ fontSize: "10px", color: "#888" }}>{kyc.user?.uniqueId || ""}</div>
                      </td>
                      <td style={{ fontSize: "12px" }}>{kyc.fullName || "—"}</td>
                      <td style={{ fontSize: "11px", color: "#666" }}>{kyc.idType || "—"}</td>
                      <td style={{ fontSize: "11px", color: "#666" }}>{kyc.idNumber || "—"}</td>
                      <td style={{ fontSize: "11px", color: "#666" }}>{kyc.phone || "—"}</td>
                      <td>
                        <span className={`badge ${kyc.status === "PENDING" ? "bg-warning text-dark" : kyc.status === "APPROVED" ? "bg-success" : "bg-danger"}`} style={{ fontSize: "10px" }}>
                          {kyc.status}
                        </span>
                        {kyc.note ? <div style={{ fontSize: "9px", color: "#777", marginTop: "2px" }}>{kyc.note}</div> : null}
                      </td>
                      <td style={{ fontSize: "11px", color: "#555" }}>{dayjs(kyc.createdAt).format("MMM DD, h:mm A")}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-info" onClick={() => viewDetails(kyc._id)} title="View Details">
                            <i className="fa fa-eye"></i>
                          </button>
                          {kyc.status === "PENDING" ? (
                            <>
                              <button className="btn btn-sm btn-success" onClick={() => handleApprove(kyc._id)} title="Approve">
                                <i className="fa fa-check"></i>
                              </button>
                              <button className="btn btn-sm btn-danger" onClick={() => handleReject(kyc._id)} title="Reject">
                                <i className="fa fa-times"></i>
                              </button>
                            </>
                          ) : (
                            <select className="form-select form-select-sm" value={kyc.status} onChange={(e) => handleStatusChange(kyc._id, e.target.value)} style={{ fontSize: "11px", width: "105px" }}>
                              <option value="PENDING">PENDING</option>
                              <option value="APPROVED">APPROVED</option>
                              <option value="REJECTED">REJECTED</option>
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {total > limit && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div style={{ fontSize: "13px", color: "#666" }}>
                Showing {(page - 1) * limit + 1} - {Math.min(page * limit, total)} of {total}
              </div>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-secondary" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
                  Prev
                </button>
                <button className="btn btn-outline-secondary disabled">{page}</button>
                <button className="btn btn-outline-secondary" onClick={() => setPage(page + 1)} disabled={page * limit >= total}>
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* KYC Details Modal */}
      {selectedKyc && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={() => setSelectedKyc(null)}>
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  KYC Details - {selectedKyc.fullName || selectedKyc.user?.name || "User"}
                </h5>
                <button type="button" className="btn-close" onClick={() => setSelectedKyc(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Full Name</label>
                    <div className="form-control-plaintext">{selectedKyc.fullName || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Date of Birth</label>
                    <div className="form-control-plaintext">{selectedKyc.dob || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Nationality</label>
                    <div className="form-control-plaintext">{selectedKyc.nationality || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">ID Type</label>
                    <div className="form-control-plaintext">{selectedKyc.idType || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">ID Number</label>
                    <div className="form-control-plaintext">{selectedKyc.idNumber || "—"}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Phone</label>
                    <div className="form-control-plaintext">{selectedKyc.phone || "—"}</div>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label small fw-bold">Address</label>
                    <div className="form-control-plaintext">{selectedKyc.address || "—"}</div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label small fw-bold">ID Front Image</label>
                    {selectedKyc.idFrontImage ? (
                      <a href={selectedKyc.idFrontImage} target="_blank" rel="noopener noreferrer">
                        <img src={selectedKyc.idFrontImage} alt="ID Front" className="img-fluid rounded border" style={{ maxHeight: "150px" }} />
                      </a>
                    ) : (
                      <div className="text-muted small">Not provided</div>
                    )}
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label small fw-bold">ID Back Image</label>
                    {selectedKyc.idBackImage ? (
                      <a href={selectedKyc.idBackImage} target="_blank" rel="noopener noreferrer">
                        <img src={selectedKyc.idBackImage} alt="ID Back" className="img-fluid rounded border" style={{ maxHeight: "150px" }} />
                      </a>
                    ) : (
                      <div className="text-muted small">Not provided</div>
                    )}
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label small fw-bold">Selfie Image</label>
                    {selectedKyc.selfieImage ? (
                      <a href={selectedKyc.selfieImage} target="_blank" rel="noopener noreferrer">
                        <img src={selectedKyc.selfieImage} alt="Selfie" className="img-fluid rounded border" style={{ maxHeight: "150px" }} />
                      </a>
                    ) : (
                      <div className="text-muted small">Not provided</div>
                    )}
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Status</label>
                    <div><span className={`badge ${selectedKyc.status === "PENDING" ? "bg-warning text-dark" : selectedKyc.status === "APPROVED" ? "bg-success" : "bg-danger"}`}>{selectedKyc.status}</span></div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label small fw-bold">Submitted On</label>
                    <div className="form-control-plaintext">{dayjs(selectedKyc.createdAt).format("MMM DD, YYYY h:mm A")}</div>
                  </div>
                  {selectedKyc.reviewedAt && (
                    <div className="col-md-6 mb-3">
                      <label className="form-label small fw-bold">Reviewed On</label>
                      <div className="form-control-plaintext">{dayjs(selectedKyc.reviewedAt).format("MMM DD, YYYY h:mm A")}</div>
                    </div>
                  )}
                  {selectedKyc.note && (
                    <div className="col-12 mb-3">
                      <label className="form-label small fw-bold">Review Note</label>
                      <div className="form-control-plaintext">{selectedKyc.note}</div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                {selectedKyc.status === "PENDING" && (
                  <>
                    <button className="btn btn-success" onClick={() => { handleApprove(selectedKyc._id); setSelectedKyc(null); }}>
                      <i className="fa fa-check me-1"></i> Approve
                    </button>
                    <button className="btn btn-danger" onClick={() => { handleReject(selectedKyc._id); setSelectedKyc(null); }}>
                      <i className="fa fa-times me-1"></i> Reject
                    </button>
                  </>
                )}
                <button className="btn btn-secondary" onClick={() => setSelectedKyc(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KycReview;
