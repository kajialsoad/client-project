import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReferralSettings, updateReferralSettings } from "../../store/referral/action";
import { Toast } from "../../util/Toast";

const ReferralSettings = () => {
  const [settings, setSettings] = useState({
    isEnabled: true,
    milestoneRewards: [
      { count: 1, coinReward: 100, diamondReward: 0, badgeReward: "", title: "Invite 1 Friend" },
      { count: 5, coinReward: 500, diamondReward: 0, badgeReward: "", title: "Invite 5 Friends" },
      { count: 10, coinReward: 1500, diamondReward: 50, badgeReward: "VIP Supporter", title: "Invite 10 Friends + Badge" },
    ],
    dailyInviteLimit: 50,
    hourlyInviteLimit: 15,
    preventSameDevice: true,
    preventSameIp: true,
    requireMinActiveMinutes: 5,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await getReferralSettings();
      if (data) setSettings(data);
    })();
  }, []);

  const handleMilestoneChange = (index, field, value) => {
    const updated = [...(settings.milestoneRewards || [])];
    updated[index] = {
      ...updated[index],
      [field]: field === "title" || field === "badgeReward" ? value : Number(value),
    };
    setSettings((prev) => ({ ...prev, milestoneRewards: updated }));
  };

  const handleAddMilestone = () => {
    const nextCount = (settings.milestoneRewards?.length || 0) * 5 + 5;
    const newTier = {
      count: nextCount,
      coinReward: nextCount * 100,
      diamondReward: 0,
      badgeReward: "",
      title: `Invite ${nextCount} Friends`,
    };
    setSettings((prev) => ({
      ...prev,
      milestoneRewards: [...(prev.milestoneRewards || []), newTier],
    }));
  };

  const handleRemoveMilestone = (index) => {
    const updated = (settings.milestoneRewards || []).filter((_, i) => i !== index);
    setSettings((prev) => ({ ...prev, milestoneRewards: updated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await updateReferralSettings(settings);
    setSaving(false);
    if (ok) {
      Toast("success", "Settings updated successfully");
    }
  };

  return (
    <div className="main-content container-fluid" style={{ minHeight: "85vh" }}>
      <div className="page-title mb-4">
        <div className="row align-items-center">
          <div className="col-12 col-md-6">
            <h3 className="text-light mb-1" style={{ fontWeight: "700" }}>
              Reward & Anti-Spam Settings
            </h3>
            <p className="text-muted mb-0">
              Configure viral milestone tiers, coins/diamonds rewards, and spam prevention rules
            </p>
          </div>
          <div className="col-12 col-md-6 text-md-end mt-3 mt-md-0">
            <Link to="/referral-dashboard" className="btn btn-outline-light" style={{ borderRadius: "8px" }}>
              <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Module Switch */}
        <div className="card border-0 shadow-sm mb-4" style={{ backgroundColor: "#1e2235", borderRadius: "12px" }}>
          <div className="card-body p-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h5 className="text-light mb-1 font-weight-bold">Enable Share & Referral Program</h5>
                <p className="text-muted small mb-0">
                  When enabled, users will earn milestone rewards and track their invites.
                </p>
              </div>
              <div className="form-check form-switch form-switch-lg">
                <input
                  className="form-check-input"
                  type="checkbox"
                  style={{ width: "3.2rem", height: "1.7rem", cursor: "pointer" }}
                  checked={settings.isEnabled}
                  onChange={(e) => setSettings((prev) => ({ ...prev, isEnabled: e.target.checked }))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Rewards Config */}
        <div className="card border-0 shadow-sm mb-4" style={{ backgroundColor: "#1e2235", borderRadius: "12px" }}>
          <div className="card-header bg-transparent border-bottom border-secondary d-flex justify-content-between align-items-center py-3">
            <h5 className="text-light mb-0 font-weight-bold">
              <i className="bi bi-trophy text-warning me-2"></i>Milestone Reward Tiers
            </h5>
            <button type="button" className="btn btn-sm btn-outline-success" onClick={handleAddMilestone}>
              <i className="bi bi-plus-circle me-1"></i> Add Tier
            </button>
          </div>
          <div className="card-body p-4">
            {(settings.milestoneRewards || []).map((tier, idx) => (
              <div
                key={idx}
                className="p-3 mb-3 rounded"
                style={{ backgroundColor: "#141724", border: "1px solid #282d45" }}
              >
                <div className="row g-3 align-items-center">
                  <div className="col-12 col-md-3">
                    <label className="form-label text-muted small">Tier Title</label>
                    <input
                      type="text"
                      className="form-control bg-dark border-secondary text-light"
                      value={tier.title || ""}
                      onChange={(e) => handleMilestoneChange(idx, "title", e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label text-muted small">Required Invites</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control bg-dark border-secondary text-light"
                      value={tier.count || 1}
                      onChange={(e) => handleMilestoneChange(idx, "count", e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label text-muted small">Coin Reward</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control bg-dark border-secondary text-warning"
                      value={tier.coinReward || 0}
                      onChange={(e) => handleMilestoneChange(idx, "coinReward", e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label text-muted small">Diamond Reward</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control bg-dark border-secondary text-info"
                      value={tier.diamondReward || 0}
                      onChange={(e) => handleMilestoneChange(idx, "diamondReward", e.target.value)}
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label text-muted small">Badge (Optional)</label>
                    <input
                      type="text"
                      className="form-control bg-dark border-secondary text-light"
                      placeholder="e.g. VIP Supporter"
                      value={tier.badgeReward || ""}
                      onChange={(e) => handleMilestoneChange(idx, "badgeReward", e.target.value)}
                    />
                  </div>
                  <div className="col-12 col-md-1 text-md-end pt-md-4">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleRemoveMilestone(idx)}
                      title="Remove Tier"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Anti-Spam & Fraud Prevention */}
        <div className="card border-0 shadow-sm mb-4" style={{ backgroundColor: "#1e2235", borderRadius: "12px" }}>
          <div className="card-header bg-transparent border-bottom border-secondary py-3">
            <h5 className="text-light mb-0 font-weight-bold">
              <i className="bi bi-shield-lock text-info me-2"></i>Anti-Spam & Fraud Protection Rules
            </h5>
          </div>
          <div className="card-body p-4">
            <div className="row g-4">
              <div className="col-12 col-md-6">
                <label className="form-label text-light">Daily Invite Limit per User</label>
                <input
                  type="number"
                  min="1"
                  className="form-control bg-dark border-secondary text-light"
                  value={settings.dailyInviteLimit || 50}
                  onChange={(e) => setSettings((prev) => ({ ...prev, dailyInviteLimit: Number(e.target.value) }))}
                />
                <small className="text-muted">Maximum number of invitation clicks/actions allowed in 24 hours.</small>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label text-light">Hourly Invite Limit per User</label>
                <input
                  type="number"
                  min="1"
                  className="form-control bg-dark border-secondary text-light"
                  value={settings.hourlyInviteLimit || 15}
                  onChange={(e) => setSettings((prev) => ({ ...prev, hourlyInviteLimit: Number(e.target.value) }))}
                />
                <small className="text-muted">Prevents script or bot automated spamming bursts.</small>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label text-light">Minimum Live / Room Active Minutes</label>
                <input
                  type="number"
                  min="0"
                  className="form-control bg-dark border-secondary text-light"
                  value={settings.requireMinActiveMinutes || 5}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, requireMinActiveMinutes: Number(e.target.value) }))
                  }
                />
                <small className="text-muted">
                  Referred user must spend this many minutes in rooms to mark referral as 'Active'.
                </small>
              </div>

              <div className="col-12 col-md-6">
                <div className="pt-3">
                  <div className="form-check mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="checkDevice"
                      checked={settings.preventSameDevice}
                      onChange={(e) => setSettings((prev) => ({ ...prev, preventSameDevice: e.target.checked }))}
                    />
                    <label className="form-check-label text-light" htmlFor="checkDevice">
                      Block Self-Referrals from Same Physical Device
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="checkIp"
                      checked={settings.preventSameIp}
                      onChange={(e) => setSettings((prev) => ({ ...prev, preventSameIp: e.target.checked }))}
                    />
                    <label className="form-check-label text-light" htmlFor="checkIp">
                      Throttling Repeated Referrals from Identical IP Subnet
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <div className="text-end mb-5">
          <button type="submit" className="btn btn-success btn-lg px-5" disabled={saving} style={{ borderRadius: "8px" }}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Saving Settings...
              </>
            ) : (
              <>
                <i className="bi bi-check2-circle me-2"></i> Save Referral Configuration
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReferralSettings;
