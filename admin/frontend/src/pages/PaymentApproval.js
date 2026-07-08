import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../util/Toast";

const PaymentApproval = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([
    {
      id: 1,
      profileId: "AGE1002",
      name: "Super Agency Bangladesh",
      type: "Agency Withdraw",
      dollar: 1500.00,
      equivalentBDT: 172500,
      paymentMethod: "Bank Transfer",
      accountDetails: "DBBL A/C: 122.105.9082",
      date: "2026-07-08 09:30",
      status: "Pending"
    },
    {
      id: 2,
      profileId: "HST9901",
      name: "HST9901 (Host)",
      type: "Host Cashout",
      dollar: 120.00,
      equivalentBDT: 13800,
      paymentMethod: "bKash Agent",
      accountDetails: "01755998811",
      date: "2026-07-07 20:00",
      status: "Approved"
    }
  ]);

  const handleAction = (id, newStatus) => {
    setData((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          Toast("success", `Payout request ${newStatus} successfully!`);
          return { ...item, status: newStatus };
        }
        return item;
      })
    );
  };

  const filteredData = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      item.paymentMethod.toLowerCase().includes(s)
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
                  Payment Approval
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
                      Payment Approval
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
                  <h4 className="text-light m-0">PAYOUT REQUEST QUEUE</h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search payouts..."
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
                    <th>PAYMENT METHOD</th>
                    <th>ACCOUNT DETAILS</th>
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td>{item.type}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${item.dollar.toFixed(2)}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>৳{item.equivalentBDT.toLocaleString()}</td>
                        <td>{item.paymentMethod}</td>
                        <td style={{ fontFamily: "monospace" }}>{item.accountDetails}</td>
                        <td>{item.date}</td>
                        <td>
                          <span className={`badge ${
                            item.status === "Pending" ? "bg-warning" : item.status === "Approved" ? "bg-success" : "bg-danger"
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.status === "Pending" ? (
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm btn-success d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                onClick={() => handleAction(item.id, "Approved")}
                              >
                                <i className="fas fa-check"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                                style={{ width: "32px", height: "32px", borderRadius: "4px" }}
                                onClick={() => handleAction(item.id, "Rejected")}
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            </div>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center text-muted py-5">
                        No Withdraw Requests Found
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

export default PaymentApproval;
