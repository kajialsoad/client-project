import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const UserManagementAgency = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    profileId: "",
    bdName: "",
    bdId: "",
    phoneNumber: "",
    totalHost: 0,
    totalHostCoin: 0,
    dollar: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Super Agency Bangladesh",
      profileId: "AGE1002",
      bdName: "Raju Rahman",
      bdId: "BD8841",
      phoneNumber: "+8801777111222",
      totalHost: 12,
      totalHostCoin: 5000000,
      dollar: 1500.00,
      joinedDate: "2026-05-15"
    },
    {
      id: 2,
      name: "Star Agency",
      profileId: "AGE5504",
      bdName: "Sumon Ali",
      bdId: "BD2201",
      phoneNumber: "+8801888222333",
      totalHost: 8,
      totalHostCoin: 2800000,
      dollar: 840.50,
      joinedDate: "2026-06-25"
    }
  ]);

  const filteredAgencies = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      item.bdName.toLowerCase().includes(s) ||
      item.bdId.toLowerCase().includes(s) ||
      item.phoneNumber.includes(s)
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      name: "",
      profileId: "",
      bdName: "",
      bdId: "",
      phoneNumber: "",
      totalHost: 0,
      totalHostCoin: 0,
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
      [name]: name === "totalHost" || name === "totalHostCoin" || name === "dollar" ? Number(value) : value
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
      Toast("success", "Agency added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "Agency updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Agency?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Agency deleted successfully!");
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
                  Agency Management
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
                      Agency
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
                  <h4 className="text-light m-0">AGENCY USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Agency..."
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
                    <th>BD NAME</th>
                    <th>BD ID</th>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL HOST</th>
                    <th>TOTAL HOST COIN</th>
                    <th>DOLLAR</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAgencies.length > 0 ? (
                    filteredAgencies.map((agency) => (
                      <tr key={agency.id}>
                        <td>{agency.name}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{agency.profileId}</td>
                        <td>{agency.bdName}</td>
                        <td style={{ fontWeight: "600" }}>{agency.bdId}</td>
                        <td>{agency.phoneNumber}</td>
                        <td>{agency.totalHost}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{agency.totalHostCoin.toLocaleString()}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${agency.dollar.toFixed(2)}</td>
                        <td>{agency.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(agency)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(agency.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* View / Eye button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => setViewingUser(agency)}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center text-muted py-5">
                        No Agency Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredAgencies.length} of {filteredAgencies.length} entries</span>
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
                {modalMode === "add" ? "Add Agency" : `Edit Agency: ${formData.name}`}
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
                    <label className="form-label text-muted">BD Name</label>
                    <input
                      type="text"
                      name="bdName"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.bdName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">BD ID</label>
                    <input
                      type="text"
                      name="bdId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.bdId}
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
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Host</label>
                    <input
                      type="number"
                      name="totalHost"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalHost}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Host Coin</label>
                    <input
                      type="number"
                      name="totalHostCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalHostCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-4">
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

export default UserManagementAgency;
