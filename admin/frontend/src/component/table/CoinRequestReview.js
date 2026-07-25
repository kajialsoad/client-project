import React, { useEffect, useState } from "react";
import { Toast } from "../../util/Toast";
import axios from "axios";
import dayjs from "dayjs";

const CoinRequestReview = () => {
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterType, filterStatus]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (filterType) params.type = filterType;
      if (filterStatus) params.status = filterStatus;
      const res = await axios.get("coinRequest/", { params });
      const body = res?.data ?? res;
      if (body.status) {
        setRequests(body.data || []);
        setTotal(body.total || 0);
      } else {
        Toast("error", body.message || "Failed to load requests");
      }
    } catch (error) {
      Toast("error", error.message || "Error loading coin requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to APPROVE this request? This will adjust coin balances.")) return;
    try {
      const res = await axios.patch(`coinRequest/${id}/status`, { status: "APPROVED" });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", "Request approved and balance adjusted");
        fetchRequests();
      } else {
        Toast("error", body.message || "Approval failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error approving request");
    }
  };

  const handleReject = async (id) => {
    const note = prompt("Rejection note (optional):");
    try {
      const res = await axios.patch(`coinRequest/${id}/status`, { status: "REJECTED", reviewNote: note || "" });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", "Request rejected");
        fetchRequests();
      } else {
        Toast("error", body.message || "Rejection failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error rejecting request");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.patch(`coinRequest/${id}/status`, { status: newStatus });
      const body = res?.data ?? res;
      if (body.status) {
        Toast("success", `Status changed to ${newStatus}`);
        fetchRequests();
      } else {
        Toast("error", body.message || "Status change failed");
      }
    } catch (error) {
      Toast("error", error.message || "Error changing status");
    }
  };

  return (
    <div className="mainTable">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <h4 className="mb-2">Coin Request Review ({total})</h4>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select className="form-select form-select-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }} style={{ width: "auto" }}>
            <option value="">All Types</option>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
            <option value="RECHARGE">RECHARGE</option>
          </select>
          <select className="form-select form-select-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} style={{ width: "auto" }}>
            <option value="">All Status</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => { setPage(1); fetchRequests(); }}>Refresh</button>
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
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Dollar</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">No requests found</td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req._id}>
                      <td style={{ fontSize: "11px" }}>{req._id.substring(0, 8)}...</td>
                      <td>
                        {req.user?.image ? (
                          <img src={req.user.image} alt="" className="rounded-circle" style={{ width: "28px", height: "28px", objectFit: "cover", marginRight: "6px" }} />
                        ) : null}
                        <span style={{ fontSize: "12px", fontWeight: "600" }}>{req.user?.name || "N/A"}</span>
                        <div style={{ fontSize: "10px", color: "#888" }}>{req.user?.uniqueId || ""}</div>
                      </td>
                      <td>
                        <span className={`badge ${req.type === "BUY" ? "bg-success" : req.type === "SELL" ? "bg-warning" : "bg-info"}`} style={{ fontSize: "10px" }}>
                          {req.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: "700", fontSize: "13px" }}>{req.amount || 0} coins</td>
                      <td style={{ fontSize: "12px", color: "#666" }}>${(req.dollarAmount || 0).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${req.status === "PENDING" ? "bg-warning text-dark" : req.status === "APPROVED" ? "bg-success" : "bg-danger"}`} style={{ fontSize: "10px" }}>
                          {req.status}
                        </span>
                        {req.reviewNote ? <div style={{ fontSize: "9px", color: "#777", marginTop: "2px" }}>{req.reviewNote}</div> : null}
                      </td>
                      <td style={{ fontSize: "11px", color: "#555" }}>{dayjs(req.createdAt).format("MMM DD, h:mm A")}</td>
                      <td>
                        {req.status === "PENDING" ? (
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-success" onClick={() => handleApprove(req._id)} title="Approve & Adjust Balance">
                              <i className="fa fa-check"></i>
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleReject(req._id)} title="Reject">
                              <i className="fa fa-times"></i>
                            </button>
                          </div>
                        ) : (
                          <select className="form-select form-select-sm" value={req.status} onChange={(e) => handleStatusChange(req._id, e.target.value)} style={{ fontSize: "11px", width: "105px" }}>
                            <option value="PENDING">PENDING</option>
                            <option value="APPROVED">APPROVED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                        )}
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
    </div>
  );
};

export default CoinRequestReview;
