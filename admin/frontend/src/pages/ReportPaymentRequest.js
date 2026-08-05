import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import { formatDateTime, statusBadgeClass } from "../util/masterAdminFormat";

/** Report of decided user + agency redeem / payouts. */
const ReportPaymentRequest = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const unwrapUser = (body) => {
    const d = body?.data ?? body;
    if (Array.isArray(d?.redeem)) return d.redeem;
    if (Array.isArray(d?.data)) return d.data;
    if (Array.isArray(d)) return d;
    return [];
  };
  const unwrapAgency = (body) => {
    const d = body?.data ?? body;
    if (Array.isArray(d?.data)) return d.data;
    if (Array.isArray(d?.agencyRedeem)) return d.agencyRedeem;
    if (Array.isArray(d)) return d;
    return [];
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userSolved, userDeclined, agencyAccept, agencyDecline] = await Promise.all([
        axios.get("redeem", { params: { type: "solved", search: "ALL", start: 1, limit: 100 } }),
        axios.get("redeem", { params: { type: "decline", search: "ALL", start: 1, limit: 100 } }),
        axios.get("agencyRedeem/getAgencyRedeem", {
          params: { type: "accept", search: "ALL", start: 1, limit: 100 },
        }),
        axios.get("agencyRedeem/getAgencyRedeem", {
          params: { type: "decline", search: "ALL", start: 1, limit: 100 },
        }),
      ]);

      const mapUser = (list, status) =>
        (list || []).map((item) => {
          const user = item.user || item.userId || {};
          const dollar = Number(item.amount) || 0;
          return {
            id: `u-${item._id}`,
            profileId: String(user.uniqueId || "—"),
            name: user.name || "User",
            type: "Host / User Cashout",
            dollar,
            equivalentBDT: Math.round(dollar * 115) || Number(item.rCoin) || 0,
            date: formatDateTime(item.acceptDeclineDate || item.createdAt),
            method: item.paymentGateway || "—",
            status,
          };
        });

      const mapAgency = (list, status) =>
        (list || []).map((item) => {
          const agency = item.agency || {};
          const dollar = Number(item.amount) || 0;
          return {
            id: `a-${item._id}`,
            profileId: String(agency.agencyCode || agency._id?.slice(-6) || "AGE"),
            name: agency.name || "Agency",
            type: "Agency Withdraw",
            dollar,
            equivalentBDT: Math.round(dollar * 115) || Number(item.rCoin) || 0,
            date: formatDateTime(item.acceptDeclineDate || item.createdAt),
            method: item.paymentGateway || "—",
            status,
          };
        });

      setRows([
        ...mapUser(unwrapUser(userSolved), "Approved"),
        ...mapUser(unwrapUser(userDeclined), "Rejected"),
        ...mapAgency(unwrapAgency(agencyAccept), "Approved"),
        ...mapAgency(unwrapAgency(agencyDecline), "Rejected"),
      ]);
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
        item.type.toLowerCase().includes(s) ||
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
                  Report: Payment Request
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
                      Report: Payment Request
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
                    PAYMENT HISTORY {loading ? "(loading…)" : `(${filteredData.length})`}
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
                    <th>ACCOUNT NAME</th>
                    <th>TYPE</th>
                    <th>DOLLAR ($)</th>
                    <th>EQUIVALENT / COIN</th>
                    <th>METHOD</th>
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
                        <td>{item.type}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>
                          ${Number(item.dollar || 0).toFixed(2)}
                        </td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>
                          {Number(item.equivalentBDT || 0).toLocaleString()}
                        </td>
                        <td>{item.method}</td>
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
                      <td colSpan="8" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No payment history"}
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

export default ReportPaymentRequest;
