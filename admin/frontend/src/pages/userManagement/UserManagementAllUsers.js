import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const UserManagementAllUsers = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    email: "",
    profileId: "",
    phoneNumber: "",
    totalCoin: 0,
    totalSellerCoin: 0,
    status: "Active",
    role: "user",
    image: null
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Jafor Ahmmed",
      email: "jaforahmmed607@gmail.com",
      profileId: "195218017",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "user",
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
    },
    {
      id: 2,
      name: "Md Naim",
      email: "mdnaim9632@gmail.com",
      profileId: "655697697",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "user",
      image: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80"
    },
    {
      id: 3,
      name: "MR-RRedU",
      email: "mr.redu.4210@gmail.com",
      profileId: "733774732",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "user",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
    },
    {
      id: 4,
      name: "Vikas Kumar",
      email: "vkskumar063@gmail.com",
      profileId: "816548693",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 1000000,
      status: "Active",
      role: "superadmin",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80"
    },
    {
      id: 5,
      name: "Ashik E Razzaque Los",
      email: "niloyrazzaque@gmail.com",
      profileId: "310015106",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "subadmin",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
    },
    {
      id: 6,
      name: "Orin Ahmed",
      email: "orinahmed952@gmail.com",
      profileId: "930789979",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "user",
      image: null
    },
    {
      id: 7,
      name: "ok LIVE",
      email: "inalive07@gmail.com",
      profileId: "836486340",
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "directseller",
      image: null
    }
  ]);

  const filteredUsers = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.email.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      (item.phoneNumber && item.phoneNumber.includes(s))
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      name: "",
      email: "",
      profileId: Math.random().toString().substring(2, 11),
      phoneNumber: "",
      totalCoin: 0,
      totalSellerCoin: 0,
      status: "Active",
      role: "user",
      image: null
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
      [name]: name === "totalCoin" || name === "totalSellerCoin" ? Number(value) : value
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, image: URL.createObjectURL(e.target.files[0]) }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === "add") {
      const newItem = {
        ...formData,
        id: Date.now()
      };
      setData((prev) => [...prev, newItem]);
      Toast("success", "User added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "User updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this User?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "User deleted successfully!");
    }
  };

  const toggleStatus = (id) => {
    setData((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newStatus = item.status === "Active" ? "Banned" : "Active";
          Toast("success", `User status updated to ${newStatus}`);
          return { ...item, status: newStatus };
        }
        return item;
      })
    );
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
          {/* Breadcrumb Header */}
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  All Users Management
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
                      User Management / All Users
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* White Card Section matched with screenshots */}
          <div className="card" style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
            border: "none",
            color: "#2f3542"
          }}>
            <div className="card-header pb-0 bg-transparent border-0 pt-4">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-3">
                <h4 style={{ margin: 0, fontWeight: "700", color: "#2f3542", fontSize: "18px" }}>
                  USERS
                </h4>
                
                {/* Search Panel with pink/purple gradient search button */}
                <div className="d-flex gap-2 align-items-center w-100" style={{ maxWidth: "480px" }}>
                  <input
                    type="text"
                    placeholder="Search by name, email, phone or user id"
                    className="form-control"
                    style={{
                      height: "45px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "13px",
                      color: "#2f3542",
                      backgroundColor: "#ffffff"
                    }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button className="btn text-white px-4" style={{
                    height: "45px",
                    borderRadius: "8px",
                    fontWeight: "600",
                    fontSize: "13px",
                    background: "linear-gradient(135deg, #9b5de5 0%, #f15bb5 100%)",
                    border: "none"
                  }}>
                    Search
                  </button>
                  <button className="btn btn-success px-4" style={{ height: "45px", borderRadius: "8px", fontWeight: "600" }} onClick={openAddModal}>
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Premium Table Content matched with screenshots */}
            <div className="card-body pt-3 card-overflow">
              <table className="table table-hover align-middle text-center" style={{ borderCollapse: "separate", borderSpacing: "0 10px" }}>
                <thead>
                  <tr style={{
                    color: "#747d8c",
                    fontSize: "11px",
                    fontWeight: "700",
                    letterSpacing: "0.5px",
                    borderBottom: "1px solid #f1f2f6"
                  }}>
                    <th className="py-3 border-0">PROFILE IMAGE</th>
                    <th className="py-3 border-0">FULL NAME</th>
                    <th className="py-3 border-0">EMAIL</th>
                    <th className="py-3 border-0">USER ID</th>
                    <th className="py-3 border-0">PHONE NUMBER</th>
                    <th className="py-3 border-0">TOTAL COIN</th>
                    <th className="py-3 border-0">SELLER COIN</th>
                    <th className="py-3 border-0">STATUS</th>
                    <th className="py-3 border-0">ROLE</th>
                    <th className="py-3 border-0">SETTINGS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id} style={{
                        backgroundColor: "#ffffff",
                        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.02)",
                        borderRadius: "12px",
                        borderBottom: "1px solid #f8f9fa"
                      }}>
                        <td className="py-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                objectFit: "cover"
                              }}
                            />
                          ) : (
                            <div className="d-flex align-items-center justify-content-center mx-auto" style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              backgroundColor: "#3867d6",
                              color: "#ffffff",
                              fontWeight: "700",
                              fontSize: "14px"
                            }}>
                              {user.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.name}
                        </td>
                        <td className="py-3 text-muted" style={{ fontSize: "13px" }}>
                          {user.email}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.profileId}
                        </td>
                        <td className="py-3 text-muted">
                          {user.phoneNumber || "—"}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.totalCoin.toLocaleString()}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.totalSellerCoin.toLocaleString()}
                        </td>
                        <td className="py-3">
                          <span className="badge" style={{
                            backgroundColor: user.status === "Active" ? "#2ecc71" : "#ff4d4d",
                            color: "#ffffff",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: "700"
                          }}>
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 text-muted" style={{ textTransform: "capitalize", fontWeight: "600" }}>
                          {user.role}
                        </td>
                        <td className="py-3">
                          <div className="d-flex justify-content-center gap-1">
                            {/* Edit Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "6px", border: "none" }}
                              onClick={() => openEditModal(user)}
                              title="Edit User"
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            {/* Delete Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "6px", border: "none" }}
                              onClick={() => handleDelete(user.id)}
                              title="Delete User"
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* Toggle Block/Ban Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#ffa801",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "6px",
                                border: "none"
                              }}
                              onClick={() => toggleStatus(user.id)}
                              title={user.status === "Active" ? "Ban User" : "Activate User"}
                            >
                              <i className="fas fa-ban"></i>
                            </button>
                            {/* View / Device Simulator Arrow button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "6px", border: "none" }}
                              onClick={() => setViewingUser(user)}
                              title="View Device Simulator"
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
                        No User Management Data Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredUsers.length} of {filteredUsers.length} entries</span>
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
          <div className="card" style={{
            width: "100%",
            maxWidth: "600px",
            background: "#ffffff",
            borderRadius: "12px",
            boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.2)",
            color: "#2f3542"
          }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0" style={{ fontWeight: "700", color: "#2f3542" }}>
                {modalMode === "add" ? "Add User" : `Edit User: ${formData.name}`}
              </h5>
              <button type="button" className="btn-close" onClick={closeModal} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Profile ID (User ID)</label>
                    <input
                      type="text"
                      name="profileId"
                      className="form-control"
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
                      className="form-control"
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
                      className="form-control"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Coin</label>
                    <input
                      type="number"
                      name="totalCoin"
                      className="form-control"
                      value={formData.totalCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Seller Coin</label>
                    <input
                      type="number"
                      name="totalSellerCoin"
                      className="form-control"
                      value={formData.totalSellerCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <label className="form-label text-muted">Role</label>
                    <select
                      name="role"
                      className="form-select"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="user">User</option>
                      <option value="superadmin">Country Manager</option>
                      <option value="subadmin">Sub Admin</option>
                      <option value="directseller">Direct Seller</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label text-muted">Profile Image URL</label>
                    <input
                      type="text"
                      name="image"
                      className="form-control"
                      placeholder="https://example.com/avatar.jpg"
                      value={formData.image || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid #f1f2f6" }}>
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

export default UserManagementAllUsers;
