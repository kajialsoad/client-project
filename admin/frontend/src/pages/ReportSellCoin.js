import React, { useState } from "react";
import { Link } from "react-router-dom";

const ReportSellCoin = () => {
  const [search, setSearch] = useState("");
  const [data] = useState([
    { id: 1, txId: "TXN100293", profileId: "836486340", name: "ok LIVE", coins: 1000000, amountBDT: 95000.00, date: "2026-07-08 11:20", method: "bKash" },
    { id: 2, txId: "TXN889201", profileId: "816548693", name: "Vikas Kumar", coins: 500000, amountBDT: 47500.00, date: "2026-07-06 09:40", method: "Nagad" }
  ]);

  const filteredData = data.filter((item) => {
    const s = search.toLowerCase();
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
                  Report: Sell Coin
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
                      Report: Sell Coin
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
                  <h4 className="text-light m-0">SELL COIN LOGS</h4>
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
                    <th>TRANSACTION ID</th>
                    <th>PROFILE ID</th>
                    <th>USER NAME</th>
                    <th>COINS</th>
                    <th>AMOUNT (BDT)</th>
                    <th>METHOD</th>
                    <th>DATE & TIME</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: "600" }}>{item.txId}</td>
                      <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                      <td>{item.name}</td>
                      <td className="text-danger" style={{ fontWeight: "600" }}>{item.coins.toLocaleString()}</td>
                      <td className="text-success" style={{ fontWeight: "600" }}>৳{item.amountBDT.toLocaleString()}</td>
                      <td>{item.method}</td>
                      <td>{item.date}</td>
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

export default ReportSellCoin;
