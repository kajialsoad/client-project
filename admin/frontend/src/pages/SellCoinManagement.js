import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../util/Toast";

const SellCoinManagement = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([
    {
      id: 1,
      profileId: "836486340",
      name: "ok LIVE",
      coins: 1000000,
      paymentMethod: "bKash Personal",
      accountInfo: "01788229911",
      amountBDT: 95000.00,
      date: "2026-07-08 11:20",
      status: "Pending"
    },
    {
      id: 2,
      profileId: "816548693",
      name: "Vikas Kumar",
      coins: 500000,
      paymentMethod: "Nagad",
      accountInfo: "01822119933",
      amountBDT: 47500.00,
      date: "2026-07-06 09:40",
      status: "Approved"
    }
  ]);

  const handleAction = (id, newStatus) => {
    setData((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          Toast("success", `Sell request ${newStatus} successfully!`);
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
                  Sell Coin Management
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
                      Sell Coin Management
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="row mb-4">
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #10ac84, #1dd1a1)" }}>
                <h6>Total Coins Sold</h6>
                <h3>1,500,000 Coins</h3>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #ff9f43, #feca57)" }}>
                <h6>Pending Payouts</h6>
                <h3>{data.filter(d => d.status === "Pending").length} Requests</h3>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card text-white p-3" style={{ background: "linear-gradient(135deg, #2e86de, #54a0ff)" }}>
                <h6>Total Paid Out (BDT)</h6>
                <h3>47,500.00 BDT</h3>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-6">
                  <h4 className="text-light m-0">SELL COIN REQUESTS</h4>
                </div>
                <div className="col-12 col-md-6 d-flex justify-content-md-end mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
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
                    <th>SELLER NAME</th>
                    <th>COINS AMOUNT</th>
                    <th>PAYMENT METHOD</th>
                    <th>ACCOUNT INFO</th>
                    <th>AMOUNT (BDT)</th>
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
                        <td className="text-danger" style={{ fontWeight: "600" }}>{item.coins.toLocaleString()}</td>
                        <td>{item.paymentMethod}</td>
                        <td style={{ fontFamily: "monospace" }}>{item.accountInfo}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>৳{item.amountBDT.toLocaleString()}</td>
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
                      <td colSpan="9" className="text-center text-muted py-5">
                        No Sell Requests Found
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

export default SellCoinManagement;
