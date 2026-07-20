import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";
import {
  createSalaryRule,
  deleteSalaryRule,
  getSalaryRules,
  updateSalaryRule,
} from "../../store/salary/action";

const emptyForm = {
  levelName: "",
  target: "",
  host: "",
  agencyShare: "",
  bdShare: "",
  subAdminShare: "",
  superAdminShare: "",
  requiredHoursPerDay: "",
  liveDays: "",
  extraHoursTarget: "",
  extraDaysTarget: "",
  timeCompletionBonus: "",
  extraHoursBonus: "",
  extraDaysBonus: "",
  enabled: true,
};

const mapRuleToRow = (rule) => ({
  id: rule._id,
  levelName: rule.levelName,
  target: rule.giftTarget,
  host: rule.baseSalary,
  agencyShare: rule.agencyShare,
  bdShare: rule.bdShare,
  subAdminShare: rule.subAdminShare,
  superAdminShare: rule.countryManagerShare,
  requiredHoursPerDay: rule.requiredHoursPerDay,
  liveDays: rule.requiredDaysPerMonth,
  extraHoursTarget: rule.extraHoursTarget,
  extraDaysTarget: rule.extraDaysTarget,
  timeCompletionBonus: rule.timeCompletionBonus,
  extraHoursBonus: rule.extraHoursBonus,
  extraDaysBonus: rule.extraDaysBonus,
  enabled: rule.enabled,
  roomType: rule.roomType,
});

const SalaryTargetRules = () => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedRule, setSelectedRule] = useState(null);
  const [roomTab, setRoomTab] = useState("live");
  const [formData, setFormData] = useState(emptyForm);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const roomType = roomTab === "live" ? 0 : 1;

  const loadRules = useCallback(async () => {
    setLoading(true);
    const rules = await getSalaryRules(roomType);
    setData(rules.map(mapRuleToRow));
    setLoading(false);
  }, [roomType]);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this target rule?")) {
      return;
    }
    const ok = await deleteSalaryRule(id);
    if (ok) {
      setData((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setSelectedRule(null);
    setFormData(emptyForm);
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
      requiredHoursPerDay: rule.requiredHoursPerDay,
      liveDays: rule.liveDays,
      extraHoursTarget: rule.extraHoursTarget,
      extraDaysTarget: rule.extraDaysTarget,
      timeCompletionBonus: rule.timeCompletionBonus,
      extraHoursBonus: rule.extraHoursBonus,
      extraDaysBonus: rule.extraDaysBonus,
      enabled: rule.enabled,
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.levelName || formData.target === "" || formData.host === "") {
      Toast("error", "Please fill in all required fields.");
      return;
    }

    const payload = {
      roomType,
      levelName: formData.levelName,
      giftTarget: Number(formData.target) || 0,
      baseSalary: Number(formData.host) || 0,
      agencyShare: Number(formData.agencyShare) || 0,
      bdShare: Number(formData.bdShare) || 0,
      subAdminShare: Number(formData.subAdminShare) || 0,
      countryManagerShare: Number(formData.superAdminShare) || 0,
      requiredHoursPerDay: Number(formData.requiredHoursPerDay) || 0,
      requiredDaysPerMonth: Number(formData.liveDays) || 0,
      extraHoursTarget: Number(formData.extraHoursTarget) || 0,
      extraDaysTarget: Number(formData.extraDaysTarget) || 0,
      timeCompletionBonus: Number(formData.timeCompletionBonus) || 0,
      extraHoursBonus: Number(formData.extraHoursBonus) || 0,
      extraDaysBonus: Number(formData.extraDaysBonus) || 0,
      enabled: formData.enabled !== false,
    };

    if (modalMode === "create") {
      const created = await createSalaryRule(payload);
      if (created) {
        setData((prev) => [...prev, mapRuleToRow(created)]);
        setIsModalOpen(false);
      }
      return;
    }

    const updated = await updateSalaryRule(selectedRule.id, payload);
    if (updated) {
      setData((prev) =>
        prev.map((item) =>
          item.id === selectedRule.id ? mapRuleToRow(updated) : item
        )
      );
      setIsModalOpen(false);
    }
  };

  const filteredData = data.filter((item) =>
    item.levelName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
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

          <div className="d-flex gap-2 mb-3">
            <button
              className={`btn px-4 py-2 rounded-pill fw-bold ${roomTab === "live" ? "btn-danger" : "btn-outline-secondary text-white"}`}
              style={{ fontSize: "13px", letterSpacing: "0.5px" }}
              onClick={() => setRoomTab("live")}
            >
              <i className="fas fa-video me-2"></i>Live Room
            </button>
            <button
              className={`btn px-4 py-2 rounded-pill fw-bold ${roomTab === "voice" ? "btn-info" : "btn-outline-secondary text-white"}`}
              style={{ fontSize: "13px", letterSpacing: "0.5px" }}
              onClick={() => setRoomTab("voice")}
            >
              <i className="fas fa-microphone me-2"></i>Voice Room
            </button>
          </div>

          <div className="card" style={{ background: "#1f1f2b", border: "1px solid rgba(255, 255, 255, 0.05)", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
            <div className="card-header pb-0" style={{ background: "transparent", borderBottom: "none" }}>
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0" style={{ letterSpacing: "0.5px" }}>
                    {roomTab === "live" ? "LIVE" : "VOICE"} SALARY TARGET RULES
                  </h4>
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

            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle text-white" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                <thead>
                  <tr style={{ color: "#a4b0be", fontSize: "11px", fontWeight: "700" }}>
                    <th>LEVEL</th>
                    <th>GIFT TARGET</th>
                    <th>HOST USD</th>
                    <th>AGENCY %</th>
                    <th>BD %</th>
                    <th>SUB ADMIN %</th>
                    <th>CM %</th>
                    <th>HOURS/DAY</th>
                    <th>DAYS/MONTH</th>
                    <th>TIME BONUS</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: "12px" }}>
                  {loading ? (
                    <tr>
                      <td colSpan="12" className="text-center text-muted py-5" style={{ background: "transparent" }}>
                        Loading...
                      </td>
                    </tr>
                  ) : filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ fontWeight: "700", color: "#e4eeff" }}>{item.levelName}</td>
                        <td style={{ fontWeight: "600" }}>{Number(item.target || 0).toLocaleString()}</td>
                        <td style={{ color: "#2ecc71", fontWeight: "700" }}>{item.host} USD</td>
                        <td>{item.agencyShare}%</td>
                        <td>{item.bdShare}%</td>
                        <td>{item.subAdminShare}%</td>
                        <td>{item.superAdminShare}%</td>
                        <td>{item.requiredHoursPerDay}h</td>
                        <td>{item.liveDays} Days</td>
                        <td style={{ color: "#ffd2df", fontWeight: "600" }}>${item.timeCompletionBonus}</td>
                        <td>
                          <span className={`badge ${item.enabled ? "bg-success" : "bg-secondary"}`}>
                            {item.enabled ? "Enabled" : "Disabled"}
                          </span>
                        </td>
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
                      <td colSpan="12" className="text-center text-muted py-5" style={{ background: "transparent" }}>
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
            maxWidth: "720px",
            background: "#1f1f2b",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.45)",
            overflow: "hidden"
          }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: "transparent", padding: "16px 20px" }}>
              <h5 className="m-0 text-white" style={{ fontWeight: "700" }}>
                {modalMode === "create" ? "Create Target Rule" : "Edit Target Rule"} ({roomTab === "live" ? "Live" : "Voice"})
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body" style={{ padding: "20px", maxHeight: "80vh", overflowY: "auto" }}>
                <div className="row g-3">
                  {[
                    ["levelName", "Level Name", "text"],
                    ["target", "Gift Target", "number"],
                    ["host", "Host USD", "number"],
                    ["agencyShare", "Agency %", "number"],
                    ["bdShare", "BD %", "number"],
                    ["subAdminShare", "Sub Admin %", "number"],
                    ["superAdminShare", "Country Manager %", "number"],
                    ["requiredHoursPerDay", "Required Hours / Day", "number"],
                    ["liveDays", "Required Days / Month", "number"],
                    ["extraHoursTarget", "Extra Hours Target", "number"],
                    ["extraDaysTarget", "Extra Days Target", "number"],
                    ["timeCompletionBonus", "Time Completion Bonus $", "number"],
                    ["extraHoursBonus", "Extra Hours Bonus $", "number"],
                    ["extraDaysBonus", "Extra Days Bonus $", "number"],
                  ].map(([key, label, type]) => (
                    <div className="col-12 col-sm-6" key={key}>
                      <label className="form-label text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>{label}</label>
                      <input
                        type={type}
                        step="any"
                        className="form-control bg-dark text-white border-secondary"
                        value={formData[key]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        required={["levelName", "target", "host"].includes(key)}
                      />
                    </div>
                  ))}
                  <div className="col-12 col-sm-6 d-flex align-items-end">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={formData.enabled !== false}
                        onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                        id="ruleEnabled"
                      />
                      <label className="form-check-label text-white" htmlFor="ruleEnabled">
                        Enable Rule
                      </label>
                    </div>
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
