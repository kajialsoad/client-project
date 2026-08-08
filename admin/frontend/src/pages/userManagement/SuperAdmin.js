import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PhoneSimulator from "../PhoneSimulator";
import {
  createManagementAccount,
  deleteManagementAccount,
  getManagementAccounts,
  updateManagementAccount,
} from "../../store/managementAccount/action";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";


const emptyForm = () => ({
  id: null,
  name: "",
  profileId: "",
  uniqueId: "",
  email: "",
  phoneNumber: "",
  country: "Bangladesh",
  city: "",
  stateProvince: "",
  zipCode: "",
  address: "",
  password: "",
  totalDollar: "0",
  totalCoin: "0",
});

const SuperAdmin = () => {
  const [search, setSearch] = useState("");
  const [roomTab, setRoomTab] = useState("live");
  const [viewingAdmin, setViewingAdmin] = useState(null);
  const [superAdmins, setSuperAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState(emptyForm());
  const [searchingUser, setSearchingUser] = useState(false);

  const handleFetchUserByUniqueId = async (idToSearch) => {
    const targetId = String(idToSearch !== undefined ? idToSearch : formData.uniqueId || "").trim();
    if (!targetId) {
      Toast("error", "Please enter App User Unique ID first");
      return;
    }
    setSearchingUser(true);
    try {
      const res = await apiInstanceFetch.get(`user/lookupByUniqueId?uniqueId=${targetId}`);
      if (res && res.status && res.data) {
        const u = res.data;
        setFormData((prev) => ({
          ...prev,
          name: u.name || prev.name,
          email: u.email || prev.email,
          phoneNumber: u.phoneNumber || prev.phoneNumber,
          country: u.country || prev.country,
          city: u.city || prev.city,
          address: u.address || prev.address,
        }));
        Toast("success", `Fetched user details for ${u.name || targetId}`);
      } else {
        Toast("error", res?.message || "User not found with this Unique ID");
      }
    } catch (err) {
      Toast("error", "Failed to fetch user details");
    } finally {
      setSearchingUser(false);
    }
  };


  const roomType = roomTab === "live" ? 0 : 1;

  const loadData = useCallback(async () => {
    setLoading(true);
    const list = await getManagementAccounts({
      roleType: "country_manager",
      roomType,
      search: search.trim() || undefined,
    });
    setSuperAdmins(list.data || []);
    setLoading(false);
  }, [roomType, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => superAdmins, [superAdmins]);

  const openAddModal = () => {
    setModalMode("add");
    setFormData(emptyForm());
    setIsModalOpen(true);
  };

  const openEditModal = (admin) => {
    setModalMode("edit");
    setFormData({
      id: admin.id || admin._id,
      name: admin.name || "",
      profileId: admin.profileId || "",
      uniqueId: admin.user?.uniqueId || admin.uniqueId || "",
      email: admin.email || "",
      phoneNumber: admin.phoneNumber || "",
      country: admin.country || "Bangladesh",
      city: admin.city || "",
      stateProvince: admin.stateProvince || "",
      zipCode: admin.zipCode || "",
      address: admin.address || "",
      password: "",
      totalDollar: String(admin.totalDollar || admin.dollar || 0),
      totalCoin: String(admin.totalSellerCoin || admin.walletCoin || 0),
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      roleType: "country_manager",
      roomType,
      name: formData.name,
      profileId: formData.profileId || undefined,
      uniqueId: formData.uniqueId?.trim() || undefined,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      country: formData.country,
      city: formData.city,
      stateProvince: formData.stateProvince,
      zipCode: formData.zipCode,
      address: formData.address,
      password: formData.password || undefined,
      dollar: Number(formData.totalDollar || 0),
      walletCoin: Number(formData.totalCoin || 0),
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
    if (!window.confirm("Are you sure you want to delete this Country Manager?")) return;
    const ok = await deleteManagementAccount(id);
    if (ok) loadData();
  };

  if (viewingAdmin) {
    return (
      <PhoneSimulator
        user={{ ...viewingAdmin, role: "superadmin", roleType: "country_manager" }}
        onBack={() => setViewingAdmin(null)}
        onUpdateUser={(u) => setViewingAdmin(u)}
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

          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-5">
                  <h4 className="text-light m-0">COUNTRY MANAGERS</h4>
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
                <div className="col-12 col-md-7 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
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
                      <th>NAME</th>
                      <th>PROFILE ID</th>
                      <th>EMAIL</th>
                      <th>PHONE</th>
                      <th>SUB ADMIN</th>
                      <th>BD</th>
                      <th>AGENCY</th>
                      <th>DOLLAR</th>
                      <th>JOINED</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length ? (
                      filtered.map((admin) => (
                        <tr key={admin.id || admin._id}>
                          <td>{admin.name}</td>
                          <td style={{ fontWeight: 700, color: "#3867d6" }}>{admin.profileId}</td>
                          <td>{admin.email || "—"}</td>
                          <td>{admin.phoneNumber || "—"}</td>
                          <td>{admin.totalSubAdmin || 0}</td>
                          <td>{admin.totalBd || 0}</td>
                          <td>{admin.totalAgency || 0}</td>
                          <td className="text-success">${Number(admin.totalDollar || admin.dollar || 0).toFixed(2)}</td>
                          <td>{admin.joinedDate}</td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#9b5de5", color: "#fff", width: 32, height: 32 }}
                                onClick={() => openEditModal(admin)}
                              >
                                <i className="fas fa-pen"></i>
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#ff4d4d", color: "#fff", width: 32, height: 32 }}
                                onClick={() => handleDelete(admin.id || admin._id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ backgroundColor: "#06d6a0", color: "#fff", width: 32, height: 32 }}
                                onClick={() => setViewingAdmin(admin)}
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
                          No Country Managers Found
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
          <div className="card text-white" style={{ width: "100%", maxWidth: 700, background: "#1f1f2b" }}>
            <div className="card-header d-flex justify-content-between">
              <h5 className="m-0">{modalMode === "add" ? "Add Country Manager" : "Edit Country Manager"}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)} />
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body row g-3">
                {[
                  ["name", "Full Name"],
                  ["profileId", "Profile ID (optional)"],
                  ["uniqueId", "App User Unique ID (My Profile icon)"],
                  ["email", "Email"],
                  ["phoneNumber", "Phone"],
                  ["country", "Country"],
                  ["city", "City"],
                  ["address", "Address"],
                  ["password", "Password"],
                  ["totalDollar", "Dollar"],
                  ["totalCoin", "Wallet Coin"],
                ].map(([key, label]) => (
                  <div className="col-sm-6" key={key}>
                    <label className="form-label text-muted">{label}</label>
                    {key === "uniqueId" ? (
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control bg-dark text-white border-secondary"
                          value={formData.uniqueId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((p) => ({ ...p, uniqueId: val }));
                          }}
                          onBlur={() => {
                            if (formData.uniqueId && formData.uniqueId.trim().length >= 4) {
                              handleFetchUserByUniqueId(formData.uniqueId);
                            }
                          }}
                          placeholder="App User Unique ID"
                          required={modalMode === "add"}
                        />
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ backgroundColor: "#3867d6", borderColor: "#3867d6" }}
                          onClick={() => handleFetchUserByUniqueId(formData.uniqueId)}
                          disabled={searchingUser}
                          title="Fetch details from database"
                        >
                          {searchingUser ? (
                            <i className="fas fa-spinner fa-spin"></i>
                          ) : (
                            <i className="fas fa-search"> Fetch</i>
                          )}
                        </button>
                      </div>
                    ) : (
                      <input
                        type={key === "password" ? "password" : "text"}
                        className="form-control bg-dark text-white border-secondary"
                        value={formData[key]}
                        onChange={(e) => setFormData((p) => ({ ...p, [key]: e.target.value }))}
                        required={
                          key === "name" ||
                          key === "phoneNumber" ||
                          (key === "uniqueId" && modalMode === "add")
                        }
                      />
                    )}
                  </div>
                ))}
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

export default SuperAdmin;
