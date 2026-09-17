import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Toast } from "../../util/Toast";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";

const TABS = [
  { key: "headFrame", label: "Head Frame" },
  { key: "antiEffect", label: "Anti Effect" },
  { key: "medal", label: "Medal" },
  { key: "chatBubble", label: "Chat Bubble" },
  { key: "profileSort", label: "Profile Sort" },
];

const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${baseURL}${String(path).replace(/^\//, "")}`;
};

const CmGiftStorePanel = ({ onBack }) => {
  const [activeKey, setActiveKey] = useState("headFrame");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sendOpen, setSendOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [sendUniqueId, setSendUniqueId] = useState("");
  const [sendDays, setSendDays] = useState(7);
  const [sendBusy, setSendBusy] = useState(false);

  const activeTab = useMemo(
    () => TABS.find((tab) => tab.key === activeKey) || TABS[0],
    [activeKey]
  );

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiInstanceFetch.get(`giftStore/items?kind=${activeTab.key}`);
      setItems(res && res.status && Array.isArray(res.data) ? res.data : []);
    } catch {
      setItems([]);
      Toast("error", "Failed to load store catalog");
    } finally {
      setLoading(false);
    }
  }, [activeTab.key]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const filtered = items.filter((item) =>
    String(item.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openSend = (item) => {
    setSelectedItem(item);
    setSendUniqueId("");
    setSendDays(7);
    setSendOpen(true);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedItem?.id && !selectedItem?._id) return;
    const uniqueId = sendUniqueId.trim();
    if (!uniqueId) {
      Toast("error", "Enter the user Unique ID");
      return;
    }
    try {
      setSendBusy(true);
      const res = await apiInstanceFetch.post("giftStore/assign", {
        kind: activeTab.key,
        itemId: selectedItem._id || selectedItem.id,
        uniqueId,
        durationDays: Number(sendDays) || 7,
        action: "add",
      });
      if (res && res.status) {
        Toast("success", res.message || `Assigned to ${uniqueId}`);
        setSendOpen(false);
        setSelectedItem(null);
      } else {
        Toast("error", (res && res.message) || "Assign failed");
      }
    } catch {
      Toast("error", "Assign failed");
    } finally {
      setSendBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div className="d-flex justify-content-between align-items-center">
        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542" }}>
          GIFT STORE
        </span>
        <button
          type="button"
          onClick={onBack}
          className="btn btn-sm text-primary p-0 border-0 bg-transparent"
          style={{ fontSize: "12px", fontWeight: "700" }}
        >
          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
        </button>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveKey(tab.key);
              setSendOpen(false);
              setSearch("");
            }}
            className="btn btn-sm"
            style={{
              flex: "1 1 30%",
              fontSize: "10px",
              fontWeight: "700",
              borderRadius: "8px",
              backgroundColor: activeKey === tab.key ? "#9b5de5" : "#f1f2f6",
              color: activeKey === tab.key ? "#fff" : "#2f3542",
              border: "none",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        className="form-control"
        placeholder="Search catalog..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ fontSize: "11px", height: "34px", borderRadius: "8px" }}
      />

      <div
        style={{
          background: "#fff7e6",
          border: "1px solid #ffe58f",
          borderRadius: "10px",
          padding: "8px 10px",
          fontSize: "10px",
          color: "#874d00",
          lineHeight: 1.4,
        }}
      >
        Live catalog. Head Frame and Anti Effect come from the app store. Medal, Chat
        Bubble, and Profile Sort are created in Admin Gift Store. Assign with Unique ID.
      </div>

      {loading ? (
        <div className="text-center text-muted py-4" style={{ fontSize: "11px" }}>
          Loading catalog…
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-muted py-4" style={{ fontSize: "11px" }}>
          No items in {activeTab.label}. Create them from Admin → Country Manager Gift Store.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "360px", overflowY: "auto" }}>
          {filtered.map((item) => (
            <div
              key={item.id || item._id}
              className="d-flex align-items-center gap-2"
              style={{
                background: "#fff",
                borderRadius: "12px",
                padding: "10px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              }}
            >
              <img
                src={assetUrl(item.image)}
                alt=""
                style={{ width: 40, height: 40, objectFit: "contain", borderRadius: 8, background: "#f8f9fa" }}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <div className="flex-fill" style={{ minWidth: 0 }}>
                <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{item.name}</div>
                <div style={{ fontSize: "9px", color: "#747d8c" }}>
                  {item.assetType || item.type}
                  {item.coin != null ? ` · ${item.coin} coin` : ""}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                style={{ fontSize: "9px", fontWeight: "700", borderRadius: "6px" }}
                onClick={() => openSend(item)}
              >
                Assign
              </button>
            </div>
          ))}
        </div>
      )}

      {sendOpen && selectedItem && (
        <form
          onSubmit={handleSend}
          style={{
            background: "#fff",
            borderRadius: "12px",
            padding: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: "800", marginBottom: 8 }}>
            Assign {activeTab.label}: {selectedItem.name}
          </div>
          <input
            type="text"
            className="form-control mb-2"
            placeholder="User Unique ID (e.g. 880001)"
            value={sendUniqueId}
            onChange={(e) => setSendUniqueId(e.target.value)}
            style={{ fontSize: "11px", height: "34px" }}
          />
          <input
            type="number"
            className="form-control mb-2"
            min="1"
            value={sendDays}
            onChange={(e) => setSendDays(Number(e.target.value) || 7)}
            style={{ fontSize: "11px", height: "34px" }}
          />
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-secondary flex-fill"
              style={{ fontSize: "10px", fontWeight: "700" }}
              onClick={() => setSendOpen(false)}
              disabled={sendBusy}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-sm btn-primary flex-fill"
              style={{ fontSize: "10px", fontWeight: "700" }}
              disabled={sendBusy}
            >
              {sendBusy ? "Sending…" : "Assign"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CmGiftStorePanel;
