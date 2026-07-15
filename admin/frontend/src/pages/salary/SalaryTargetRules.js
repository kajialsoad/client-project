import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";

const SalaryTargetRules = () => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" or "edit"
  const [selectedRule, setSelectedRule] = useState(null);

  const [formData, setFormData] = useState({
    levelName: "",
    target: "",
    host: "",
    agencyShare: "",
    bdShare: "",
    subAdminShare: "",
    superAdminShare: "",
    extraMultiLive: "",
    validity: "",
    liveDays: ""
  });

  const [data, setData] = useState([
    {
      id: 1,
      levelName: "LV 1",
      target: 10000,
      host: 10,
      agencyShare: 30,
      bdShare: 30,
      subAdminShare: 20,
      superAdminShare: 10,
      extraMultiLive: 0.3,
      validity: 2,
      liveDays: 10
    },
    {
      id: 2,
      levelName: "LV 2",
      target: 20000,
      host: 25,
      agencyShare: 30,
      bdShare: 30,
      subAdminShare: 20,
      superAdminShare: 10,
      extraMultiLive: 0.5,
      validity: 3,
      liveDays: 12
    },
    {
      id: 3,
      levelName: "LV 3",
      target: 50000,
      host: 70,
      agencyShare: 35,
      bdShare: 30,
      subAdminShare: 25,
      superAdminShare: 10,
      extraMultiLive: 1.0,
      validity: 5,
      liveDays: 15
    }
  ]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this target rule?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Target rule deleted successfully!");
    }
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setFormData({
      levelName: "",
      target: "",
      host: "",
      agencyShare: "",
      bdShare: "",
      subAdminShare: "",
      superAdminShare: "",
      extraMultiLive: "",
      validity: "",
      liveDays: ""
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rule) => {
    setModalMode("edit");
    setSelectedRule(rule);
    setFormData({
      levelName: rule.levelName,
      target: rule.target,
      host: rule.host,
      agencyShare: rule.agencyShare,
      bdShare: rule.bdShare,
      subAdminShare: rule.subAdminShare,
      superAdminShare: rule.superAdminShare,
      extraMultiLive: rule.extraMultiLive,
      validity: rule.validity,
      liveDays: rule.liveDays
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.levelName || !formData.target || !formData.host) {
      Toast("error", "Please fill in all required fields.");
      return;
    }

    const payload = {
      levelName: formData.levelName,
      target: parseInt(formData.target) || 0,
      host: parseFloat(formData.host) || 0,
      agencyShare: parseFloat(formData.agencyShare) || 0,
      bdShare: parseFloat(formData.bdShare) || 0,
      subAdminShare: parseFloat(formData.subAdminShare) || 0,
      superAdminShare: parseFloat(formData.superAdminShare) || 0,
      extraMultiLive: parseFloat(formData.extraMultiLive) || 0,
      validity: parseInt(formData.validity) || 0,
      liveDays: parseInt(formData.liveDays) || 0
    };

    if (modalMode === "create") {
      const newRule = {
        id: Date.now(),
        ...payload
      };
      setData((prev) => [...prev, newRule]);
      Toast("success", "Target rule created successfully!");
    } else {
      setData((prev) =>
        prev.map((item) => (item.id === selectedRule.id ? { ...item, ...payload } : item))
      );
      Toast("success", "Target rule updated successfully!");
    }
    setIsModalOpen(false);
  };

  const filteredData = data.filter((item) =>
    item.levelName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff", fontWeight: "700" }}>
                  Salary Target Rules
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
                      Salary Target Rules
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Main Card */}
          <div className="card" style={{ background: "#1f1f2b", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
            <div className="card-header pb-0" style={{ background: "transparent", borderBottom: "none" }}>
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0" style={{ letterSpacing: "0.5px" }}>SALARY TARGET RULES</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border border-secondary rounded-pill" style={{ maxWidth: "320px", background: "rgba(255,255,255,0.05)" }}>
                    <input
                      type="search"
                      placeholder="Search by Level Name..."
                      className="form-control bg-none border-0 rounded-pill text-white searchBar"
                      style={{ fontSize: "13px" }}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="input-group-prepend border-0">
                      <div className="btn text-danger">
                        <i className="fas fa-search"></i>
                      </div>
                    </div>
                  </div>
                  <button className="btn btn-success px-4 rounded-pill" onClick={handleOpenCreate} style={{ fontSize: "13px", fontWeight: "600" }}>
                    Create
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle text-white" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                <thead>
                  <tr style={{ color: "#a4b0be", fontSize: "11px", fontWeight: "700" }}>
                    <th>LEVEL NAME</th>
                    <th>TARGET</th>
                    <th>HOST USD</th>
                    <th>AGENCY %</th>
                    <th>BD %</th>
                    <th>SUB ADMIN %</th>
                    <th>COUNTRY MANAGER %</th>
                    <th>EXTRA MULTI-LIVE DOLLARS</th>
                    <th>VALIDITY (DAYS)</th>
                    <th>LIVE DAYS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: "12px" }}>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ fontWeight: "700", color: "#e4eeff" }}>{item.levelName}</td>
                        <td style={{ fontWeight: "600" }}>{item.target.toLocaleString()}</td>
                        <td style={{ color: "#2ecc71", fontWeight: "700" }}>{item.host} USD</td>
                        <td>{item.agencyShare}%</td>
                        <td>{item.bdShare}%</td>
                        <td>{item.subAdminShare}%</td>
                        <td>{item.superAdminShare}%</td>
                        <td style={{ color: "#ffd2df", fontWeight: "600" }}>${item.extraMultiLive}</td>
                        <td>{item.validity} Days</td>
                        <td>{item.liveDays} Days</td>
                        <td>
                          <button
                            className="btn btn-sm btn-info me-2 rounded-circle"
                            onClick={() => handleOpenEdit(item)}
                            style={{ width: "30px", height: "30px", padding: 0 }}
                          >
                            <i className="fas fa-edit" style={{ fontSize: "12px" }}></i>
                          </button>
                          <button
                            className="btn btn-sm btn-danger rounded-circle"
                            onClick={() => handleDelete(item.id)}
                            style={{ width: "30px", height: "30px", padding: 0 }}
                          >
                            <i className="fas fa-trash-alt" style={{ fontSize: "12px" }}></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" className="text-center text-muted py-5" style={{ background: "transparent" }}>
                        No Target Rules Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Edit/Create Modal */}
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
          zIndex: 9999,
          padding: "15px"
        }}>
          <div className="card text-white" style={{
            width: "100%",
            maxWidth: "600px",
            background: "#1f1f2b",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.45)",
            overflow: "hidden"
          }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: "transparent", padding: "16px 20px" }}>
              <h5 className="m-0 text-white" style={{ fontWeight: "700" }}>
                {modalMode === "create" ? "Create Target Rule" : "Edit Target Rule"}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body" style={{ padding: "20px", maxHeight: "80vh", overflowY: "auto" }}>
                <div className="row g-3">
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Level Name</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.levelName}
                      onChange={(e) => setFormData({ ...formData, levelName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Target</label>
                    <input
                      type="number"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.target}
                      onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Host USD</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.host}
                      onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Agency %</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.agencyShare}
                      onChange={(e) => setFormData({ ...formData, agencyShare: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>BD %</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.bdShare}
                      onChange={(e) => setFormData({ ...formData, bdShare: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Sub Admin %</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.subAdminShare}
                      onChange={(e) => setFormData({ ...formData, subAdminShare: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Country Manager %</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.superAdminShare}
                      onChange={(e) => setFormData({ ...formData, superAdminShare: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Extra Multi-live Dollars</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.extraMultiLive}
                      onChange={(e) => setFormData({ ...formData, extraMultiLive: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Validity (Days)</label>
                    <input
                      type="number"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.validity}
                      onChange={(e) => setFormData({ ...formData, validity: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Live Days</label>
                    <input
                      type="number"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.liveDays}
                      onChange={(e) => setFormData({ ...formData, liveDays: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "transparent", padding: "16px 20px" }}>
                <button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setIsModalOpen(false)} style={{ fontSize: "13px", fontWeight: "600" }}>
                  Close
                </button>
                <button type="submit" className="btn px-4 rounded-pill text-white" style={{ background: "linear-gradient(135deg, #e84393 0%, #9b5de5 100%)", fontSize: "13px", fontWeight: "600", border: "none" }}>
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

export default SalaryTargetRules;
