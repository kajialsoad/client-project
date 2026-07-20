import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PhoneSimulator from "../PhoneSimulator";
import Pagination from "../Pagination";
import {
  editCoin,
  getUser,
  handleBlockUnblockSwitch,
  updateUniqueId,
} from "../../store/user/action";

const resolveRole = (user) => {
  if (user?.isHost) return "host";
  if (user?.isAgency) return "agency";
  if (user?.isCoinSeller) return "coinseller";
  return "user";
};

const mapUser = (user) => {
  const role = resolveRole(user);
  let profileId = String(user.uniqueId || "");
  if (role === "agency" && profileId && !profileId.toUpperCase().startsWith("AGE")) {
    // Keep uniqueId visible but mark role; agency code comes from linked agency when available
    profileId = profileId;
  }
  return {
    id: user._id,
    name: user.name || user.username || "-",
    email: user.email || "",
    profileId,
    phoneNumber: user.mobile || user.phoneNumber || "",
    totalCoin: Number(user.diamond || 0),
    totalSellerCoin: Number(user.rCoin || 0),
    status: user.isBlock ? "Banned" : "Active",
    role,
    roleType: role === "agency" ? "agency" : role === "host" ? "host" : role,
    image: user.image || null,
    raw: user,
  };
};

const UserManagementAllUsers = () => {
  const dispatch = useDispatch();
  const { user: users, totalUser } = useSelector((state) => state.user);
  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("ALL");
  const [activePage, setActivePage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("edit");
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
    image: null,
  });

  const loadUsers = useCallback(() => {
    dispatch(getUser(activePage, rowsPerPage, searchValue, "ALL", "ALL"));
  }, [dispatch, activePage, rowsPerPage, searchValue]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const data = (users || []).map(mapUser);

  const openEditModal = (item) => {
    setModalMode("edit");
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "totalCoin" || name === "totalSellerCoin"
          ? Number(value)
          : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.id) return;

    if (formData.profileId) {
      dispatch(
        updateUniqueId({
          userId: formData.id,
          newUniqueId: Number(formData.profileId),
        })
      );
    }

    dispatch(
      editCoin({
        userId: formData.id,
        diamond: Number(formData.totalCoin),
        rCoin: Number(formData.totalSellerCoin),
      })
    );

    closeModal();
    setTimeout(loadUsers, 500);
  };

  const toggleStatus = (id) => {
    dispatch(handleBlockUnblockSwitch(id));
    setTimeout(loadUsers, 400);
  };

  if (viewingUser) {
    return (
      <PhoneSimulator
        user={viewingUser}
        onBack={() => setViewingUser(null)}
        onUpdateUser={(updatedUser) => setViewingUser(updatedUser)}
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

          <div
            className="card"
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none",
              color: "#2f3542",
            }}
          >
            <div className="card-header pb-0 bg-transparent border-0 pt-4">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-3">
                <h4 style={{ margin: 0, fontWeight: "700", color: "#2f3542", fontSize: "18px" }}>
                  USERS
                </h4>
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
                      backgroundColor: "#ffffff",
                    }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setActivePage(1);
                        setSearchValue(search.trim() || "ALL");
                      }
                    }}
                  />
                  <button
                    className="btn text-white px-4"
                    style={{
                      height: "45px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      fontSize: "13px",
                      background: "linear-gradient(135deg, #9b5de5 0%, #f15bb5 100%)",
                      border: "none",
                    }}
                    onClick={() => {
                      setActivePage(1);
                      setSearchValue(search.trim() || "ALL");
                    }}
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>

            <div className="card-body pt-3 card-overflow">
              <table
                className="table table-hover align-middle text-center"
                style={{ borderCollapse: "separate", borderSpacing: "0 10px" }}
              >
                <thead>
                  <tr
                    style={{
                      color: "#747d8c",
                      fontSize: "11px",
                      fontWeight: "700",
                      letterSpacing: "0.5px",
                      borderBottom: "1px solid #f1f2f6",
                    }}
                  >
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
                  {data.length > 0 ? (
                    data.map((user) => (
                      <tr
                        key={user.id}
                        style={{
                          backgroundColor: "#ffffff",
                          boxShadow: "0 2px 10px rgba(0, 0, 0, 0.02)",
                          borderRadius: "12px",
                          borderBottom: "1px solid #f8f9fa",
                        }}
                      >
                        <td className="py-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center mx-auto"
                              style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                backgroundColor: "#3867d6",
                                color: "#ffffff",
                                fontWeight: "700",
                                fontSize: "14px",
                              }}
                            >
                              {(user.name || "U").substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.name}
                        </td>
                        <td className="py-3 text-muted" style={{ fontSize: "13px" }}>
                          {user.email || "—"}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {user.profileId}
                        </td>
                        <td className="py-3 text-muted">{user.phoneNumber || "—"}</td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {Number(user.totalCoin || 0).toLocaleString()}
                        </td>
                        <td className="py-3 font-weight-bold" style={{ color: "#2f3542" }}>
                          {Number(user.totalSellerCoin || 0).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <span
                            className="badge"
                            style={{
                              backgroundColor:
                                user.status === "Active" ? "#2ecc71" : "#ff4d4d",
                              color: "#ffffff",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: "700",
                            }}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td
                          className="py-3 text-muted"
                          style={{ textTransform: "capitalize", fontWeight: "600" }}
                        >
                          {user.role}
                        </td>
                        <td className="py-3">
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#9b5de5",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "6px",
                                border: "none",
                              }}
                              onClick={() => openEditModal(user)}
                              title="Edit User"
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#ffa801",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "6px",
                                border: "none",
                              }}
                              onClick={() => toggleStatus(user.id)}
                              title={user.status === "Active" ? "Ban User" : "Activate User"}
                            >
                              <i className="fas fa-ban"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{
                                backgroundColor: "#06d6a0",
                                color: "#fff",
                                width: "32px",
                                height: "32px",
                                borderRadius: "6px",
                                border: "none",
                              }}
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

              <Pagination
                activePage={activePage}
                rowsPerPage={rowsPerPage}
                userTotal={totalUser || 0}
                handlePageChange={setActivePage}
                handleRowsPerPage={(value) => {
                  setActivePage(1);
                  setRowsPerPage(value);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          style={{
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
            padding: "15px",
          }}
        >
          <div
            className="card"
            style={{
              width: "100%",
              maxWidth: "600px",
              background: "#ffffff",
              borderRadius: "12px",
              boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.2)",
              color: "#2f3542",
            }}
          >
            <div
              className="card-header d-flex justify-content-between align-items-center"
              style={{ borderBottom: "1px solid #f1f2f6" }}
            >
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
                      disabled
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Coin (Diamond)</label>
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
                    <label className="form-label text-muted">Seller Coin (rCoin)</label>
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
                    <input
                      type="text"
                      className="form-control"
                      value={formData.role}
                      disabled
                    />
                  </div>
                </div>
              </div>
              <div
                className="card-footer d-flex justify-content-end gap-2"
                style={{ borderTop: "1px solid #f1f2f6" }}
              >
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserManagementAllUsers;
