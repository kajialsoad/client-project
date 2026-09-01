import React, { useState, useEffect, useCallback } from "react";
import { Toast } from "../util/Toast";
import { warning } from "../util/Alert";

const getApiBaseUrl = () => {
  const isDevelopment =
    process.env.NODE_ENV === "development" ||
    window.location.hostname === "localhost";
  return isDevelopment
    ? "http://localhost:5000/"
    : "https://admin.luplive.com/api/";
};

const RoomSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingId, setSettingId] = useState(null);

  const [roomLevelEnabled, setRoomLevelEnabled] = useState(true);
  const [roomRewardEnabled, setRoomRewardEnabled] = useState(true);
  const [roomRewardPercentage, setRoomRewardPercentage] = useState(20);
  const [thresholds, setThresholds] = useState([]);

  // Audio Room Seat Mode Monthly Pricing (Coins / 30 Days)
  const [seat12Coins, setSeat12Coins] = useState(5000);
  const [seat16Coins, setSeat16Coins] = useState(10000);
  const [seat20Coins, setSeat20Coins] = useState(15000);

  // For adding new level
  const [newLevel, setNewLevel] = useState("");
  const [newCoins, setNewCoins] = useState("");
  const [newMaxMembers, setNewMaxMembers] = useState("15");
  const [newMaxAdmin, setNewMaxAdmin] = useState("5");
  const [newFrame, setNewFrame] = useState("");
  const [newLevelIcon, setNewLevelIcon] = useState("");

  // For editing inline
  const [editingIndex, setEditingIndex] = useState(null);
  const [editCoins, setEditCoins] = useState("");
  const [editMaxMembers, setEditMaxMembers] = useState("");
  const [editMaxAdmin, setEditMaxAdmin] = useState("");
  const [editFrame, setEditFrame] = useState("");
  const [editLevelIcon, setEditLevelIcon] = useState("");
  const [uploadingFrame, setUploadingFrame] = useState(false);
  const [addFormError, setAddFormError] = useState("");

  const handleUploadFrame = async (file, onUploadSuccess) => {
    if (!file) return;
    try {
      setUploadingFrame(true);
      const token = sessionStorage.getItem("TOKEN");
      const key = sessionStorage.getItem("KEY") || "";
      const baseURL = getApiBaseUrl();

      const formData = new FormData();
      formData.append("frame", file);

      const res = await fetch(`${baseURL}setting/uploadRoomFrame`, {
        method: "POST",
        headers: {
          Authorization: token,
          key,
        },
        body: formData,
      });

      const data = await res.json();
      if (data.status && data.frameUrl) {
        Toast("success", "Frame image uploaded successfully!");
        onUploadSuccess(data.frameUrl);
      } else {
        Toast("error", data.message || "Upload failed");
      }
    } catch (err) {
      console.error("Frame upload error:", err);
      Toast("error", "Failed to upload frame image.");
    } finally {
      setUploadingFrame(false);
    }
  };

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const baseURL = getApiBaseUrl();
      const token = sessionStorage.getItem("TOKEN");
      const key = sessionStorage.getItem("KEY") || "";

      // Get setting ID first
      const settingRes = await fetch(`${baseURL}setting`, {
        headers: { Authorization: token, key },
      });
      const settingData = await settingRes.json();
      if (settingData.status && settingData.setting?._id) {
        setSettingId(settingData.setting._id);
      }

      // Get room settings
      const res = await fetch(`${baseURL}setting/roomSettings`, {
        headers: { Authorization: token, key },
      });
      const data = await res.json();
      if (data.status && data.roomSettings) {
        setRoomLevelEnabled(data.roomSettings.roomLevelEnabled);
        setRoomRewardEnabled(data.roomSettings.roomRewardEnabled);
        setRoomRewardPercentage(data.roomSettings.roomRewardPercentage);
        if (data.roomSettings.seat12Coins !== undefined) setSeat12Coins(data.roomSettings.seat12Coins);
        if (data.roomSettings.seat16Coins !== undefined) setSeat16Coins(data.roomSettings.seat16Coins);
        if (data.roomSettings.seat20Coins !== undefined) setSeat20Coins(data.roomSettings.seat20Coins);
        setThresholds(
          (data.roomSettings.roomLevelThresholds || []).sort(
            (a, b) => a.level - b.level
          )
        );
      }
    } catch (err) {
      console.error("Failed to fetch room settings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async () => {
    if (!settingId) {
      Toast("error", "Setting ID not found. Please refresh the page.");
      return;
    }
    try {
      setSaving(true);
      const baseURL = getApiBaseUrl();
      const token = sessionStorage.getItem("TOKEN");
      const key = sessionStorage.getItem("KEY") || "";

      const res = await fetch(`${baseURL}setting/roomSettings/${settingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
          key,
        },
        body: JSON.stringify({
          roomLevelEnabled,
          roomRewardEnabled,
          roomRewardPercentage,
          roomLevelThresholds: thresholds,
          seat12Coins: Math.max(0, Number(seat12Coins) || 0),
          seat16Coins: Math.max(0, Number(seat16Coins) || 0),
          seat20Coins: Math.max(0, Number(seat20Coins) || 0),
        }),
      });
      const data = await res.json();
      if (data.status) {
        Toast("success", "Room settings updated successfully!");
        if (data.roomSettings?.seat12Coins !== undefined) setSeat12Coins(data.roomSettings.seat12Coins);
        if (data.roomSettings?.seat16Coins !== undefined) setSeat16Coins(data.roomSettings.seat16Coins);
        if (data.roomSettings?.seat20Coins !== undefined) setSeat20Coins(data.roomSettings.seat20Coins);
        if (data.roomSettings?.roomLevelThresholds) {
          setThresholds(
            data.roomSettings.roomLevelThresholds.sort(
              (a, b) => a.level - b.level
            )
          );
        }
      } else {
        Toast("error", data.message || "Failed to update room settings");
      }
    } catch (err) {
      console.error("Save error:", err);
      Toast("error", "Failed to save settings. Check backend connection.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddLevel = () => {
    const lvl = Number(newLevel);
    const coins = Number(newCoins);
    const maxMem = Number(newMaxMembers) || 15;
    const maxAdm = Number(newMaxAdmin) || 5;

    if (!newLevel.trim() || !newCoins.trim() || !lvl || !coins) {
      setAddFormError("Level এবং Required Coins দুটোই fill করতে হবে।");
      Toast("warning", "Add Level: Level এবং Required Coins দিন।");
      return;
    }
    if (thresholds.some((t) => t.level === lvl)) {
      setAddFormError(`Level ${lvl} already exists.`);
      Toast("warning", `Level ${lvl} already exists!`);
      return;
    }

    setAddFormError("");
    setThresholds(
      [...thresholds, { level: lvl, coins, maxMembers: maxMem, maxAdmin: maxAdm, frame: newFrame, levelIcon: newLevelIcon }].sort(
        (a, b) => a.level - b.level
      )
    );
    setNewLevel("");
    setNewCoins("");
    setNewMaxMembers("15");
    setNewMaxAdmin("5");
    setNewFrame("");
    setNewLevelIcon("");
    Toast("success", `Level ${lvl} added. Save Changes চাপুন DB-তে save করতে।`);
  };

  const handleDeleteLevel = async (index) => {
    const confirmed = await warning();
    if (!confirmed) return;
    // Remove the level, then renumber the remaining ones sequentially (1,2,3,...)
    // so deleting lower levels doesn't leave gaps (e.g. old Lv.4 becomes Lv.1).
    const remaining = thresholds
      .filter((_, i) => i !== index)
      .sort((a, b) => a.coins - b.coins)
      .map((t, i) => ({ ...t, level: i + 1 }));
    setThresholds(remaining);
  };

  const startEdit = (index) => {
    setEditingIndex(index);
    setEditCoins(String(thresholds[index].coins));
    setEditMaxMembers(String(thresholds[index].maxMembers));
    setEditMaxAdmin(String(thresholds[index].maxAdmin ?? 5));
    setEditFrame(thresholds[index].frame || "");
    setEditLevelIcon(thresholds[index].levelIcon || "");
  };

  const saveEdit = (index) => {
    const updated = [...thresholds];
    updated[index] = {
      ...updated[index],
      coins: Number(editCoins) || updated[index].coins,
      maxMembers: Number(editMaxMembers) || updated[index].maxMembers,
      maxAdmin: Number(editMaxAdmin) || updated[index].maxAdmin || 5,
      frame: editFrame,
      levelIcon: editLevelIcon,
    };
    setThresholds(updated);
    setEditingIndex(null);
  };

  const cancelEdit = () => setEditingIndex(null);

  const formatNumber = (num) => {
    if (num >= 10000000) return (num / 10000000).toFixed(1) + " Cr";
    if (num >= 100000) return (num / 100000).toFixed(1) + " L";
    if (num >= 1000) return (num / 1000).toFixed(1) + " K";
    return String(num);
  };

  if (loading) {
    return (
      <div style={styles.loaderWrap}>
        <div style={styles.spinner} />
        <p style={{ color: "#aaa", marginTop: 16 }}>Loading Room Settings...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            <span style={styles.titleIcon}>🏠</span> Room Level & Reward Config
          </h2>
          <p style={styles.subtitle}>
            Manage room leveling thresholds, member limits, and reward
            percentages
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            ...styles.saveBtn,
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? "Saving..." : "💾 Save Changes"}
        </button>
      </div>

      {/* Toggle Cards */}
      <div style={styles.toggleRow}>
        <div style={styles.toggleCard}>
          <div style={styles.toggleInfo}>
            <span style={styles.toggleIcon}>📊</span>
            <div>
              <h4 style={styles.toggleTitle}>Room Level System</h4>
              <p style={styles.toggleDesc}>
                Enable level progression based on total coins spent
              </p>
            </div>
          </div>
          <label style={styles.switchLabel}>
            <input
              type="checkbox"
              checked={roomLevelEnabled}
              onChange={(e) => setRoomLevelEnabled(e.target.checked)}
              style={styles.switchInput}
            />
            <span
              style={{
                ...styles.switchSlider,
                backgroundColor: roomLevelEnabled ? "#4ade80" : "#555",
              }}
            >
              <span
                style={{
                  ...styles.switchDot,
                  transform: roomLevelEnabled
                    ? "translateX(24px)"
                    : "translateX(2px)",
                }}
              />
            </span>
          </label>
        </div>

        <div style={styles.toggleCard}>
          <div style={styles.toggleInfo}>
            <span style={styles.toggleIcon}>🎁</span>
            <div>
              <h4 style={styles.toggleTitle}>Room Reward System</h4>
              <p style={styles.toggleDesc}>
                Enable percentage-based reward for room owners
              </p>
            </div>
          </div>
          <label style={styles.switchLabel}>
            <input
              type="checkbox"
              checked={roomRewardEnabled}
              onChange={(e) => setRoomRewardEnabled(e.target.checked)}
              style={styles.switchInput}
            />
            <span
              style={{
                ...styles.switchSlider,
                backgroundColor: roomRewardEnabled ? "#4ade80" : "#555",
              }}
            >
              <span
                style={{
                  ...styles.switchDot,
                  transform: roomRewardEnabled
                    ? "translateX(24px)"
                    : "translateX(2px)",
                }}
              />
            </span>
          </label>
        </div>
      </div>

      {/* Reward Percentage */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          <span>💰</span> Reward Percentage
        </h3>
        <p style={styles.cardDesc}>
          Percentage of total room coins that the owner can claim as reward
        </p>
        <div style={styles.percentRow}>
          <input
            type="range"
            min="1"
            max="100"
            value={roomRewardPercentage}
            onChange={(e) => setRoomRewardPercentage(Number(e.target.value))}
            style={styles.rangeSlider}
          />
          <div style={styles.percentBadge}>{roomRewardPercentage}%</div>
        </div>
        <div style={styles.percentLabels}>
          <span>1%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
        <div style={styles.exampleBox}>
          <strong>Example:</strong> If room has 1,000,000 coins → Owner reward ={" "}
          {formatNumber(Math.floor((1000000 * roomRewardPercentage) / 100))}{" "}
          coins
        </div>
      </div>

      {/* Audio Room Seat Mode Monthly Pricing */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          <span>🎙️</span> Audio Room Seat Mode Pricing (Monthly / 30 Days)
        </h3>
        <p style={styles.cardDesc}>
          Configure coin cost for hosts to purchase 12, 16, and 20 seat modes for 30 days. 8 Seat mode is always free.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 16 }}>
          {/* 8 Seat Free */}
          <div style={{ background: "#272738", border: "1px solid #3a3a4d", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>8 Seat Mode</span>
              <span style={{ background: "#10b981", color: "#fff", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>FREE</span>
            </div>
            <p style={{ color: "#aaa", fontSize: 13, margin: 0 }}>Included by default for all users</p>
          </div>

          {/* 12 Seat */}
          <div style={{ background: "#272738", border: "1px solid #3a3a4d", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>12 Seat Mode</span>
              <span style={{ background: "#6366f1", color: "#fff", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Coins / Month</span>
            </div>
            <input
              type="number"
              min="0"
              value={seat12Coins}
              onChange={(e) => setSeat12Coins(e.target.value)}
              style={{ ...styles.addInput, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. 5000"
            />
          </div>

          {/* 16 Seat */}
          <div style={{ background: "#272738", border: "1px solid #3a3a4d", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>16 Seat Mode</span>
              <span style={{ background: "#8b5cf6", color: "#fff", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Coins / Month</span>
            </div>
            <input
              type="number"
              min="0"
              value={seat16Coins}
              onChange={(e) => setSeat16Coins(e.target.value)}
              style={{ ...styles.addInput, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. 10000"
            />
          </div>

          {/* 20 Seat */}
          <div style={{ background: "#272738", border: "1px solid #3a3a4d", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>20 Seat Mode</span>
              <span style={{ background: "#ec4899", color: "#fff", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Coins / Month</span>
            </div>
            <input
              type="number"
              min="0"
              value={seat20Coins}
              onChange={(e) => setSeat20Coins(e.target.value)}
              style={{ ...styles.addInput, width: "100%", boxSizing: "border-box" }}
              placeholder="e.g. 15000"
            />
          </div>
        </div>
      </div>

      {/* Level Thresholds Table */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          <span>🏆</span> Level Thresholds
        </h3>
        <p style={styles.cardDesc}>
          Configure required coins, max members, and max admins for each room level
        </p>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{ ...styles.th, width: "10%" }}>Level</th>
                <th style={{ ...styles.th, width: "24%" }}>Required Coins</th>
                <th style={{ ...styles.th, width: "15%" }}>Max Members</th>
                <th style={{ ...styles.th, width: "15%" }}>Max Admins</th>
                <th style={{ ...styles.th, width: "18%" }}>Room Frame</th>
                <th style={{ ...styles.th, width: "14%" }}>Level Icon</th>
                <th style={{ ...styles.th, width: "18%", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {thresholds.map((t, index) => (
                <tr key={index} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={styles.levelBadge}>Lv. {t.level}</span>
                  </td>
                  <td style={styles.td}>
                    {editingIndex === index ? (
                      <input
                        type="number"
                        value={editCoins}
                        onChange={(e) => setEditCoins(e.target.value)}
                        style={styles.editInput}
                      />
                    ) : (
                      <span>
                        {Number(t.coins).toLocaleString()}{" "}
                        <small style={{ color: "#888" }}>
                          ({formatNumber(t.coins)})
                        </small>
                      </span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingIndex === index ? (
                      <input
                        type="number"
                        value={editMaxMembers}
                        onChange={(e) => setEditMaxMembers(e.target.value)}
                        style={styles.editInput}
                      />
                    ) : (
                      <span>{Number(t.maxMembers).toLocaleString()}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingIndex === index ? (
                      <input
                        type="number"
                        value={editMaxAdmin}
                        onChange={(e) => setEditMaxAdmin(e.target.value)}
                        style={styles.editInput}
                      />
                    ) : (
                      <span>{Number(t.maxAdmin ?? 5).toLocaleString()}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingIndex === index ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
                        {editFrame ? (
                          <div style={{ position: "relative", display: "inline-block" }}>
                            <img src={editFrame} alt="Frame" style={{ width: 40, height: 40, objectFit: "contain", background: "#333", borderRadius: 6, border: "1px solid #4ade80" }} />
                            <button
                              onClick={() => setEditFrame("")}
                              style={{
                                position: "absolute",
                                top: -6,
                                right: -6,
                                background: "#ef4444",
                                color: "#fff",
                                border: "none",
                                borderRadius: "50%",
                                width: 16,
                                height: 16,
                                fontSize: 10,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.5)"
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "#888" }}>No Frame</span>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleUploadFrame(e.target.files[0], (url) => setEditFrame(url));
                            }
                          }}
                          style={{ fontSize: 11, color: "#aaa", maxWidth: "100%", width: "100%" }}
                        />
                      </div>
                    ) : (
                      t.frame ? (
                        <img src={t.frame} alt="Frame" style={{ width: 40, height: 40, objectFit: "contain", background: "#333", borderRadius: 6, border: "1px solid #333" }} />
                      ) : (
                        <span style={{ color: "#666", fontSize: 13 }}>No Frame</span>
                      )
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingIndex === index ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
                        {editLevelIcon ? (
                          <div style={{ position: "relative", display: "inline-block" }}>
                            <img src={editLevelIcon} alt="Icon" style={{ width: 36, height: 36, objectFit: "contain", background: "#333", borderRadius: "50%", border: "1px solid #4ade80" }} />
                            <button
                              onClick={() => setEditLevelIcon("")}
                              style={{
                                position: "absolute",
                                top: -6,
                                right: -6,
                                background: "#ef4444",
                                color: "#fff",
                                border: "none",
                                borderRadius: "50%",
                                width: 16,
                                height: 16,
                                fontSize: 10,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.5)"
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "#888" }}>No Icon</span>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleUploadFrame(e.target.files[0], (url) => setEditLevelIcon(url));
                            }
                          }}
                          style={{ fontSize: 11, color: "#aaa", maxWidth: "100%", width: "100%" }}
                        />
                      </div>
                    ) : (
                      t.levelIcon ? (
                        <img src={t.levelIcon} alt="Icon" style={{ width: 36, height: 36, objectFit: "contain", background: "#333", borderRadius: "50%", border: "1px solid #333" }} />
                      ) : (
                        <span style={{ color: "#666", fontSize: 13 }}>No Icon</span>
                      )
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: "center", whiteSpace: "nowrap" }}>
                    {editingIndex === index ? (
                      <>
                        <button
                          onClick={() => saveEdit(index)}
                          style={styles.actionBtnSave}
                        >
                          ✓
                        </button>
                        <button
                          onClick={cancelEdit}
                          style={styles.actionBtnCancel}
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(index)}
                          style={styles.actionBtnEdit}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDeleteLevel(index)}
                          style={styles.actionBtnDelete}
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add New Level Row */}
        <p style={styles.addHint}>
          নতুন level add করতে নিচের row-এ <strong>Level</strong> ও{" "}
          <strong>Required Coins</strong> fill করে <strong>+ Add Level</strong>{" "}
          চাপুন, তারপর উপরে <strong>Save Changes</strong>।
        </p>
        <div style={styles.addRow}>
          <input
            type="number"
            placeholder="Level *"
            value={newLevel}
            onChange={(e) => {
              setNewLevel(e.target.value);
              if (addFormError) setAddFormError("");
            }}
            style={{
              ...styles.addInput,
              width: 80,
              borderColor: addFormError && !newLevel.trim() ? "#f87171" : undefined,
            }}
          />
          <input
            type="number"
            placeholder="Required Coins *"
            value={newCoins}
            onChange={(e) => {
              setNewCoins(e.target.value);
              if (addFormError) setAddFormError("");
            }}
            style={{
              ...styles.addInput,
              flex: 1,
              borderColor: addFormError && !newCoins.trim() ? "#f87171" : undefined,
            }}
          />
          <input
            type="number"
            placeholder="Max Members"
            value={newMaxMembers}
            onChange={(e) => setNewMaxMembers(e.target.value)}
            style={{ ...styles.addInput, width: 120 }}
          />
          <input
            type="number"
            placeholder="Max Admins"
            value={newMaxAdmin}
            onChange={(e) => setNewMaxAdmin(e.target.value)}
            style={{ ...styles.addInput, width: 120 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#272738", padding: "6px 14px", borderRadius: 8, border: "1px solid #3a3a4d", height: 42 }}>
            <span style={{ color: "#aaa", fontSize: 13 }}>Frame:</span>
            {newFrame ? (
              <div style={{ position: "relative", display: "inline-block" }}>
                <img src={newFrame} alt="New Frame" style={{ width: 30, height: 30, objectFit: "contain", background: "#333", borderRadius: 4 }} />
                <button
                  onClick={() => setNewFrame("")}
                  style={{
                    position: "absolute",
                    top: -6,
                    right: -6,
                    background: "#ef4444",
                    color: "#fff",
                    border: "none",
                    borderRadius: "50%",
                    width: 14,
                    height: 14,
                    fontSize: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer"
                  }}
                >
                  ✕
                </button>
              </div>
            ) : null}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleUploadFrame(e.target.files[0], (url) => setNewFrame(url));
                }
              }}
              style={{ fontSize: 12, color: "#aaa", width: 160 }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#272738", padding: "6px 14px", borderRadius: 8, border: "1px solid #3a3a4d", height: 42 }}>
            <span style={{ color: "#aaa", fontSize: 13 }}>Icon:</span>
            {newLevelIcon ? (
              <div style={{ position: "relative", display: "inline-block" }}>
                <img src={newLevelIcon} alt="New Icon" style={{ width: 30, height: 30, objectFit: "contain", background: "#333", borderRadius: "50%" }} />
                <button
                  onClick={() => setNewLevelIcon("")}
                  style={{
                    position: "absolute",
                    top: -6,
                    right: -6,
                    background: "#ef4444",
                    color: "#fff",
                    border: "none",
                    borderRadius: "50%",
                    width: 14,
                    height: 14,
                    fontSize: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer"
                  }}
                >
                  ✕
                </button>
              </div>
            ) : null}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleUploadFrame(e.target.files[0], (url) => setNewLevelIcon(url));
                }
              }}
              style={{ fontSize: 12, color: "#aaa", width: 160 }}
            />
          </div>
          <button
            onClick={handleAddLevel}
            style={{
              ...styles.addBtn,
              opacity: !newLevel.trim() || !newCoins.trim() ? 0.55 : 1,
            }}
          >
            + Add Level
          </button>
        </div>
        {addFormError ? (
          <p style={styles.addFormError}>{addFormError}</p>
        ) : null}
      </div>
    </div>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = {
  container: {
    padding: "24px",
    maxWidth: "1100px",
    margin: "0 auto",
    fontFamily: "'Segoe UI', -apple-system, sans-serif",
  },
  loaderWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "60vh",
  },
  spinner: {
    width: 40,
    height: 40,
    border: "4px solid #333",
    borderTop: "4px solid #4ade80",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
    flexWrap: "wrap",
    gap: 16,
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: 700,
    margin: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  titleIcon: { fontSize: 28 },
  subtitle: { color: "#888", fontSize: 14, marginTop: 6, marginBottom: 0 },
  saveBtn: {
    background: "linear-gradient(135deg, #4ade80, #22c55e)",
    color: "#000",
    border: "none",
    padding: "12px 28px",
    borderRadius: 10,
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(74, 222, 128, 0.3)",
  },

  // Toggle row
  toggleRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: 20,
    marginBottom: 24,
  },
  toggleCard: {
    background: "#1e1e2d",
    borderRadius: 14,
    padding: "20px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #2a2a3d",
  },
  toggleInfo: { display: "flex", alignItems: "center", gap: 14 },
  toggleIcon: { fontSize: 32 },
  toggleTitle: { color: "#fff", fontSize: 16, fontWeight: 600, margin: 0 },
  toggleDesc: { color: "#888", fontSize: 12, margin: "4px 0 0" },

  // Custom switch
  switchLabel: { position: "relative", cursor: "pointer" },
  switchInput: { display: "none" },
  switchSlider: {
    display: "block",
    width: 52,
    height: 28,
    borderRadius: 14,
    transition: "background-color 0.3s",
    position: "relative",
  },
  switchDot: {
    display: "block",
    width: 22,
    height: 22,
    borderRadius: "50%",
    background: "#fff",
    position: "absolute",
    top: 3,
    transition: "transform 0.3s",
    boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
  },

  // Cards
  card: {
    background: "#1e1e2d",
    borderRadius: 14,
    padding: "24px",
    marginBottom: 24,
    border: "1px solid #2a2a3d",
  },
  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: 600,
    margin: "0 0 6px",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  cardDesc: { color: "#888", fontSize: 13, margin: "0 0 20px" },

  // Percentage
  percentRow: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  rangeSlider: {
    flex: 1,
    height: 8,
    accentColor: "#4ade80",
    cursor: "pointer",
  },
  percentBadge: {
    background: "linear-gradient(135deg, #4ade80, #22c55e)",
    color: "#000",
    fontWeight: 800,
    fontSize: 20,
    padding: "8px 20px",
    borderRadius: 10,
    minWidth: 70,
    textAlign: "center",
  },
  percentLabels: {
    display: "flex",
    justifyContent: "space-between",
    color: "#666",
    fontSize: 11,
    marginTop: 6,
    paddingRight: 90,
  },
  exampleBox: {
    background: "#272738",
    borderRadius: 8,
    padding: "12px 16px",
    marginTop: 16,
    color: "#aaa",
    fontSize: 13,
    borderLeft: "3px solid #4ade80",
  },

  // Table
  tableWrap: { overflowX: "auto", width: "100%" },
  table: {
    width: "100%",
    minWidth: 820,
    tableLayout: "fixed",
    borderCollapse: "collapse",
    fontSize: 14,
  },
  th: {
    textAlign: "left",
    padding: "12px 16px",
    color: "#888",
    fontWeight: 600,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottom: "1px solid #2a2a3d",
  },
  tr: {
    borderBottom: "1px solid #2a2a3d",
  },
  td: {
    padding: "14px 16px",
    color: "#ddd",
    wordBreak: "break-word",
    verticalAlign: "middle",
  },
  levelBadge: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    padding: "4px 14px",
    borderRadius: 20,
    fontWeight: 700,
    fontSize: 13,
  },
  editInput: {
    background: "#272738",
    border: "1px solid #4ade80",
    borderRadius: 6,
    padding: "6px 10px",
    color: "#fff",
    width: "100%",
    maxWidth: 130,
    boxSizing: "border-box",
    fontSize: 14,
    outline: "none",
  },

  // Action buttons
  actionBtnEdit: {
    background: "transparent",
    border: "1px solid #555",
    borderRadius: 6,
    padding: "4px 10px",
    cursor: "pointer",
    marginRight: 6,
    fontSize: 14,
  },
  actionBtnDelete: {
    background: "transparent",
    border: "1px solid #ef4444",
    borderRadius: 6,
    padding: "4px 10px",
    cursor: "pointer",
    fontSize: 14,
  },
  actionBtnSave: {
    background: "#4ade80",
    border: "none",
    borderRadius: 6,
    padding: "4px 12px",
    cursor: "pointer",
    marginRight: 6,
    color: "#000",
    fontWeight: 700,
    fontSize: 14,
  },
  actionBtnCancel: {
    background: "#ef4444",
    border: "none",
    borderRadius: 6,
    padding: "4px 12px",
    cursor: "pointer",
    color: "#fff",
    fontWeight: 700,
    fontSize: 14,
  },

  // Add row
  addHint: {
    margin: "12px 0 8px",
    fontSize: 13,
    color: "#94a3b8",
    lineHeight: 1.5,
  },
  addFormError: {
    margin: "8px 0 0",
    fontSize: 13,
    color: "#f87171",
  },
  addRow: {
    display: "flex",
    gap: 10,
    marginTop: 20,
    alignItems: "center",
    flexWrap: "wrap",
  },
  addInput: {
    background: "#272738",
    border: "1px solid #3a3a4d",
    borderRadius: 8,
    padding: "10px 14px",
    color: "#fff",
    fontSize: 14,
    outline: "none",
  },
  addBtn: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: 8,
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontSize: 14,
  },
};

export default RoomSettings;
