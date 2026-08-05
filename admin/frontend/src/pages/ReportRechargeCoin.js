import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../util/Toast";
import { formatDateTime } from "../util/masterAdminFormat";

/** Report of approved BUY/RECHARGE coin requests. */
const ReportRechargeCoin = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("coinRequest/", {
        params: { types: "BUY,RECHARGE", status: "APPROVED", limit: 100, page: 1 },
      });
      const body = res?.data ?? res;
      if (body.status) setData(body.data || []);
      else Toast("error", body.message || "Failed to load report");
    } catch (err) {
      Toast("error", err.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const rows = useMemo(
    () =>
      (data || []).map((item) => ({
        id: item._id,
        txId: String(item._id || "").slice(-10).toUpperCase(),
        profileId: String(item.user?.uniqueId || "—"),
        name: item.user?.name || "Unknown",
        coins: Number(item.amount) || 0,
        amountUSD: Number(item.dollarAmount) || 0,
        date: formatDateTime(item.reviewedAt || item.createdAt),
        channel: item.note || item.type || "—",
      })),
    [data]
  );

  const filteredData = rows.filter((item) => {
    const s = search.toLowerCase();
    if (!s) return true;
    return (
      item.name.toLowerCase().includes(s) ||
      item.txId.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s)
    );
  });

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Report: Recharge Coin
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
                      Report: Recharge Coin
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
                    RECHARGE COIN LOGS {loading ? "(loading…)" : `(${filteredData.length})`}
                  </h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0 gap-2">
                  <button className="btn btn-sm btn-outline-light" type="button" onClick={fetchData}>
                    Refresh
                  </button>
                  <div className="input-group border rounded-pill" style={{ maxWidth: "280px" }}>
                    <input
                      type="search"
                      placeholder="Search Logs..."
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
                    <th>TRANSACTION ID</th>
                    <th>PROFILE ID</th>
                    <th>USER NAME</th>
                    <th>COINS</th>
                    <th>AMOUNT (USD)</th>
                    <th>CHANNEL</th>
                    <th>DATE & TIME</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontFamily: "monospace", fontWeight: "600" }}>{item.txId}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td className="text-warning" style={{ fontWeight: "600" }}>
                          {item.coins.toLocaleString()}
                        </td>
                        <td className="text-success" style={{ fontWeight: "600" }}>
                          ${item.amountUSD.toFixed(2)}
                        </td>
                        <td>{item.channel}</td>
                        <td>{item.date}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">
                        {loading ? "Loading…" : "No approved recharge logs"}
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

export default ReportRechargeCoin;
