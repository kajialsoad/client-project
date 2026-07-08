import React, { useState } from "react";
import { Link } from "react-router-dom";

const ReportPaymentRequest = () => {
  const [search, setSearch] = useState("");
  const [data] = useState([
    { id: 1, profileId: "AGE1002", name: "Super Agency Bangladesh", type: "Agency Withdraw", dollar: 1500.00, equivalentBDT: 172500, date: "2026-07-08 09:30", method: "Bank Transfer", status: "Approved" },
    { id: 2, profileId: "HST9901", name: "HST9901 (Host)", type: "Host Cashout", dollar: 120.00, equivalentBDT: 13800, date: "2026-07-07 20:00", method: "bKash Agent", status: "Approved" }
  ]);

  const filteredData = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.type.toLowerCase().includes(s) ||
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
                  <h4 className="text-light m-0">PAYMENT REQUEST TRANSACTION HISTORY LOGS</h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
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
                    <th>PROFILE ID</th>
                    <th>ACCOUNT NAME</th>
                    <th>TYPE</th>
                    <th>DOLLAR ($)</th>
                    <th>EQUIVALENT BDT</th>
                    <th>METHOD</th>
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                      <td>{item.name}</td>
                      <td>{item.type}</td>
                      <td className="text-success" style={{ fontWeight: "600" }}>${item.dollar.toFixed(2)}</td>
                      <td className="text-danger" style={{ fontWeight: "600" }}>৳{item.equivalentBDT.toLocaleString()}</td>
                      <td>{item.method}</td>
                      <td>{item.date}</td>
                      <td>
                        <span className={`badge bg-success`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
