import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PhoneSimulator from "../PhoneSimulator";
import {
  createManagementAccount,
  deleteManagementAccount,
  getManagementAccounts,
  getManagementParents,
  updateManagementAccount,
} from "../../store/managementAccount/action";

const emptyForm = () => ({
  id: null,
  name: "",
  profileId: "",
  uniqueId: "",
  parentId: "",
  phoneNumber: "",
  dollar: 0,
  walletCoin: 0,
});

const DirectSeller = () => {
  const [search, setSearch] = useState("");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState(emptyForm());
  const [data, setData] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [list, parentList] = await Promise.all([
      getManagementAccounts({
        roleType: "direct_seller",
        search: search.trim() || undefined,
      }),
      getManagementParents("direct_seller", 0),
    ]);
    setData(list.data || []);
    setParents(parentList || []);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddModal = () => {
    setModalMode("add");
    setFormData(emptyForm());
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setModalMode("edit");
    setFormData({
      id: item.id || item._id,
      name: item.name || "",
      profileId: item.profileId || "",
      uniqueId: item.user?.uniqueId || item.uniqueId || "",
      parentId: item.parentId || "",
      phoneNumber: item.phoneNumber || "",
      dollar: item.dollar || 0,
      walletCoin: item.totalSellerCoin || item.walletCoin || 0,
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      roleType: "direct_seller",
      roomType: 0,
      name: formData.name,
      profileId: formData.profileId || undefined,
      uniqueId: formData.uniqueId?.trim() || undefined,
      parentId: formData.parentId,
      phoneNumber: formData.phoneNumber,
      dollar: Number(formData.dollar || 0),
      walletCoin: Number(formData.walletCoin || 0),
    };
    const result =
      modalMode === "add"
        ? await createManagementAccount(payload)
        : await updateManagementAccount(formData.id, payload);
    if (result) {
      setIsModalOpen(false);
      loadData();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this Direct Seller?")) return;
    const ok = await deleteManagementAccount(id);
    if (ok) loadData();
  };

  if (viewingUser) {
    return (
      <PhoneSimulator
        user={{ ...viewingUser, role: "directseller", roleType: "direct_seller" }}
        onBack={() => setViewingUser(null)}
        onUpdateUser={(u) => setViewingUser(u)}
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
                  Direct Seller Management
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
                      Direct Seller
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
                  <h4 className="text-light m-0">DIRECT SELLERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search..."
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
              {loading ? (
                <div className="text-center text-muted py-5">Loading...</div>
              ) : (
                <table className="table table-striped mt-2 text-center align-middle">
                  <thead>
                    <tr>
                      <th>FULL NAME</th>
                      <th>PROFILE ID</th>
                      <th>SUB ADMIN</th>
                      <th>SUB ADMIN ID</th>
                      <th>PHONE</th>
                      <th>COIN SELLERS</th>
                      <th>SELLER COIN</th>
                      <th>DOLLAR</th>
                      <th>JOINED</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.length ? (
                      data.map((item) => (
                        <tr key={item.id || item._id}>
                          <td>{item.name}</td>
                          <td style={{ fontWeight: 700, color: "#3867d6" }}>{item.profileId}</td>
                          <td>{item.subAdminName || "—"}</td>
                          <td>{item.subAdminId || "—"}</td>
                          <td>{item.phoneNumber}</td>
                          <td>{item.totalCoinSeller || 0}</td>
                          <td className="text-danger" style={{ fontWeight: 600 }}>
                            {Number(item.totalSellerCoin || 0).toLocaleString()}
                          </td>
                          <td className="text-success">${Number(item.dollar || 0).toFixed(2)}</td>
                          <td>{item.joinedDate}</td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#9b5de5", color: "#fff", width: 32, height: 32 }}
                                onClick={() => openEditModal(item)}
                              >
                                <i className="fas fa-pen"></i>
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#ff4d4d", color: "#fff", width: 32, height: 32 }}
                                onClick={() => handleDelete(item.id || item._id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#06d6a0", color: "#fff", width: 32, height: 32 }}
                                onClick={() => setViewingUser(item)}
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
                          No Direct Sellers Found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            padding: 15,
          }}
        >
          <div className="card text-white" style={{ width: "100%", maxWidth: 600, background: "#1f1f2b" }}>
            <div className="card-header d-flex justify-content-between">
              <h5 className="m-0">{modalMode === "add" ? "Add Direct Seller" : "Edit Direct Seller"}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)} />
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body row g-3">
                <div className="col-sm-6">
                  <label className="form-label text-muted">Full Name</label>
                  <input
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label text-muted">Profile ID (optional)</label>
                  <input
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.profileId}
                    onChange={(e) => setFormData((p) => ({ ...p, profileId: e.target.value }))}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-muted">
                    App User Unique ID{" "}
                    <span className="text-warning">(My Profile icon)</span>
                  </label>
                  <input
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="User uniqueId from All Users"
                    value={formData.uniqueId}
                    onChange={(e) => setFormData((p) => ({ ...p, uniqueId: e.target.value }))}
                    required={modalMode === "add"}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-muted">Parent Sub Admin</label>
                  <select
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.parentId}
                    onChange={(e) => setFormData((p) => ({ ...p, parentId: e.target.value }))}
                    required
                  >
                    <option value="">Select Sub Admin</option>
                    {parents.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.profileId}) — {p.roomType === 1 ? "Voice" : "Live"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label text-muted">Phone</label>
                  <input
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, phoneNumber: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-sm-4">
                  <label className="form-label text-muted">Wallet Coin</label>
                  <input
                    type="number"
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.walletCoin}
                    onChange={(e) => setFormData((p) => ({ ...p, walletCoin: e.target.value }))}
                  />
                </div>
                <div className="col-sm-4">
                  <label className="form-label text-muted">Dollar</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control bg-dark text-white border-secondary"
                    value={formData.dollar}
                    onChange={(e) => setFormData((p) => ({ ...p, dollar: e.target.value }))}
                  />
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>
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

export default DirectSeller;
