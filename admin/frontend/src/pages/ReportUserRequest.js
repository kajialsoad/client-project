import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import {
  ROLE_REQUEST_LABEL,
  formatDateTime,
  formatStatusLabel,
  statusBadgeClass,
} from "../util/masterAdminFormat";

/** Report of decided role applications + KYC. */
const ReportUserRequest = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [roleRes, kycRes] = await Promise.all([
        axios.get("roleApplication/adminList"),
        axios.get("kyc/", { params: { limit: 100, page: 1 } }),
      ]);
      const roleBody = roleRes?.data ?? roleRes;
      const kycBody = kycRes?.data ?? kycRes;

      const roleRows = (roleBody.status ? roleBody.data || [] : [])
        .filter((item) => Number(item.status) !== 1)
        .map((item) => {
          const statusNum = Number(item.status);
          return {
            id: `role-${item._id}`,
            profileId: String(item.user?.uniqueId || "—"),
            name: item.user?.name || "Unknown",
            requestType: ROLE_REQUEST_LABEL[item.targetRole] || item.targetRole || "Role Request",
            reference: item.referralCode
              ? `Code: ${item.referralCode}`
              : item.assignedBy?.profileId
              ? `By ${item.assignedBy.profileId}`
              : item.reason || "—",
            date: formatDateTime(item.decidedAt || item.createdAt),
            status: statusNum === 2 ? "Approved" : "Rejected",
          };
        });

      const kycRows = (kycBody.status ? kycBody.data || [] : [])
        .filter((item) => String(item.status || "").toUpperCase() !== "PENDING")
        .map((item) => ({
          id: `kyc-${item._id}`,
          profileId: String(item.user?.uniqueId || "—"),
          name: item.user?.name || item.fullName || "Unknown",
          requestType: ROLE_REQUEST_LABEL.kyc,
          reference: item.idNumber || item.note || "—",
          date: formatDateTime(item.reviewedAt || item.createdAt),
          status: formatStatusLabel(String(item.status || "").toUpperCase()),
        }));

      setRows([...roleRows, ...kycRows]);
    } catch (err) {
      Toast("error", err.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return rows;
    return rows.filter(
      (item) =>
        item.name.toLowerCase().includes(s) ||
        item.requestType.toLowerCase().includes(s) ||
        item.profileId.toLowerCase().includes(s)
    );
  }, [rows, search]);

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Report: User Request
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
                      Report: User Request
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
                    USER REQUEST HISTORY {loading ? "(loading…)" : `(${filteredData.length})`}
                  </h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0 gap-2">
                  <button className="btn btn-sm btn-outline-light" type="button" onClick={fetchData}>
                    Refresh
                  </button>
                  <div className="input-group border rounded-pill" style={{ maxWidth: "280px" }}>
                    <input
                      type="search"
                      placeholder="Search..."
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
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id}>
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
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No decided requests"}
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

export default ReportUserRequest;
