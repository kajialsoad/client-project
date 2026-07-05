import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { baseURL } from "../util/Config";
import Male from "../assets/images/male.png";

const MasterAdmin = () => {
  const [search, setSearch] = useState("");
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: sessionStorage.getItem("TOKEN"),
    key: sessionStorage.getItem("KEY") || "BS67Rfb0Tf",
  });

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseURL}staff/all`, { headers: getHeaders() });
      const data = await res.json();
      if (data.status) {
        // Filter staff whose role name is "Master Admin" (case-insensitive)
        const filtered = data.staff.filter(
          (s) => s.role && s.role.toLowerCase().includes("master admin")
        );
        setStaffList(filtered);
      }
    } catch (err) {
      console.error("fetchStaff error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staffList;
    return staffList.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
    );
  }, [staffList, search]);

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Master Admin Management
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
                      Master Admin
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3">
                <div className="col-xs-12 col-sm-12 col-md-6 col-lg-8 float-left">
                  <h4 className="text-light">Master Admin List</h4>
                </div>
                <div className="col-xs-12 col-sm-12 col-md-6 col-lg-4 float-right">
                  <div className="input-group mb-3 border rounded-pill">
                    <input
                      type="search"
                      placeholder="Search Master Admin..."
                      className="form-control bg-none border-0 rounded-pill searchBar"
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="input-group-prepend border-0">
                      <div className="btn text-danger">
                        <i className="fas fa-search mt-2"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-light">
                        Loading...
                      </td>
                    </tr>
                  ) : filteredStaff.length > 0 ? (
                    filteredStaff.map((staff, index) => (
                      <tr key={staff.id || index}>
                        <td>{index + 1}</td>
                        <td>{staff.name}</td>
                        <td>{staff.email}</td>
                        <td>
                          <span className="badge bg-success text-capitalize">{staff.role}</span>
                        </td>
                        <td>
                          <span className={`badge ${staff.isActive ? "bg-success" : "bg-danger"}`}>
                            {staff.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>{staff.created}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-5">
                        No Master Admin Found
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

export default MasterAdmin;
