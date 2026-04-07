import React, { useMemo, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";

// Automatically detect environment
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
const API_BASE = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";
const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: sessionStorage.getItem("TOKEN"),
  key: "BS67Rfb0Tf",
});

const Staff = () => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("Create");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", roleId: "" });
  const [saving, setSaving] = useState(false);

  // Staff list from API
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Roles from API (for dropdown)
  const [rolesOptions, setRolesOptions] = useState([]);

  // ── Fetch all active roles for dropdown ──────────────────────
  const fetchRoles = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}accessRole/all`, { headers: getHeaders() });
      const data = await res.json();
      if (data.status) {
        // Only show active roles in dropdown
        setRolesOptions(data.roles.filter((r) => r.isActive));
      }
    } catch (err) {
      console.error("fetchRoles error:", err);
    }
  }, []);

  // ── Fetch all staff ───────────────────────────────────────────
  const fetchStaff = useCallback(async (searchQuery = "") => {
    setLoading(true);
    try {
      const params = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : "";
      const res = await fetch(`${API_BASE}staff/all${params}`, { headers: getHeaders() });
      const data = await res.json();
      if (data.status) setStaffList(data.staff);
    } catch (err) {
      console.error("fetchStaff error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
    fetchRoles();
  }, [fetchStaff, fetchRoles]);

  // ── Client-side filter ────────────────────────────────────────
  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staffList;
    return staffList.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
    );
  }, [staffList, search]);

  // ── Toggle Status via API ─────────────────────────────────────
  const toggleStatus = async (id) => {
    // Optimistic update
    setStaffList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item))
    );
    try {
      const res = await fetch(`${API_BASE}staff/${id}/status`, {
        method: "PATCH",
        headers: getHeaders(),
      });
      const data = await res.json();
      if (!data.status) {
        // Revert on failure
        setStaffList((prev) =>
          prev.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item))
        );
        window.alert(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error("toggleStatus error:", err);
    }
  };

  // ── Open Modal ────────────────────────────────────────────────
  const handleAction = (type, staff) => {
    if (type === "New Staff") {
      setModalType("Create");
      setEditingId(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        roleId: rolesOptions.length > 0 ? rolesOptions[0].id : "",
      });
      setIsModalOpen(true);
    } else if (type === "Edit") {
      setModalType("Edit");
      setEditingId(staff.id);
      setFormData({
        name: staff.name,
        email: staff.email,
        password: "",
        roleId: staff.roleId || (rolesOptions.length > 0 ? rolesOptions[0].id : ""),
      });
      setIsModalOpen(true);
    } else if (type === "Delete") {
      handleDelete(staff);
    }
  };

  // ── Delete Staff ──────────────────────────────────────────────
  const handleDelete = async (staff) => {
    if (!window.confirm(`Delete staff "${staff.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API_BASE}staff/${staff.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.status) {
        setStaffList((prev) => prev.filter((s) => s.id !== staff.id));
        window.alert("Staff deleted successfully");
      } else {
        window.alert(data.message || "Failed to delete staff");
      }
    } catch (err) {
      window.alert("Network error: " + err.message);
    }
  };

  // ── Save Staff (Create or Update) ─────────────────────────────
  const handleSave = async () => {
    if (!formData.name.trim()) { window.alert("Name is required"); return; }
    if (!formData.email.trim()) { window.alert("Email is required"); return; }
    if (modalType === "Create" && !formData.password.trim()) { window.alert("Password is required"); return; }
    if (!formData.roleId) { window.alert("Please select a role"); return; }

    setSaving(true);
    try {
      const body = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.roleId,
        ...(formData.password.trim() && { password: formData.password.trim() }),
      };

      const url = modalType === "Edit" ? `${API_BASE}staff/${editingId}` : `${API_BASE}staff/create`;
      const method = modalType === "Edit" ? "PUT" : "POST";

      const res = await fetch(url, { method, headers: getHeaders(), body: JSON.stringify(body) });
      const data = await res.json();

      if (data.status) {
        window.alert(`Staff ${modalType === "Edit" ? "updated" : "created"} successfully!`);
        setIsModalOpen(false);
        fetchStaff(); // Refresh list
      } else {
        window.alert(data.message || "Error saving staff");
      }
    } catch (err) {
      window.alert("Network error: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-light">Staff</h3>
          </div>
          <div className="col-12 col-md-6 order-md-2 order-first">
            <nav
              aria-label="breadcrumb"
              className="breadcrumb-header float-start float-lg-end"
            >
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard" className="text-danger">
                    Dashboard
                  </Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Staff
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="card-header">
        <div className="row my-3">
          <div className="col-md-4 d-flex align-items-center mb-3 mb-md-0">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleAction("New Staff", null)}
            >
              <AddIcon /> New
            </button>
          </div>

          <div className="col-md-8">
            <div className="input-group mb-3 border rounded-pill">
              <span className="input-group-text border-0 bg-transparent">
                <i className="fas fa-search text-danger" />
              </span>
              <input
                type="search"
                placeholder="Search by name or email..."
                className="form-control bg-none border-0 rounded-pill"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card-body card-overflow pt-0">
        <div className="table-responsive">
          <table className="table table-striped text-center mt-3">
            <thead>
              <tr>
                <th>No.</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Updated</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-muted py-4">Loading...</td>
                </tr>
              ) : filteredStaff.map((item, index) => (
                <tr key={item.id}>
                  <td className="align-middle">{index + 1}</td>
                  <td className="align-middle">{item.name}</td>
                  <td className="align-middle">{item.email}</td>
                  <td className="align-middle">{item.role}</td>
                  <td className="align-middle">{item.created}</td>
                  <td className="align-middle">{item.updated}</td>
                  <td className="align-middle">
                    <div className="form-check form-switch d-flex justify-content-center">
                      <input
                        className="form-check-input cursor-pointer"
                        type="checkbox"
                        checked={item.isActive}
                        onChange={() => toggleStatus(item.id)}
                      />
                    </div>
                  </td>
                  <td className="align-middle">
                    <button
                      type="button"
                      className="btn btn-sm btn-info me-2 text-white"
                      onClick={() => handleAction("Edit", item)}
                    >
                      <EditIcon fontSize="small" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleAction("Delete", item)}
                    >
                      <DeleteForeverIcon fontSize="small" />
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && filteredStaff.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-muted py-4">No staff found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: "#1e1e2d", borderRadius: "12px", width: "450px", maxWidth: "90%", margin: "0 auto" }}>
              <div className="modal-header border-0 pb-0 mt-3 mx-3 position-relative">
                <h4 className="modal-title text-white fw-bold" style={{ fontSize: "20px" }}>{modalType} Staff</h4>
                <button
                  type="button"
                  className="btn-close btn-close-white rounded-circle position-absolute"
                  style={{ top: "-10px", right: "-10px", backgroundColor: "#323248", opacity: 0.8, padding: "8px" }}
                  onClick={() => setIsModalOpen(false)}
                />
              </div>
              <div className="modal-body mx-3 mt-4 mb-3">
                {/* Name */}
                <div className="form-group mb-4 position-relative">
                  <label className="text-muted position-absolute" style={{ top: "-8px", left: "15px", fontSize: "12px", backgroundColor: "#1e1e2d", padding: "0 5px", zIndex: 1, color: "#e84393" }}>Name</label>
                  <input
                    type="text"
                    className="form-control text-light"
                    style={{ backgroundColor: "transparent", border: "1px solid #e84393", borderRadius: "8px", padding: "12px 15px", fontSize: "15px", outline: "none", boxShadow: "none" }}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                {/* Email */}
                <div className="form-group mb-4 position-relative">
                  <label className="text-muted position-absolute" style={{ top: "-8px", left: "15px", fontSize: "12px", backgroundColor: "#1e1e2d", padding: "0 5px", zIndex: 1 }}>Email</label>
                  <input
                    type="email"
                    className="form-control text-light"
                    style={{ backgroundColor: "transparent", border: "1px solid #323248", borderRadius: "8px", padding: "12px 15px", fontSize: "15px", outline: "none", boxShadow: "none" }}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                {/* Password */}
                <div className="form-group mb-4 position-relative">
                  <label className="text-muted position-absolute" style={{ top: "-8px", left: "15px", fontSize: "12px", backgroundColor: "#1e1e2d", padding: "0 5px", zIndex: 1 }}>
                    Password{modalType === "Edit" && <span style={{ fontSize: "10px", color: "#9a9cab" }}> (leave blank to keep unchanged)</span>}
                  </label>
                  <input
                    type="password"
                    className="form-control text-light"
                    style={{ backgroundColor: "transparent", border: "1px solid #323248", borderRadius: "8px", padding: "12px 15px", fontSize: "15px", outline: "none", boxShadow: "none" }}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <div style={{ position: "absolute", right: "15px", top: "14px" }}>
                    <i className="fas fa-eye" style={{ color: "#86c1ed", opacity: 0.6 }}></i>
                  </div>
                </div>

                {/* Role Dropdown — loaded from AccessRole API */}
                <div className="form-group mb-5 position-relative">
                  <label className="text-muted position-absolute" style={{ top: "-8px", left: "15px", fontSize: "12px", backgroundColor: "#1e1e2d", padding: "0 5px", zIndex: 1 }}>Role</label>
                  <select
                    className="form-control text-light"
                    style={{ backgroundColor: "transparent", border: "1px solid #323248", borderRadius: "8px", padding: "12px 15px", fontSize: "15px", appearance: "none", outline: "none", boxShadow: "none", cursor: "pointer" }}
                    value={formData.roleId}
                    onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                  >
                    <option value="" style={{ backgroundColor: "#1e1e2d" }}>— Select Role —</option>
                    {rolesOptions.map((opt) => (
                      <option key={opt.id} value={opt.id} style={{ backgroundColor: "#1e1e2d", padding: "10px" }}>{opt.name}</option>
                    ))}
                  </select>
                  <div style={{ position: "absolute", right: "15px", top: "18px", borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #9a9cab", pointerEvents: "none" }}></div>
                </div>

                {/* Buttons */}
                <div className="d-flex justify-content-center gap-3 mt-2">
                  <button
                    className="btn fw-bold px-4 py-2"
                    style={{ backgroundColor: "transparent", color: "#a2a2b3", border: "1px solid #323248", borderRadius: "8px", fontSize: "14px", letterSpacing: "0.5px" }}
                    onClick={() => setIsModalOpen(false)}
                    disabled={saving}
                  >
                    CANCEL
                  </button>
                  <button
                    className="btn fw-bold px-4 py-2"
                    style={{ backgroundColor: "#e84393", color: "white", borderRadius: "8px", fontSize: "14px", letterSpacing: "0.5px" }}
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : modalType === "Edit" ? "UPDATE STAFF" : "CREATE STAFF"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Staff;
