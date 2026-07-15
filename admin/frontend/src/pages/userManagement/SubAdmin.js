import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const SubAdmin = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    profileId: "",
    superAdminName: "",
    superAdminId: "",
    phoneNumber: "",
    totalBd: 0,
    totalAgency: 0,
    totalBdCoin: 0,
    totalAgencyCoin: 0,
    dollar: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Alim Sheikh",
      profileId: "SUB4401",
      superAdminName: "Vikas Kumar",
      superAdminId: "SUP9901",
      phoneNumber: "+8801799888777",
      totalBd: 4,
      totalAgency: 15,
      totalBdCoin: 2500000,
      totalAgencyCoin: 5000000,
      dollar: 850.00,
      joinedDate: "2026-03-15"
    },
    {
      id: 2,
      name: "Rashedul Islam",
      profileId: "SUB1102",
      superAdminName: "Vikas Kumar",
      superAdminId: "SUP9901",
      phoneNumber: "+8801899111222",
      totalBd: 2,
      totalAgency: 8,
      totalBdCoin: 1100000,
      totalAgencyCoin: 2200000,
      dollar: 410.50,
      joinedDate: "2026-05-20"
    }
  ]);

  const filteredSubAdmins = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      item.superAdminName.toLowerCase().includes(s) ||
      item.superAdminId.toLowerCase().includes(s) ||
      item.phoneNumber.includes(s)
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      name: "",
      profileId: "",
      superAdminName: "",
      superAdminId: "",
      phoneNumber: "",
      totalBd: 0,
      totalAgency: 0,
      totalBdCoin: 0,
      totalAgencyCoin: 0,
      dollar: 0,
      joinedDate: new Date().toISOString().split("T")[0]
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setModalMode("edit");
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "totalBd" || name === "totalAgency" || name === "totalBdCoin" || name === "totalAgencyCoin" || name === "dollar" ? Number(value) : value
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === "add") {
      const newItem = {
        ...formData,
        id: Date.now()
      };
      setData((prev) => [...prev, newItem]);
      Toast("success", "Sub Admin added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "Sub Admin updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Sub Admin?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Sub Admin deleted successfully!");
    }
  };

  if (viewingUser) {
    return (
      <PhoneSimulator
        user={viewingUser}
        onBack={() => setViewingUser(null)}
        onUpdateUser={(updatedUser) => {
          setData((prev) =>
            prev.map((item) => (item.id === updatedUser.id ? updatedUser : item))
          );
          setViewingUser(updatedUser);
        }}
      />
    );
  }

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Sub Admin Management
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
                      Sub Admin
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0">SUB ADMIN USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Sub Admin..."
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
                  <button className="btn btn-success px-4" onClick={openAddModal}>
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle">
                <thead>
                  <tr>
                    <th>FULL NAME</th>
                    <th>PROFILE ID</th>
                    <th>COUNTRY MANAGER NAME</th>
                    <th>COUNTRY MANAGER ID</th>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL BD</th>
                    <th>TOTAL AGENCY</th>
                    <th>TOTAL BD COIN</th>
                    <th>TOTAL AGENCY COIN</th>
                    <th>DOLLAR</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubAdmins.length > 0 ? (
                    filteredSubAdmins.map((subAdmin) => (
                      <tr key={subAdmin.id}>
                        <td>{subAdmin.name}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{subAdmin.profileId}</td>
                        <td>{subAdmin.superAdminName}</td>
                        <td style={{ fontWeight: "600" }}>{subAdmin.superAdminId}</td>
                        <td>{subAdmin.phoneNumber}</td>
                        <td>{subAdmin.totalBd}</td>
                        <td>{subAdmin.totalAgency}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{subAdmin.totalBdCoin.toLocaleString()}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{subAdmin.totalAgencyCoin.toLocaleString()}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${subAdmin.dollar.toFixed(2)}</td>
                        <td>{subAdmin.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(subAdmin)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(subAdmin.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* View / Eye button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => setViewingUser(subAdmin)}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="12" className="text-center text-muted py-5">
                        No Sub Admin Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredSubAdmins.length} of {filteredSubAdmins.length} entries</span>
                <nav>
                  <ul className="pagination pagination-sm m-0">
                    <li className="page-item disabled"><span className="page-link">&laquo;</span></li>
                    <li className="page-item active"><span className="page-link" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>1</span></li>
                    <li className="page-item disabled"><span className="page-link">&raquo;</span></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 99999,
          padding: "15px"
        }}>
          <div className="card text-white" style={{
            width: "100%",
            maxWidth: "600px",
            background: "#1f1f2b",
            borderRadius: "8px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)"
          }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <h5 className="m-0 text-white">
                {modalMode === "add" ? "Add Sub Admin" : `Edit Sub Admin: ${formData.name}`}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={closeModal} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Profile ID</label>
                    <input
                      type="text"
                      name="profileId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.profileId}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Country Manager Name</label>
                    <input
                      type="text"
                      name="superAdminName"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.superAdminName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Country Manager ID</label>
                    <input
                      type="text"
                      name="superAdminId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.superAdminId}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-muted">Phone Number</label>
                    <input
                      type="text"
                      name="phoneNumber"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Total BD</label>
                    <input
                      type="number"
                      name="totalBd"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalBd}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Total Agency</label>
                    <input
                      type="number"
                      name="totalAgency"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalAgency}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Total BD Coin</label>
                    <input
                      type="number"
                      name="totalBdCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalBdCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Total Agency Coin</label>
                    <input
                      type="number"
                      name="totalAgencyCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalAgencyCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-muted">Dollar ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      name="dollar"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.dollar}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default SubAdmin;
