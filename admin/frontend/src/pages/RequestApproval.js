import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../util/Toast";

const RequestApproval = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([
    {
      id: 1,
      profileId: "195218017",
      name: "Jafor Ahmmed",
      requestType: "Agency Join Request",
      reference: "Super Agency Bangladesh (AGE1002)",
      date: "2026-07-08 10:15",
      status: "Pending"
    },
    {
      id: 2,
      profileId: "930789979",
      name: "Orin Ahmed",
      requestType: "Direct Seller Verification",
      reference: "KYC Verified, phone linked",
      date: "2026-07-07 16:30",
      status: "Approved"
    },
    {
      id: 3,
      profileId: "310015106",
      name: "Ashik E Razzaque Los",
      requestType: "Sub-Admin Role Request",
      reference: "Approved by Admin",
      date: "2026-07-06 14:00",
      status: "Rejected"
    }
  ]);

  const handleAction = (id, newStatus) => {
    setData((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          Toast("success", `Request ${newStatus} successfully!`);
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
      item.requestType.toLowerCase().includes(s)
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
                  <h4 className="text-light m-0">PENDING REQUESTS QUEUE</h4>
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
                      <tr key={item.id}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{item.profileId}</td>
                        <td>{item.name}</td>
                        <td style={{ fontWeight: "600" }}>{item.requestType}</td>
                        <td>{item.reference}</td>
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
                      <td colSpan="7" className="text-center text-muted py-5">
                        No Requests Found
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

export default RequestApproval;
