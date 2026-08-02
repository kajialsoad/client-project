import React, { useMemo, useState } from "react";
import { Toast } from "../../util/Toast";

const CATEGORIES = [
  { key: "headFrame", label: "Head Frame" },
  { key: "antiEffect", label: "Anti Effect" },
  { key: "medal", label: "Medal" },
  { key: "chatBubble", label: "Chat Bubble" },
  { key: "profileSort", label: "Profile Sort" },
];

const SEED = {
  headFrame: [
    {
      id: 1,
      name: "Neon Crown Frame",
      image:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80",
      assetType: "SVGA",
      validity: "7 Days",
    },
  ],
  antiEffect: [
    {
      id: 1,
      name: "Shield Pulse",
      image:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=80&q=80",
      assetType: "WEBP",
      validity: "30 Days",
    },
  ],
  medal: [
    {
      id: 1,
      name: "Gold Star Medal",
      image:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=80&q=80",
      assetType: "PNG",
      validity: "Lifetime",
    },
  ],
  chatBubble: [
    {
      id: 1,
      name: "Cyber Neon Bubble",
      image:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=80&q=80",
      assetType: "SVGA",
      validity: "7 Days",
    },
    {
      id: 2,
      name: "Royal Velvet Bubble",
      image:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=80&q=80",
      assetType: "WEBP",
      validity: "30 Days",
    },
  ],
  profileSort: [
    {
      id: 1,
      name: "Diamond Profile Sort",
      image:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80",
      assetType: "SVGA",
      validity: "7 Days",
    },
  ],
};

const detectFileType = (urlOrFileName) => {
  if (!urlOrFileName) return "UNKNOWN";
  const ext = String(urlOrFileName).split(".").pop().toLowerCase();
  if (ext === "svga") return "SVGA";
  if (ext === "webp") return "WEBP";
  if (ext === "webm" || ext === "mov" || ext === "mp4") return "MP4";
  if (ext === "mp3" || ext === "wav" || ext === "aac") return "AUDIO";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "gif") return "IMAGE";
  return String(ext || "FILE").toUpperCase();
};

/**
 * Country Manager Gift Store — compact UI for Phone Simulator.
 * Hub lists the 5 store sections; each section supports Create / Send / Delete.
 */
const CmGiftStorePanel = ({ onBack }) => {
  const [screen, setScreen] = useState("hub"); // hub | manage
  const [activeKey, setActiveKey] = useState("chatBubble");
  const [store, setStore] = useState(() =>
    Object.fromEntries(CATEGORIES.map((c) => [c.key, [...(SEED[c.key] || [])]]))
  );
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [uploadMode, setUploadMode] = useState("file");
  const [sendForm, setSendForm] = useState({ profileId: "", duration: 7 });
  const [newItemForm, setNewItemForm] = useState({
    name: "",
    imageUrl: "",
    fileName: "",
    assetType: "SVGA",
    validity: "7 Days",
  });

  const activeMeta = useMemo(
    () => CATEGORIES.find((c) => c.key === activeKey) || CATEGORIES[0],
    [activeKey]
  );

  const items = store[activeKey] || [];
  const filtered = items.filter((item) =>
    String(item.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openManage = (key) => {
    setActiveKey(key);
    setSearch("");
    setCreateOpen(false);
    setSendOpen(false);
    setScreen("manage");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      Toast("error", "File size exceeds 25MB limit.");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const type = detectFileType(file.name);
    setNewItemForm((prev) => ({
      ...prev,
      imageUrl: objectUrl,
      fileName: file.name,
      assetType: type,
    }));
    Toast("success", `${file.name} selected`);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newItemForm.name.trim() || !newItemForm.imageUrl) {
      Toast("error", "Name and asset are required.");
      return;
    }
    const row = {
      id: Date.now(),
      name: newItemForm.name.trim(),
      image: newItemForm.imageUrl,
      assetType: newItemForm.assetType || detectFileType(newItemForm.imageUrl),
      validity: newItemForm.validity,
    };
    setStore((prev) => ({
      ...prev,
      [activeKey]: [row, ...(prev[activeKey] || [])],
    }));
    setCreateOpen(false);
    setNewItemForm({
      name: "",
      imageUrl: "",
      fileName: "",
      assetType: "SVGA",
      validity: "7 Days",
    });
    Toast("success", `${activeMeta.label} created`);
  };

  const handleDelete = (id) => {
    if (!window.confirm(`Delete this ${activeMeta.label}?`)) return;
    setStore((prev) => ({
      ...prev,
      [activeKey]: (prev[activeKey] || []).filter((item) => item.id !== id),
    }));
    Toast("success", `${activeMeta.label} deleted`);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!sendForm.profileId.trim()) {
      Toast("error", "Enter User Profile ID");
      return;
    }
    Toast(
      "success",
      `Sent ${selectedItem?.name} to ${sendForm.profileId} for ${sendForm.duration} days`
    );
    setSendOpen(false);
    setSendForm({ profileId: "", duration: 7 });
    setSelectedItem(null);
  };

  if (screen === "hub") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="d-flex justify-content-between align-items-center">
          <span
            style={{
              fontSize: "12px",
              fontWeight: "800",
              color: "#2f3542",
              letterSpacing: "0.5px",
            }}
          >
            GIFT STORE
          </span>
          <button
            type="button"
            onClick={onBack}
            className="btn btn-sm text-primary p-0 border-0 bg-transparent"
            style={{ fontSize: "11px", fontWeight: "700" }}
          >
            <i className="fas fa-chevron-left" style={{ fontSize: "9px" }} /> Back
          </button>
        </div>
        <p style={{ margin: 0, fontSize: "10px", color: "#747d8c", fontWeight: 600 }}>
          Country Manager Gift Store — manage and send store items.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => openManage(cat.key)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: "12px",
                border: "none",
                background: "#ffffff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: "#efe6ff",
                    color: "#9b5de5",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <i className="fas fa-gift" style={{ fontSize: "12px" }} />
                </span>
                <span style={{ fontSize: "12px", fontWeight: 800, color: "#2f3542" }}>
                  {cat.label}
                </span>
              </span>
              <span style={{ fontSize: "10px", color: "#9b5de5", fontWeight: 700 }}>
                {(store[cat.key] || []).length} · Open
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div className="d-flex justify-content-between align-items-center">
        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542" }}>
          {activeMeta.label.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={() => {
            setScreen("hub");
            setCreateOpen(false);
            setSendOpen(false);
          }}
          className="btn btn-sm text-primary p-0 border-0 bg-transparent"
          style={{ fontSize: "11px", fontWeight: "700" }}
        >
          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }} /> Store
        </button>
      </div>

      <div className="d-flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${activeMeta.label}...`}
          style={{
            flex: 1,
            padding: "7px 10px",
            fontSize: "10px",
            borderRadius: "8px",
            border: "1px solid #ced4da",
          }}
        />
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setCreateOpen(true)}
          style={{
            background: "#9b5de5",
            borderColor: "#9b5de5",
            color: "#fff",
            fontWeight: 700,
            fontSize: "10px",
            borderRadius: "8px",
          }}
        >
          Create
        </button>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: "14px",
          padding: "10px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          minHeight: "220px",
        }}
      >
        {filtered.length === 0 ? (
          <div
            className="d-flex flex-column align-items-center justify-content-center text-muted"
            style={{ minHeight: "160px" }}
          >
            <i className="fas fa-gift mb-2" style={{ fontSize: "22px", opacity: 0.3 }} />
            <span style={{ fontSize: "10px", fontWeight: 600 }}>No items yet. Tap Create.</span>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                  padding: "8px",
                  borderRadius: "10px",
                  background: "#f8fafc",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "8px",
                    objectFit: "cover",
                    background: "#e2e8f0",
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/40?text=Gift";
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      color: "#2f3542",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.name}
                  </div>
                  <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: 600 }}>
                    {item.assetType} · {item.validity}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{
                    background: "#38ef7d",
                    border: "none",
                    color: "#000",
                    fontWeight: 700,
                    fontSize: "9px",
                    borderRadius: "6px",
                    padding: "3px 8px",
                  }}
                  onClick={() => {
                    setSelectedItem(item);
                    setSendOpen(true);
                  }}
                >
                  Send
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  style={{ fontSize: "9px", fontWeight: 700, borderRadius: "6px", padding: "3px 8px" }}
                  onClick={() => handleDelete(item.id)}
                >
                  Del
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {createOpen && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 40,
            display: "flex",
            alignItems: "flex-end",
            padding: "10px",
          }}
        >
          <form
            onSubmit={handleCreate}
            style={{
              width: "100%",
              background: "#fff",
              borderRadius: "16px",
              padding: "14px",
              maxHeight: "90%",
              overflowY: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong style={{ fontSize: "12px" }}>Create {activeMeta.label}</strong>
              <button
                type="button"
                className="btn-close"
                onClick={() => setCreateOpen(false)}
              />
            </div>
            <label style={{ fontSize: "9px", fontWeight: 700, color: "#747d8c" }}>Name</label>
            <input
              className="form-control form-control-sm mb-2"
              value={newItemForm.name}
              onChange={(e) => setNewItemForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={`Enter ${activeMeta.label} name...`}
              required
            />
            <div className="d-flex gap-2 mb-2">
              <button
                type="button"
                className={`btn btn-sm ${uploadMode === "file" ? "btn-primary" : "btn-outline-secondary"}`}
                style={
                  uploadMode === "file"
                    ? { background: "#9b5de5", borderColor: "#9b5de5", fontSize: "10px" }
                    : { fontSize: "10px" }
                }
                onClick={() => setUploadMode("file")}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`btn btn-sm ${uploadMode === "url" ? "btn-primary" : "btn-outline-secondary"}`}
                style={
                  uploadMode === "url"
                    ? { background: "#9b5de5", borderColor: "#9b5de5", fontSize: "10px" }
                    : { fontSize: "10px" }
                }
                onClick={() => setUploadMode("url")}
              >
                Enter URL
              </button>
            </div>
            {uploadMode === "file" ? (
              <input
                type="file"
                className="form-control form-control-sm mb-2"
                accept=".svga,.webp,.mp4,.webm,.mov,.mp3,.wav,.aac,.png,.jpg,.jpeg,.gif"
                onChange={handleFileUpload}
              />
            ) : (
              <input
                type="url"
                className="form-control form-control-sm mb-2"
                placeholder="https://example.com/asset.svga"
                value={newItemForm.imageUrl}
                onChange={(e) =>
                  setNewItemForm((p) => ({
                    ...p,
                    imageUrl: e.target.value,
                    assetType: detectFileType(e.target.value),
                  }))
                }
              />
            )}
            <label style={{ fontSize: "9px", fontWeight: 700, color: "#747d8c" }}>
              Validity
            </label>
            <select
              className="form-select form-select-sm mb-3"
              value={newItemForm.validity}
              onChange={(e) => setNewItemForm((p) => ({ ...p, validity: e.target.value }))}
            >
              <option value="7 Days">7 Days</option>
              <option value="10 Days">10 Days</option>
              <option value="30 Days">30 Days</option>
              <option value="Lifetime">Lifetime</option>
            </select>
            <div className="d-flex gap-2 justify-content-end">
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-sm"
                style={{ background: "#9b5de5", borderColor: "#9b5de5", color: "#fff" }}
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {sendOpen && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 40,
            display: "flex",
            alignItems: "flex-end",
            padding: "10px",
          }}
        >
          <form
            onSubmit={handleSend}
            style={{
              width: "100%",
              background: "#fff",
              borderRadius: "16px",
              padding: "14px",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong style={{ fontSize: "12px" }}>Send {selectedItem?.name}</strong>
              <button
                type="button"
                className="btn-close"
                onClick={() => setSendOpen(false)}
              />
            </div>
            <label style={{ fontSize: "9px", fontWeight: 700, color: "#747d8c" }}>
              User Profile ID
            </label>
            <input
              className="form-control form-control-sm mb-2"
              value={sendForm.profileId}
              onChange={(e) => setSendForm((p) => ({ ...p, profileId: e.target.value }))}
              placeholder="e.g. 10600994"
              required
            />
            <label style={{ fontSize: "9px", fontWeight: 700, color: "#747d8c" }}>
              Validity (Days)
            </label>
            <input
              type="number"
              className="form-control form-control-sm mb-3"
              value={sendForm.duration}
              onChange={(e) =>
                setSendForm((p) => ({ ...p, duration: Number(e.target.value) || 0 }))
              }
              required
            />
            <div className="d-flex gap-2 justify-content-end">
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setSendOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-sm"
                style={{ background: "#9b5de5", borderColor: "#9b5de5", color: "#fff" }}
              >
                Send to User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CmGiftStorePanel;
export { CATEGORIES as CM_GIFT_STORE_CATEGORIES };
