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
});

const BD = () => {
  const [search, setSearch] = useState("");
  const [roomTab, setRoomTab] = useState("live");
  const [viewingUser, setViewingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState(emptyForm());
  const [data, setData] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const loadData = useCallback(async () => {
    setLoading(true);
    const [list, parentList] = await Promise.all([
      getManagementAccounts({
        roleType: "bd",
        roomType,
        search: search.trim() || undefined,
      }),
      getManagementParents("bd", roomType),
    ]);
    setData(list.data || []);
    setParents(parentList || []);
    setLoading(false);
  }, [roomType, search]);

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
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      roleType: "bd",
      roomType,
      name: formData.name,
      profileId: formData.profileId || undefined,
      uniqueId: formData.uniqueId?.trim() || undefined,
      parentId: formData.parentId,
      phoneNumber: formData.phoneNumber,
      dollar: Number(formData.dollar || 0),
    };
    if (modalMode === "add") {
      const created = await createManagementAccount(payload);
      if (created) {
        setIsModalOpen(false);
        loadData();
      }
    } else {
      const updated = await updateManagementAccount(formData.id, payload);
      if (updated) {
        setIsModalOpen(false);
        loadData();
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this BD?")) return;
    const ok = await deleteManagementAccount(id);
    if (ok) loadData();
  };

  if (viewingUser) {
    return (
      <PhoneSimulator
        user={{ ...viewingUser, role: "bd", roleType: "bd" }}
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
                  BD Management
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
                      BD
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
                  <h4 className="text-light m-0">BD USERS</h4>
                  <div className="btn-group mt-2">
                    <button
                      className={`btn btn-sm ${roomTab === "live" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setRoomTab("live")}
                    >
                      Live
                    </button>
                    <button
                      className={`btn btn-sm ${roomTab === "voice" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setRoomTab("voice")}
                    >
                      Voice
                    </button>
                  </div>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search BD..."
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
                      <th>SUB ADMIN NAME</th>
                      <th>SUB ADMIN ID</th>
                      <th>PHONE NUMBER</th>
                      <th>TOTAL AGENCY</th>
                      <th>TOTAL AGENCY COIN</th>
                      <th>DOLLAR</th>
                      <th>JOINED DATE</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.length > 0 ? (
                      data.map((bd) => (
                        <tr key={bd.id || bd._id}>
                          <td>{bd.name}</td>
                          <td style={{ fontWeight: "700", color: "#3867d6" }}>{bd.profileId}</td>
                          <td>{bd.subAdminName || "—"}</td>
                          <td style={{ fontWeight: "600" }}>{bd.subAdminId || "—"}</td>
                          <td>{bd.phoneNumber}</td>
                          <td>{bd.totalAgency || 0}</td>
                          <td className="text-danger" style={{ fontWeight: "600" }}>
                            {Number(bd.totalAgencyCoin || 0).toLocaleString()}
                          </td>
                          <td className="text-success" style={{ fontWeight: "600" }}>
                            ${Number(bd.dollar || 0).toFixed(2)}
                          </td>
                          <td>{bd.joinedDate}</td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                                onClick={() => openEditModal(bd)}
                              >
                                <i className="fas fa-pen"></i>
                              </button>
                              <button
                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                                onClick={() => handleDelete(bd.id || bd._id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                              <button
                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                                onClick={() => setViewingUser(bd)}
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
                          No BD Users Found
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
            className="card text-white"
            style={{
              width: "100%",
              maxWidth: "600px",
              background: "#1f1f2b",
              borderRadius: "8px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="m-0 text-white">
                {modalMode === "add" ? "Add BD" : `Edit BD: ${formData.name}`}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)} />
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Full Name</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Profile ID (optional)</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.profileId}
                      onChange={(e) => setFormData((p) => ({ ...p, profileId: e.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-muted">
                      App User Unique ID{" "}
                      <span className="text-warning">(required for My Profile BD icon)</span>
                    </label>
                    <input
                      type="text"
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
                          {p.name} ({p.profileId})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Phone Number</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData((p) => ({ ...p, phoneNumber: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Dollar ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.dollar}
                      onChange={(e) => setFormData((p) => ({ ...p, dollar: e.target.value }))}
                    />
                  </div>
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

export default BD;
