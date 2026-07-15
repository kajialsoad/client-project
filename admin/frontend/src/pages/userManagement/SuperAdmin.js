import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const SuperAdmin = () => {
  const [search, setSearch] = useState("");
  const [viewingAdmin, setViewingAdmin] = useState(null);

  const [superAdmins, setSuperAdmins] = useState([
    {
      id: 1,
      name: "Vikas Kumar",
      profileId: "65f33a8bf0",
      email: "vikaskumar642@gmail.com",
      phoneNumber: "017200501526",
      totalBd: 0,
      totalAgency: 0,
      totalSubAdmin: 0,
      totalDirectSeller: 0,
      totalCoinSeller: 0,
      totalDollar: 0,
      totalSellerCoin: 1000000,
      joinedDate: "2026-06-14",
      city: "",
      stateProvince: "",
      zipCode: "",
      address: "",
      country: "Bangladesh",
      image: null,
      permissions: {
        income: true,
        broadcastData: true,
        bankAccount: true,
        inviteMember: true,
        buyCoin: true,
        sellCoin: true,
        rechargeCoin: true,
        subAdmin: true,
        bdMembers: true,
        agencyMember: true,
        directSeller: true,
        sendGift: true,
        teamMembers: true,
        platformPolicy: true,
        setting: true
      }
    }
  ]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    profileId: "",
    email: "",
    phoneNumber: "",
    totalDollar: "0",
    totalCoin: "0",
    city: "",
    stateProvince: "",
    zipCode: "",
    address: "",
    country: "Bangladesh",
    password: "",
    image: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, image: URL.createObjectURL(e.target.files[0]) }));
    }
  };

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      name: "",
      profileId: Math.random().toString(36).substring(2, 12),
      email: "",
      phoneNumber: "",
      totalDollar: "0",
      totalCoin: "0",
      city: "",
      stateProvince: "",
      zipCode: "",
      address: "",
      country: "Bangladesh",
      password: "",
      image: null
    });
    setIsModalOpen(true);
  };

  const openEditModal = (admin) => {
    setModalMode("edit");
    setEditingId(admin.id);
    setFormData({
      name: admin.name,
      profileId: admin.profileId,
      email: admin.email,
      phoneNumber: admin.phoneNumber,
      totalDollar: admin.totalDollar.toString(),
      totalCoin: admin.totalSellerCoin.toString(),
      city: admin.city,
      stateProvince: admin.stateProvince,
      zipCode: admin.zipCode,
      address: admin.address,
      country: admin.country,
      password: "",
      image: admin.image
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === "add") {
      const newAdmin = {
        id: Date.now(),
        name: formData.name,
        profileId: formData.profileId,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        totalBd: 0,
        totalAgency: 0,
        totalSubAdmin: 0,
        totalDirectSeller: 0,
        totalCoinSeller: 0,
        totalDollar: parseFloat(formData.totalDollar) || 0,
        totalSellerCoin: parseInt(formData.totalCoin) || 0,
        joinedDate: new Date().toISOString().split("T")[0],
        city: formData.city,
        stateProvince: formData.stateProvince,
        zipCode: formData.zipCode,
        address: formData.address,
        country: formData.country,
        image: formData.image,
        permissions: {
          income: true,
          broadcastData: true,
          bankAccount: true,
          inviteMember: true,
          buyCoin: true,
          sellCoin: true,
          rechargeCoin: true,
          subAdmin: true,
          bdMembers: true,
          agencyMember: true,
          directSeller: true,
          sendGift: true,
          teamMembers: true,
          platformPolicy: true,
          setting: true
        }
      };
      setSuperAdmins((prev) => [...prev, newAdmin]);
      Toast("success", "Country Manager added successfully!");
    } else {
      setSuperAdmins((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name,
                profileId: formData.profileId,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
                totalDollar: parseFloat(formData.totalDollar) || 0,
                totalSellerCoin: parseInt(formData.totalCoin) || 0,
                city: formData.city,
                stateProvince: formData.stateProvince,
                zipCode: formData.zipCode,
                address: formData.address,
                country: formData.country,
                image: formData.image
              }
            : item
        )
      );
      Toast("success", "Country Manager updated successfully!");
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Country Manager?")) {
      setSuperAdmins((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Country Manager deleted successfully!");
    }
  };

  const filteredAdmins = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return superAdmins;
    return superAdmins.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.phoneNumber.toLowerCase().includes(query) ||
        item.profileId.toLowerCase().includes(query)
    );
  }, [superAdmins, search]);

  if (viewingAdmin) {
    return (
      <PhoneSimulator
        user={viewingAdmin}
        onBack={() => setViewingAdmin(null)}
        onUpdateUser={(updatedUser) => {
          setSuperAdmins((prev) =>
            prev.map((item) => (item.id === updatedUser.id ? updatedUser : item))
          );
          setViewingAdmin(updatedUser);
        }}
      />
    );
  }

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          {/* Page Header */}
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Country Manager Management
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
                      Country Manager
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Main Card View */}
          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0">COUNTRY MANAGER USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search by name, email, phone..."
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
            
            {/* Table View */}
            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle">
                <thead>
                  <tr>
                    <th>FULL NAME</th>
                    <th>PROFILE ID</th>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL BD</th>
                    <th>TOTAL AGENCY</th>
                    <th>TOTAL SUB ADMIN</th>
                    <th>TOTAL DIRECT SELLER</th>
                    <th>TOTAL COIN SELLER</th>
                    <th>TOTAL DOLLAR</th>
                    <th>TOTAL SELLER COIN</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdmins.length > 0 ? (
                    filteredAdmins.map((admin) => (
                      <tr key={admin.id}>
                        <td>{admin.name || "N/A"}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{admin.profileId || "N/A"}</td>
                        <td>{admin.phoneNumber || "N/A"}</td>
                        <td>{admin.totalBd}</td>
                        <td>{admin.totalAgency}</td>
                        <td>{admin.totalSubAdmin}</td>
                        <td>{admin.totalDirectSeller}</td>
                        <td>{admin.totalCoinSeller}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${admin.totalDollar.toFixed(2)}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{admin.totalSellerCoin.toLocaleString()}</td>
                        <td>{admin.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            {/* Edit Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(admin)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            {/* Delete Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(admin.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* Detail / Eye Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => {
                                const finalAdmin = {
                                  ...admin,
                                  permissions: admin.permissions || {
                                    income: true,
                                    broadcastData: true,
                                    bankAccount: true,
                                    inviteMember: true,
                                    buyCoin: true,
                                    sellCoin: true,
                                    rechargeCoin: true,
                                    subAdmin: true,
                                    bdMembers: true,
                                    agencyMember: true,
                                    directSeller: true,
                                    sendGift: true,
                                    teamMembers: true,
                                    platformPolicy: true,
                                    setting: true
                                  }
                                };
                                setViewingAdmin(finalAdmin);
                              }}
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
                        No Country Manager Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredAdmins.length} of {filteredAdmins.length} entries</span>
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

      {/* Modal Dialog Form */}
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
                {modalMode === "add" ? "Add Country Manager" : `Edit Country Manager: ${formData.name}`}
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
                    <label className="form-label text-muted">Email</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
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
                  <div className="col-6">
                    <label className="form-label text-muted">Dollar Balance</label>
                    <input
                      type="number"
                      step="0.01"
                      name="totalDollar"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalDollar}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label text-muted">Coin Balance</label>
                    <input
                      type="number"
                      name="totalCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <label className="form-label text-muted">City</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.city}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <label className="form-label text-muted">State/Province</label>
                    <input
                      type="text"
                      name="stateProvince"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.stateProvince}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <label className="form-label text-muted">Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-muted">Address</label>
                    <input
                      type="text"
                      name="address"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.address}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Country</label>
                    <input
                      type="text"
                      name="country"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.country}
                      onChange={handleInputChange}
                    />
                  </div>
                  {modalMode === "add" && (
                    <div className="col-12 col-sm-6">
                      <label className="form-label text-muted">Password</label>
                      <input
                        type="password"
                        name="password"
                        className="form-control bg-dark text-white border-secondary"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  )}
                  <div className="col-12">
                    <label className="form-label text-muted">Profile Image</label>
                    <input
                      type="file"
                      className="form-control bg-dark text-white border-secondary"
                      onChange={handleFileChange}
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

export default SuperAdmin;
