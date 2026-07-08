import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import PhoneSimulator from "../PhoneSimulator";

const DirectSeller = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    profileId: "",
    subAdminName: "",
    subAdminId: "",
    phoneNumber: "",
    totalCoinSeller: 0,
    totalSellerCoin: 0,
    dollar: 0,
    joinedDate: new Date().toISOString().split("T")[0]
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Habib Ullah",
      profileId: "DSL9910",
      subAdminName: "Alim Sheikh",
      subAdminId: "SUB4401",
      phoneNumber: "+8801666555444",
      totalCoinSeller: 15,
      totalSellerCoin: 1800000,
      dollar: 540.00,
      joinedDate: "2026-05-10"
    },
    {
      id: 2,
      name: "Kamal Uddin",
      profileId: "DSL2204",
      subAdminName: "Rashedul Islam",
      subAdminId: "SUB1102",
      phoneNumber: "+8801777888999",
      totalCoinSeller: 8,
      totalSellerCoin: 950000,
      dollar: 285.50,
      joinedDate: "2026-06-18"
    }
  ]);

  const filteredSellers = data.filter((item) => {
    const s = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(s) ||
      item.profileId.toLowerCase().includes(s) ||
      item.subAdminName.toLowerCase().includes(s) ||
      item.subAdminId.toLowerCase().includes(s) ||
      item.phoneNumber.includes(s)
    );
  });

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: null,
      name: "",
      profileId: "",
      subAdminName: "",
      subAdminId: "",
      phoneNumber: "",
      totalCoinSeller: 0,
      totalSellerCoin: 0,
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
      [name]: name === "totalCoinSeller" || name === "totalSellerCoin" || name === "dollar" ? Number(value) : value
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
      Toast("success", "Direct Coin Seller added successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === formData.id ? { ...formData } : item))
      );
      Toast("success", "Direct Coin Seller updated successfully!");
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Direct Coin Seller?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Direct Coin Seller deleted successfully!");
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
                  Direct Coin Seller Management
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
                      Direct Coin Seller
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
                  <h4 className="text-light m-0">DIRECT COIN SELLER USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search Direct Coin Seller..."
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
                    <th>SUB ADMIN NAME</th>
                    <th>SUB ADMIN ID</th>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL COIN SELLER</th>
                    <th>TOTAL SELLER COIN</th>
                    <th>DOLLAR</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSellers.length > 0 ? (
                    filteredSellers.map((seller) => (
                      <tr key={seller.id}>
                        <td>{seller.name}</td>
                        <td style={{ fontWeight: "700", color: "#3867d6" }}>{seller.profileId}</td>
                        <td>{seller.subAdminName}</td>
                        <td style={{ fontWeight: "600" }}>{seller.subAdminId}</td>
                        <td>{seller.phoneNumber}</td>
                        <td>{seller.totalCoinSeller}</td>
                        <td className="text-danger" style={{ fontWeight: "600" }}>{seller.totalSellerCoin.toLocaleString()}</td>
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
                        No Direct Coin Seller Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="d-flex justify-content-between align-items-center mt-3 text-muted" style={{ fontSize: "12px" }}>
                <span>Showing 1 to {filteredSellers.length} of {filteredSellers.length} entries</span>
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
                {modalMode === "add" ? "Add Direct Coin Seller" : `Edit Direct Coin Seller: ${formData.name}`}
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
                    <label className="form-label text-muted">Sub Admin Name</label>
                    <input
                      type="text"
                      name="subAdminName"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.subAdminName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Sub Admin ID</label>
                    <input
                      type="text"
                      name="subAdminId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.subAdminId}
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
                    <label className="form-label text-muted">Total Coin Seller</label>
                    <input
                      type="number"
                      name="totalCoinSeller"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalCoinSeller}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label text-muted">Total Seller Coin</label>
                    <input
                      type="number"
                      name="totalSellerCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalSellerCoin}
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

export default DirectSeller;
