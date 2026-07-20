import React, { useMemo, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";

const getApiBaseUrl = () => {
  const isDevelopment =
    process.env.NODE_ENV === "development" ||
    window.location.hostname === "localhost";

  return isDevelopment
    ? "http://localhost:5000/"
    : "https://admin.luplive.com/api/";
};

const moduleGroups = [
  { group: "Dashboard", modules: [{ name: "Dashboard", path: "admin/dashboard" }] },
  { group: "Banner", modules: [{ name: "Banner", path: "admin/banner" }] },
  { group: "Broadcast Banner", modules: [{ name: "Broadcast Gift", path: "admin/broadcastgift" }, { name: "Broadcast Game", path: "admin/broadcastgame" }] },
  { group: "Users", modules: [{ name: "Real", path: "admin/user" }, { name: "Fake", path: "admin/fakeUser" }, { name: "Live", path: "admin/liveuser" }] },
  { group: "User Management", modules: [
    { name: "All Users", path: "admin/user" },
    { name: "Host", path: "admin/host" },
    { name: "Agency", path: "admin/agency" },
    { name: "BD", path: "admin/bd" },
    { name: "Direct Seller", path: "admin/directSeller" },
    { name: "Coin Seller", path: "admin/coinSeller" },
    { name: "Sub Admin", path: "admin/subAdmin" },
    { name: "Country Manager", path: "admin/superAdmin" },
    { name: "Master Admin", path: "admin/masterAdmin" },
  ] },
  { group: "Salary", modules: [{ name: "Salary Management", path: "admin/salary" }] },
  { group: "Agency", modules: [{ name: "Agency", path: "admin/agency" }, { name: "Agency History", path: "admin/agencyHistory" }, { name: "Agency Redeem", path: "admin/agencyRedeemRequest" }] },
  { group: "Host Request", modules: [{ name: "Host Request", path: "admin/hostRequest" }] },
  { group: "Coin Seller", modules: [{ name: "Coin Seller", path: "admin/coinSeller" }] },
  { group: "User Redeem", modules: [{ name: "User Redeem", path: "admin/userRedeemRequest" }] },
  { group: "Plan", modules: [{ name: "Plan", path: "admin/mainPlan" }] },
  { group: "Badges", modules: [{ name: "Badges", path: "admin/badge" }] },
  { group: "Tags", modules: [{ name: "Tags", path: "admin/tags" }] },
  { group: "Plan History", modules: [{ name: "Plan History", path: "admin/planHistory" }] },
  { group: "Game", modules: [{ name: "Game", path: "admin/game" }] },
  { group: "Game History", modules: [{ name: "Game History", path: "admin/gameHistory" }] },
  { group: "Gift", modules: [{ name: "Category", path: "admin/giftCategory" }, { name: "Gift", path: "admin/gift" }, { name: "Lucky Gift Coin", path: "admin/luckyGiftCoin" }, { name: "Lucky Gift Coin Slab", path: "admin/luckyGiftCoinSlab" }] },
  { group: "Lucky Bag", modules: [{ name: "Lucky Bag", path: "admin/luckybag" }] },
  { group: "Reaction", modules: [{ name: "Reaction", path: "admin/reaction" }] },
  { group: "Store", modules: [{ name: "Entry Effect", path: "admin/entryEffect" }, { name: "Avatar Frame", path: "admin/avatarFrame" }] },
  { group: "Theme", modules: [{ name: "Theme", path: "admin/theme" }] },
  { group: "Song", modules: [{ name: "Song", path: "admin/song" }] },
  { group: "Hashtag", modules: [{ name: "Hashtag", path: "admin/hashtag" }] },
  { group: "Level", modules: [{ name: "Level", path: "admin/level" }] },
  { group: "Relation", modules: [{ name: "CP Manage", path: "admin/couple" }, { name: "Friend Manage", path: "admin/friend" }] },
  { group: "Post", modules: [{ name: "Post", path: "admin/mainPost" }] },
  { group: "Video", modules: [{ name: "Video", path: "admin/mainVideo" }] },
  { group: "Reported User", modules: [{ name: "Reported User", path: "admin/reportedUser" }] },
  { group: "Complain Request", modules: [{ name: "Complain Request", path: "admin/complainRequest" }] },
  { group: "Google Ad", modules: [{ name: "Google Ad", path: "admin/advertisement" }] },
  { group: "Access Roles", modules: [{ name: "Access Roles", path: "admin/accessRoles" }] },
  { group: "Staff", modules: [{ name: "Staff", path: "admin/staff" }] },
  { group: "Audit History", modules: [{ name: "Audit History", path: "admin/auditHistory" }] },
  { group: "Setting", modules: [{ name: "Setting", path: "admin/setting" }] },
  { group: "Room Config", modules: [{ name: "Room Config", path: "admin/roomSettings" }] },
  { group: "Profile", modules: [{ name: "Profile", path: "admin/adminProfile" }] },
];

const CreateRoleModal = ({ onClose, isEdit = false, roleData = null }) => {
  const [permissions, setPermissions] = useState(roleData?.permissions || {});
  const [roleName, setRoleName] = useState(roleData?.name || "");

  const handleCheckboxChange = (modulePath, action, checked) => {
    setPermissions(prev => {
      const modPerms = prev[modulePath] || { List: false, Create: false, Edit: false, Delete: false };
      let newModPerms = { ...modPerms };

      if (action === 'All') {
        newModPerms = { List: checked, Create: checked, Edit: checked, Delete: checked };
      } else {
        newModPerms[action] = checked;
      }
      return { ...prev, [modulePath]: newModPerms };
    });
  };

  const handleGrantAllSection = (group, checked) => {
    setPermissions(prev => {
      const newPerms = { ...prev };
      group.modules.forEach(mod => {
        newPerms[mod.path] = { List: checked, Create: checked, Edit: checked, Delete: checked };
      });
      return newPerms;
    });
  };

  const isModuleAllChecked = (modulePath) => {
    const modPerms = permissions[modulePath];
    return modPerms && modPerms.List && modPerms.Create && modPerms.Edit && modPerms.Delete;
  };

  const isSectionAllChecked = (group) => {
    return group.modules.every(mod => isModuleAllChecked(mod.path));
  };

  const totalModulesWithAccess = Object.values(permissions).filter(p => p.List || p.Create || p.Edit || p.Delete).length;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: '#1e1e2d', borderRadius: '12px' }}>
          <div className="modal-header border-0 pb-0 mt-2 mx-2">
            <h4 className="modal-title text-white">
              {isEdit ? "Edit Role" : "Create Role"}
            </h4>
            <button
              type="button"
              className="btn-close btn-close-white align-self-start mt-1"
              onClick={onClose}
            />
          </div>
          <div className="modal-body mx-2 mb-2">
            <p className="text-muted mb-4" style={{ fontSize: '15px' }}>
              This role has access to {totalModulesWithAccess} module{totalModulesWithAccess !== 1 && 's'} with various permission levels.
            </p>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Role Name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="form-control text-light border-0 fw-semibold"
                style={{ backgroundColor: 'transparent', borderBottom: '1px solid #e84393 !important', borderRadius: 0, paddingLeft: 0, paddingRight: 0, fontSize: '18px' }}
              />
              <div style={{ height: '1px', backgroundColor: '#323248', marginTop: '2px' }}>
                <div style={{ height: '2px', backgroundColor: '#e84393', width: '35%', transition: 'width 0.3s ease' }}></div>
              </div>
            </div>

            <div className="d-flex flex-column gap-4" style={{ maxHeight: '55vh', overflowY: 'auto', overflowX: 'hidden', paddingRight: '5px' }}>
              {moduleGroups.map((group, gIdx) => (
                <div key={gIdx}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="text-white mb-0 fw-bold">{group.group}</h6>
                    <div className="d-flex align-items-center">
                      <span className="text-muted me-2" style={{ fontSize: '13px' }}>Grant all in section</span>
                      <input 
                        type="checkbox" 
                        style={{ accentColor: '#e84393', width: '16px', height: '16px', cursor: 'pointer' }}
                        checked={isSectionAllChecked(group)}
                        onChange={(e) => handleGrantAllSection(group, e.target.checked)}
                      />
                    </div>
                  </div>

                  <div className="rounded-3" style={{ backgroundColor: '#252536', overflow: 'hidden' }}>
                    <div className="table-responsive" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <table className="table table-borderless text-light mb-0 text-center" style={{ backgroundColor: 'transparent', width: '100%', minWidth: '650px' }}>
                        <thead style={{ backgroundColor: '#2c2c40', color: '#a2a2b3', fontSize: '13px', whiteSpace: 'nowrap' }}>
                          <tr>
                            <th className="text-start fw-normal" style={{ padding: '12px 15px', minWidth: '200px' }}>Module</th>
                            <th className="fw-normal" style={{ padding: '12px 10px', minWidth: '80px' }}>All</th>
                            <th className="fw-normal" style={{ padding: '12px 10px', minWidth: '80px' }}>List</th>
                            <th className="fw-normal" style={{ padding: '12px 10px', minWidth: '80px' }}>Create</th>
                            <th className="fw-normal" style={{ padding: '12px 10px', minWidth: '80px' }}>Edit</th>
                            <th className="fw-normal" style={{ padding: '12px 10px', minWidth: '80px' }}>Delete</th>
                          </tr>
                        </thead>
                        <tbody style={{ fontSize: '13px', whiteSpace: 'nowrap' }}>
                          {group.modules.map((mod, mIdx) => {
                            const modPerms = permissions[mod.path] || { List: false, Create: false, Edit: false, Delete: false };
                            const isAll = modPerms.List && modPerms.Create && modPerms.Edit && modPerms.Delete;
                            const hasAnyPerm = modPerms.List || modPerms.Create || modPerms.Edit || modPerms.Delete;
                            
                            return (
                              <tr key={mIdx} style={{ position: 'relative', borderBottom: mIdx !== group.modules.length - 1 ? '1px solid #323248' : 'none' }}>
                                <td className="text-start" style={{ padding: '12px 15px', minWidth: '150px' }}>
                                  <div className="fw-semibold text-white">{mod.name}</div>
                                  <div className="text-muted" style={{ fontSize: '11px' }}>{mod.path}</div>
                                </td>
                                <td className="align-middle" style={{ padding: '12px 10px' }}>
                                  <input 
                                    type="checkbox" 
                                    style={{ accentColor: '#e84393', width: '16px', height: '16px', cursor: 'pointer' }}
                                    checked={isAll}
                                    onChange={(e) => handleCheckboxChange(mod.path, 'All', e.target.checked)}
                                  />
                                </td>
                                <td className="align-middle" style={{ padding: '12px 10px' }}>
                                  <input 
                                    type="checkbox" 
                                    style={{ accentColor: '#a2b0c9', width: '16px', height: '16px', cursor: 'pointer' }}
                                    checked={modPerms.List}
                                    onChange={(e) => handleCheckboxChange(mod.path, 'List', e.target.checked)}
                                  />
                                </td>
                                <td className="align-middle" style={{ padding: '12px 10px' }}>
                                  <input 
                                    type="checkbox" 
                                    style={{ accentColor: '#c0c6d3', width: '16px', height: '16px', cursor: 'pointer' }}
                                    checked={modPerms.Create}
                                    onChange={(e) => handleCheckboxChange(mod.path, 'Create', e.target.checked)}
                                  />
                                </td>
                                <td className="align-middle" style={{ padding: '12px 10px' }}>
                                  <input 
                                    type="checkbox" 
                                    style={{ accentColor: '#f39c12', width: '16px', height: '16px', cursor: 'pointer' }}
                                    checked={modPerms.Edit}
                                    onChange={(e) => handleCheckboxChange(mod.path, 'Edit', e.target.checked)}
                                  />
                                </td>
                                <td className="align-middle" style={{ padding: '12px 10px' }}>
                                  <input 
                                    type="checkbox" 
                                    style={{ accentColor: '#e84393', width: '16px', height: '16px', cursor: 'pointer' }}
                                    checked={modPerms.Delete}
                                    onChange={(e) => handleCheckboxChange(mod.path, 'Delete', e.target.checked)}
                                  />
                                </td>
                                {hasAnyPerm && (
                                  <div style={{ position: 'absolute', bottom: -1, left: '10px', right: 0, height: '2px', backgroundColor: '#e84393', zIndex: 2 }}></div>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 d-flex justify-content-end gap-2">
              <button className="btn text-muted" onClick={onClose}>CANCEL</button>
              <button 
                className="btn fw-semibold px-4" 
                style={{ backgroundColor: '#e84393', color: 'white' }}
                onClick={async () => {
                  if (!roleName.trim() || roleName.trim().length < 2) {
                    window.alert("Role name must be at least 2 characters");
                    return;
                  }
                  try {
                    const baseURL = getApiBaseUrl();
                    const url = isEdit
                      ? `accessRole/${roleData.id}`
                      : "accessRole/create";
                    const method = isEdit ? "PUT" : "POST";
                    const res = await fetch(
                      `${baseURL}${url}`,
                      {
                        method,
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: sessionStorage.getItem("TOKEN"),
                          key: "BS67Rfb0Tf",
                        },
                        body: JSON.stringify({ name: roleName.trim(), permissions }),
                      }
                    );
                    const data = await res.json();
                    if (data.status) {
                      window.alert(`Role ${isEdit ? "updated" : "created"} successfully!`);
                      onClose(true); // pass true = refresh needed
                    } else {
                      window.alert(data.message || "Error saving role");
                    }
                  } catch (err) {
                    window.alert("Network error: " + err.message);
                  }
                }}
              >
                {isEdit ? "UPDATE ROLE" : "CREATE ROLE"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AccessRoles = () => {
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState(null);

  const modulePermissions = useMemo(
    () => [
      { module: "admin/dashboard", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/banner", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/broadcastgift", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/broadcastgame", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/user", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/fakeUser", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/liveuser", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/host", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/bd", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/directSeller", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/subAdmin", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/superAdmin", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/masterAdmin", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/salary", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/agency", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/agencyHistory", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/agencyRedeemRequest", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/hostRequest", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/coinSeller", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/userRedeemRequest", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/mainPlan", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/planHistory", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/game", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/gameHistory", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/giftCategory", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/gift", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/luckyGiftCoin", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/luckyGiftCoinSlab", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/luckybag", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/reaction", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/entryEffect", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/avatarFrame", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/theme", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/song", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/hashtag", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/level", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/couple", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/friend", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/mainPost", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/mainVideo", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/reportedUser", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/complainRequest", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/advertisement", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/accessRoles", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/staff", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/auditHistory", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/setting", actions: ["List", "Create", "Edit", "Delete"] },
      { module: "admin/adminProfile", actions: ["List", "Create", "Edit", "Delete"] },
    ],
    []
  );

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRoles = useCallback(async (searchQuery = "") => {
    setLoading(true);
    try {
      const baseURL = getApiBaseUrl();
      const params = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : "";
      const res = await fetch(
        `${baseURL}accessRole/all${params}`,
        {
          headers: {
            Authorization: sessionStorage.getItem("TOKEN"),
            key: "BS67Rfb0Tf",
          },
        }
      );
      const data = await res.json();
      if (data.status) setRoles(data.roles);
    } catch (err) {
      console.error("fetchRoles error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const filteredRoles = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return roles;
    return roles.filter((item) => item.name.toLowerCase().includes(query));
  }, [roles, search]);

  const toggleStatus = async (id) => {
    // Optimistic UI update
    setRoles((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item
      )
    );
    try {
      const res = await fetch(
        `https://admin.luplive.com/api/accessRole/${id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: sessionStorage.getItem("TOKEN"),
            key: "BS67Rfb0Tf",
          },
        }
      );
      const data = await res.json();
      if (!data.status) {
        // Revert on failure
        setRoles((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, isActive: !item.isActive } : item
          )
        );
        window.alert(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error("toggleStatus error:", err);
    }
  };

  const handleAction = async (type, role) => {
    if (type === "Delete") {
      if (!window.confirm(`Delete role "${role.name}"? This cannot be undone.`)) return;
      try {
        const res = await fetch(
          `https://admin.luplive.com/api/accessRole/${role.id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: sessionStorage.getItem("TOKEN"),
              key: "BS67Rfb0Tf",
            },
          }
        );
        const data = await res.json();
        if (data.status) {
          setRoles((prev) => prev.filter((r) => r.id !== role.id));
          window.alert("Role deleted successfully");
        } else {
          window.alert(data.message || "Failed to delete role");
        }
      } catch (err) {
        window.alert("Network error: " + err.message);
      }
    }
  };

  const openRoleDetails = async (role) => {
    const baseURL = getApiBaseUrl();
    
    try {
      const res = await fetch(
        `${baseURL}accessRole/${role.id}`,
        {
          headers: {
            Authorization: sessionStorage.getItem("TOKEN"),
            key: "BS67Rfb0Tf",
          },
        }
      );
      const data = await res.json();
      if (data.status) {
        setSelectedRole(data.role);
      } else {
        window.alert(data.message || "Failed to load role details");
      }
    } catch (err) {
      window.alert("Network error: " + err.message);
    }
  };
  const closeRoleDetails = () => setSelectedRole(null);

  const handleEditRole = async (role) => {
    const baseURL = getApiBaseUrl();
    
    try {
      const res = await fetch(
        `${baseURL}accessRole/${role.id}`,
        {
          headers: {
            Authorization: sessionStorage.getItem("TOKEN"),
            key: "BS67Rfb0Tf",
          },
        }
      );
      const data = await res.json();
      if (data.status) {
        setRoleToEdit({ ...data.role });
        setIsEditModalOpen(true);
      } else {
        window.alert(data.message || "Failed to load role");
      }
    } catch (err) {
      window.alert("Network error: " + err.message);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-light">Access Roles</h3>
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
                  Access Roles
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
              onClick={() => setIsCreateModalOpen(true)}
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
                placeholder="Search by role name..."
                className="form-control bg-none border-0 rounded-pill"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card-body card-overflow pt-0">
        <table className="table table-striped text-center mt-3">
          <thead>
            <tr>
              <th>No.</th>
              <th>Name</th>
              <th>Created</th>
              <th>Updated</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredRoles.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.name}</td>
                <td>{item.created}</td>
                <td>{item.updated}</td>
                <td>
                  <div className="form-check form-switch d-flex justify-content-center">
                    <input
                      className="form-check-input cursor-pointer"
                      type="checkbox"
                      checked={item.isActive}
                      onChange={() => toggleStatus(item.id)}
                    />
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary me-2"
                    onClick={() => openRoleDetails(item)}
                  >
                    <VisibilityIcon fontSize="small" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-info me-2 text-white"
                    onClick={() => handleEditRole(item)}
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

            {filteredRoles.length === 0 && (
              <tr>
                <td colSpan="6">No roles found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedRole && (() => {
        const perms = selectedRole.permissions || {};
        // Build list of modules with at least one true permission
        const activeModules = Object.entries(perms)
          .map(([modulePath, actions]) => ({
            module: modulePath,
            activeActions: ['List','Create','Edit','Delete'].filter(a => actions[a] === true),
          }))
          .filter(m => m.activeActions.length > 0);

        const badgeColor = (action) => {
          if (action === 'List') return '#a2b0c9';
          if (action === 'Create') return '#00b894';
          if (action === 'Edit') return '#f39c12';
          if (action === 'Delete') return '#e84393';
          return '#ccc';
        };

        return (
          <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
            <div className="modal-dialog modal-dialog-scrollable modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ backgroundColor: '#1e1e2d', borderRadius: '12px' }}>
                <div className="modal-header border-0 pb-0 mt-2 mx-2">
                  <h4 className="modal-title text-white">
                    {selectedRole.name}<br/>Permissions
                  </h4>
                  <button
                    type="button"
                    className="btn-close btn-close-white align-self-start mt-1"
                    onClick={closeRoleDetails}
                  />
                </div>
                <div className="modal-body mx-2 mb-2">
                  <p className="text-muted mb-4" style={{ fontSize: '15px' }}>
                    This role has access to{' '}
                    <span style={{ color: '#e84393', fontWeight: 600 }}>{activeModules.length}</span>{' '}
                    module{activeModules.length !== 1 ? 's' : ''} with specific permission levels.
                  </p>

                  {activeModules.length === 0 ? (
                    <div className="text-center text-muted py-4">
                      <i className="fas fa-lock mb-2" style={{ fontSize: '24px' }}></i>
                      <p>No permissions assigned to this role.</p>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {activeModules.map((item) => (
                        <div
                          key={item.module}
                          className="rounded-4 p-3"
                          style={{ border: '1px solid #323248', backgroundColor: 'transparent' }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="fw-semibold text-white" style={{ fontSize: '14px' }}>{item.module}</span>
                            <span className="badge rounded-pill border" style={{ borderColor: '#6c5ce7', color: '#a29bfe', backgroundColor: 'transparent', padding: '4px 10px', fontWeight: 'normal', fontSize: '12px' }}>
                              {item.activeActions.length} action(s)
                            </span>
                          </div>
                          <div className="d-flex flex-wrap gap-2">
                            {item.activeActions.map((action) => (
                              <span
                                key={`${item.module}-${action}`}
                                className="badge rounded-pill"
                                style={{
                                  border: `1px solid ${badgeColor(action)}`,
                                  color: badgeColor(action),
                                  backgroundColor: 'transparent',
                                  padding: '5px 13px',
                                  fontWeight: 'normal',
                                  fontSize: '12px'
                                }}
                              >
                                {action}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {isCreateModalOpen && <CreateRoleModal onClose={(refresh) => { setIsCreateModalOpen(false); if (refresh) fetchRoles(); }} />}
      
      {isEditModalOpen && (
        <CreateRoleModal 
          onClose={(refresh) => { 
            setIsEditModalOpen(false); 
            setRoleToEdit(null); 
            if (refresh) fetchRoles();
          }} 
          isEdit={true} 
          roleData={roleToEdit} 
        />
      )}
    </>
  );
};

export default AccessRoles;
