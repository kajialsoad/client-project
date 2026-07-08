import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const UserManagementCoinSeller = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    profileId: "",
    directSellerName: "",
    directSellerId: "",
    phoneNumber: "",
    totalCoin: 0,
    totalSellCoin: 0,
    dollar: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Abir Hasan",
      profileId: "CSL2241",
      directSellerName: "Habib Ullah",
      directSellerId: "DSL9910",
      phoneNumber: "+8801444333222",
      totalCoin: 500000,
      totalSellCoin: 450000,
      dollar: 120.00,
      joinedDate: "2026-05-20"
    },
    {
      id: 2,
      name: "Tarek Rahman",
      profileId: "CSL8852",
      directSellerName: "Kamal Uddin",
      directSellerId: "DSL2204",
      phoneNumber: "+8801555666777",
      totalCoin: 900000,
      totalSellCoin: 820000,
      dollar: 240.50,
      joinedDate: "2026-06-30"
    }
  ]);

  const filteredCoinSellers = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      item.directSellerName.toLowerCase().includes(s) ||
      item.directSellerId.toLowerCase().includes(s) ||
      item.phoneNumber.includes(s)
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      name: "",
      profileId: "",
      directSellerName: "",
      directSellerId: "",
      phoneNumber: "",
      totalCoin: 0,
      totalSellCoin: 0,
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
      [name]: name === "totalCoin" || name === "totalSellCoin" || name === "dollar" ? Number(value) : value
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
      Toast("success", "Coin Seller added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "Coin Seller updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Coin Seller?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Coin Seller deleted successfully!");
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
                  Coin Seller Management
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
                      User Management / Coin Seller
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
                  <h4 className="text-light m-0">COIN SELLER USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Coin Seller..."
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
                    <th>DIRECT SELLER NAME</th>
                    <th>DIRECT SELLER ID</th>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL COIN</th>
                    <th>TOTAL SELL COIN</th>
                    <th>DOLLAR</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoinSellers.length > 0 ? (
                    filteredCoinSellers.map((seller) => (
                      <tr key={seller.id}>
                        <td>{seller.name}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{seller.profileId}</td>
                        <td>{seller.directSellerName}</td>
                        <td style={{ fontWeight: "600" }}>{seller.directSellerId}</td>
                        <td>{seller.phoneNumber}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{seller.totalCoin.toLocaleString()}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{seller.totalSellCoin.toLocaleString()}</td>
                        <td className="text-success" style={{ fontWeight: "600" }}>${seller.dollar.toFixed(2)}</td>
                        <td>{seller.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(seller)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(seller.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* View / Eye button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => setViewingUser(seller)}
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
                        No Coin Seller Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredCoinSellers.length} of {filteredCoinSellers.length} entries</span>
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
                {modalMode === "add" ? "Add Coin Seller" : `Edit Coin Seller: ${formData.name}`}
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
                    <label className="form-label text-muted">Direct Seller Name</label>
                    <input
                      type="text"
                      name="directSellerName"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.directSellerName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Direct Seller ID</label>
                    <input
                      type="text"
                      name="directSellerId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.directSellerId}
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
                    <label className="form-label text-muted">Total Coin</label>
                    <input
                      type="number"
                      name="totalCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalCoin}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Sell Coin</label>
                    <input
                      type="number"
                      name="totalSellCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalSellCoin}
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

export default UserManagementCoinSeller;
