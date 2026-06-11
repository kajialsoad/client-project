import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import usePermission from "../../util/usePermission";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";

const initialForm = {
  isEnabled: true,
  minCoins: 500,
  maxCoins: 50000,
  minRecipients: 5,
  maxRecipients: 100,
  durations: [30, 60, 120], // list of durations in seconds
  adminTax: 0, // Admin Tax percentage
};

const LuckyBagSettings = () => {
  const { canEdit } = usePermission("admin/luckybag");
  const [form, setForm] = useState(initialForm);
  const [coinSlabsStr, setCoinSlabsStr] = useState("10000, 300000, 600000, 1500000, 3000000");
  const [recipientSlabsStr, setRecipientSlabsStr] = useState("10, 20, 30, 50, 70");
  const [durationSlabsStr, setDurationSlabsStr] = useState("180, 120, 60, 45, 30");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Available countdown duration options to check/uncheck
  const availableDurations = [30, 60, 120, 180, 300];

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await apiInstanceFetch.get("luckyBag/settings/get");
      if (res.status && res.data) {
        setForm({
          isEnabled: res.data.isEnabled ?? true,
          minCoins: res.data.minCoins ?? 500,
          maxCoins: res.data.maxCoins ?? 50000,
          minRecipients: res.data.minRecipients ?? 5,
          maxRecipients: res.data.maxRecipients ?? 100,
          durations: res.data.durations ?? [30, 60, 120],
          adminTax: res.data.adminTax ?? 0,
        });
        const cSlabs = res.data.coinSlabs ?? [10000, 300000, 600000, 1500000, 3000000];
        const rSlabs = res.data.recipientSlabs ?? [10, 20, 30, 50, 70];
        const dSlabs = res.data.durationSlabs ?? [180, 120, 60, 45, 30];
        setCoinSlabsStr(cSlabs.join(", "));
        setRecipientSlabsStr(rSlabs.join(", "));
        setDurationSlabsStr(dSlabs.join(", "));
      }
    } catch (error) {
      console.warn("Failed to fetch settings, using fallback initial values", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setForm((prev) => ({ ...prev, [name]: val }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleDurationChange = (duration) => {
    setForm((prev) => {
      const isSelected = prev.durations.includes(duration);
      const updatedDurations = isSelected
        ? prev.durations.filter((d) => d !== duration)
        : [...prev.durations, duration];
      return { ...prev, durations: updatedDurations.sort((a, b) => a - b) };
    });
    setErrors((prev) => ({ ...prev, durations: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    const minCoins = Number(form.minCoins);
    const maxCoins = Number(form.maxCoins);
    const minRecipients = Number(form.minRecipients);
    const maxRecipients = Number(form.maxRecipients);
    const adminTax = Number(form.adminTax);

    if (form.minCoins === "" || Number.isNaN(minCoins) || minCoins < 1) {
      nextErrors.minCoins = "Valid minimum coins is required.";
    }
    if (form.maxCoins === "" || Number.isNaN(maxCoins) || maxCoins < 1) {
      nextErrors.maxCoins = "Valid maximum coins is required.";
    }
    if (!nextErrors.minCoins && !nextErrors.maxCoins && minCoins > maxCoins) {
      nextErrors.maxCoins = "Maximum coins must be greater than or equal to minimum coins.";
    }

    if (form.minRecipients === "" || Number.isNaN(minRecipients) || minRecipients < 1) {
      nextErrors.minRecipients = "Valid minimum recipients is required.";
    }
    if (form.maxRecipients === "" || Number.isNaN(maxRecipients) || maxRecipients < 1) {
      nextErrors.maxRecipients = "Valid maximum recipients is required.";
    }
    if (!nextErrors.minRecipients && !nextErrors.maxRecipients && minRecipients > maxRecipients) {
      nextErrors.maxRecipients = "Maximum recipients must be greater than or equal to minimum recipients.";
    }

    if (form.durations.length === 0) {
      nextErrors.durations = "Select at least one duration option.";
    }

    const coinSlabs = coinSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0);
    const recipientSlabs = recipientSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0);
    const durationSlabs = durationSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0);

    if (coinSlabs.length === 0) {
      nextErrors.coinSlabs = "Enter at least one valid coin slab option.";
    }
    if (recipientSlabs.length === 0) {
      nextErrors.recipientSlabs = "Enter at least one valid user slab option.";
    }
    if (durationSlabs.length === 0) {
      nextErrors.durationSlabs = "Enter at least one valid duration slab option.";
    } else if (durationSlabs.length !== recipientSlabs.length) {
      nextErrors.durationSlabs = `The number of durations (${durationSlabs.length}) must match the number of user slabs (${recipientSlabs.length}).`;
    }

    if (form.adminTax === "" || Number.isNaN(adminTax) || adminTax < 0 || adminTax > 10) {
      nextErrors.adminTax = "Admin tax must be between 0% and 10%.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const coinSlabs = coinSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0).sort((a, b) => a - b);
    
    // Pair-sort recipientSlabs and durationSlabs together
    const rawRecipientSlabs = recipientSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0);
    const rawDurationSlabs = durationSlabsStr.split(",").map(item => Number(item.trim())).filter(num => !Number.isNaN(num) && num > 0);
    const zipped = rawRecipientSlabs.map((r, i) => ({ recipient: r, duration: rawDurationSlabs[i] }));
    zipped.sort((a, b) => a.recipient - b.recipient);
    const recipientSlabs = zipped.map(z => z.recipient);
    const durationSlabs = zipped.map(z => z.duration);

    setLoading(true);
    const payload = {
      isEnabled: form.isEnabled,
      minCoins: Number(form.minCoins),
      maxCoins: Number(form.maxCoins),
      minRecipients: Number(form.minRecipients),
      maxRecipients: Number(form.maxRecipients),
      durations: form.durations,
      coinSlabs,
      recipientSlabs,
      durationSlabs,
      adminTax: Number(form.adminTax),
    };

    try {
      const res = await apiInstanceFetch.post("luckyBag/settings/update", payload);
      if (res.status) {
        Toast("success", "Lucky Bag settings updated successfully!");
        if (res.data) {
          const cSlabs = res.data.coinSlabs ?? [];
          const rSlabs = res.data.recipientSlabs ?? [];
          const dSlabs = res.data.durationSlabs ?? [];
          setCoinSlabsStr(cSlabs.join(", "));
          setRecipientSlabsStr(rSlabs.join(", "));
          setDurationSlabsStr(dSlabs.join(", "));
        }
      } else {
        Toast("error", res.message || "Failed to update settings.");
      }
    } catch (error) {
      Toast("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Lucky Bag Settings</h3>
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
                  Lucky Bag Settings
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header pb-0 d-flex justify-content-between align-items-center">
              <h5 className="card-title text-white">Configure Settings</h5>
              <div className="d-flex align-items-center">
                <span className="text-white me-3 font-weight-bold">Feature Toggle:</span>
                <label className="switch mb-0">
                  <input
                    type="checkbox"
                    name="isEnabled"
                    checked={form.isEnabled}
                    onChange={handleChange}
                    disabled={!canEdit}
                  />
                  <span className="slider">
                    <p
                      style={{
                        fontSize: 12,
                        marginLeft: form.isEnabled ? "7px" : "35px",
                        color: form.isEnabled ? "#fff" : "#000",
                        marginTop: "6px",
                      }}
                    >
                      {form.isEnabled ? "ON" : "OFF"}
                    </p>
                  </span>
                </label>
              </div>
            </div>

            <div className="card-body">
              {loading && <div className="text-center text-white py-3">Loading settings...</div>}
              
              <form onSubmit={handleSubmit} className="mt-3">
                <div className="row">
                  {/* Min Coins Limit */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Minimum Coins Limit</label>
                    <input
                      type="number"
                      name="minCoins"
                      className="form-control"
                      value={form.minCoins}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="1"
                    />
                    {errors.minCoins && <span className="text-red">{errors.minCoins}</span>}
                  </div>

                  {/* Max Coins Limit */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Maximum Coins Limit</label>
                    <input
                      type="number"
                      name="maxCoins"
                      className="form-control"
                      value={form.maxCoins}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="1"
                    />
                    {errors.maxCoins && <span className="text-red">{errors.maxCoins}</span>}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Min Recipients */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Minimum Recipients</label>
                    <input
                      type="number"
                      name="minRecipients"
                      className="form-control"
                      value={form.minRecipients}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="1"
                    />
                    {errors.minRecipients && <span className="text-red">{errors.minRecipients}</span>}
                  </div>

                  {/* Max Recipients */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Maximum Recipients</label>
                    <input
                      type="number"
                      name="maxRecipients"
                      className="form-control"
                      value={form.maxRecipients}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="1"
                    />
                    {errors.maxRecipients && <span className="text-red">{errors.maxRecipients}</span>}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Admin Tax Percentage */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Admin Tax Percentage (%)</label>
                    <input
                      type="number"
                      name="adminTax"
                      className="form-control"
                      value={form.adminTax}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="0"
                      max="10"
                      step="0.1"
                    />
                    <small className="text-muted d-block mt-1">
                      Kip commission from total coins (Max 10%)
                    </small>
                    {errors.adminTax && <span className="text-red">{errors.adminTax}</span>}
                  </div>

                  {/* Duration Options */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white d-block">Duration Options (Seconds)</label>
                    <div className="d-flex flex-wrap gap-3 mt-2">
                      {availableDurations.map((duration) => (
                        <div key={duration} className="form-check form-check-inline text-white">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`duration-${duration}`}
                            checked={form.durations.includes(duration)}
                            onChange={() => handleDurationChange(duration)}
                            disabled={!canEdit}
                          />
                          <label className="form-check-label ms-1" htmlFor={`duration-${duration}`}>
                            {duration}s
                          </label>
                        </div>
                      ))}
                    </div>
                    {errors.durations && <span className="text-red d-block mt-1">{errors.durations}</span>}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Coin Slabs Options */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Coin Option Slabs (Comma-separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={coinSlabsStr}
                      onChange={(e) => {
                        setCoinSlabsStr(e.target.value);
                        setErrors((prev) => ({ ...prev, coinSlabs: "" }));
                      }}
                      disabled={!canEdit}
                      placeholder="e.g. 10000, 300000, 600000"
                    />
                    <small className="text-muted d-block mt-1">
                      Available coin presets shown during Lucky Bag creation
                    </small>
                    {errors.coinSlabs && <span className="text-red">{errors.coinSlabs}</span>}
                  </div>

                  {/* Recipient/User Slabs Options */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">User Option Slabs (Comma-separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={recipientSlabsStr}
                      onChange={(e) => {
                        setRecipientSlabsStr(e.target.value);
                        setErrors((prev) => ({ ...prev, recipientSlabs: "" }));
                      }}
                      disabled={!canEdit}
                      placeholder="e.g. 10, 20, 30, 50"
                    />
                    <small className="text-muted d-block mt-1">
                      Available recipient count presets shown during Lucky Bag creation
                    </small>
                    {errors.recipientSlabs && <span className="text-red">{errors.recipientSlabs}</span>}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Duration Presets mapped to User Slabs */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">User Count Durations in Seconds (Comma-separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={durationSlabsStr}
                      onChange={(e) => {
                        setDurationSlabsStr(e.target.value);
                        setErrors((prev) => ({ ...prev, durationSlabs: "" }));
                      }}
                      disabled={!canEdit}
                      placeholder="e.g. 180, 120, 60, 45, 30"
                    />
                    <small className="text-muted d-block mt-1">
                      Countdown duration (in seconds) corresponding to each User Slab preset (must have the same number of items)
                    </small>
                    {errors.durationSlabs && <span className="text-red">{errors.durationSlabs}</span>}
                  </div>
                </div>

                {canEdit && (
                  <div className="d-flex justify-content-end mt-4">
                    <button type="submit" className="btn btn-danger btn-round px-4">
                      Save Settings
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LuckyBagSettings;
