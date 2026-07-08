import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const UserManagementHost = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    id: null,
    profileId: "",
    agencyName: "",
    agencyId: "",
    hostDollar: 0,
    hostCoin: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  });

  const [data, setData] = useState([
    {
      id: 1,
      profileId: "HST9901",
      agencyName: "Super Agency Bangladesh",
      agencyId: "AGE1002",
      hostDollar: 120.00,
      hostCoin: 450000,
      joinedDate: "2026-05-18"
    },
    {
      id: 2,
      profileId: "HST2204",
      agencyName: "Star Agency",
      agencyId: "AGE5504",
      hostDollar: 85.50,
      hostCoin: 310000,
      joinedDate: "2026-06-28"
    }
  ]);

  const filteredHosts = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.profileId.toLowerCase().includes(s) ||
      item.agencyName.toLowerCase().includes(s) ||
      item.agencyId.toLowerCase().includes(s)
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      profileId: "",
      agencyName: "",
      agencyId: "",
      hostDollar: 0,
      hostCoin: 0,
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
      [name]: name === "hostDollar" || name === "hostCoin" ? Number(value) : value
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
      Toast("success", "Host added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "Host updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Host?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Host deleted successfully!");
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
                  Host Management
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
                      Host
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
                  <h4 className="text-light m-0">HOST USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Host..."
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
                    <th>PROFILE ID</th>
                    <th>AGENCY NAME</th>
                    <th>AGENCY ID</th>
                    <th>HOST DOLLAR</th>
                    <th>HOST COIN</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHosts.length > 0 ? (
                    filteredHosts.map((host) => (
                      <tr key={host.id}>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{host.profileId}</td>
                        <td>{host.agencyName}</td>
                        <td style={{ fontWeight: "600" }}>{host.agencyId}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${host.hostDollar.toFixed(2)}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{host.hostCoin.toLocaleString()}</td>
                        <td>{host.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(host)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(host.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* View / Eye button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => setViewingUser(host)}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-5">
                        No Host Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredHosts.length} of {filteredHosts.length} entries</span>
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
                {modalMode === "add" ? "Add Host" : `Edit Host: ${formData.profileId}`}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={closeModal} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body">
                <div className="row g-3">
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
                    <label className="form-label text-muted">Agency Name</label>
                    <input
                      type="text"
                      name="agencyName"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.agencyName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Agency ID</label>
                    <input
                      type="text"
                      name="agencyId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.agencyId}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Host Dollar ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      name="hostDollar"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.hostDollar}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-3">
                    <label className="form-label text-muted">Host Coin</label>
                    <input
                      type="number"
                      name="hostCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.hostCoin}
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

export default UserManagementHost;
