import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Toast } from "../../util/Toast";
import { apiInstanceFetch } from "../../util/api";
import { resolveMediaUrl } from "../../util/Config";
import noImage from "../../assets/images/noImage.png";

const KIND_META = {
  headFrame: {
    title: "Head Frame",
    heading: "Gift Store: Head Frame",
    breadcrumb: "Gift Store / Head Frame",
    tableTitle: "GIFT STORE : HEAD FRAME",
    searchPlaceholder: "Search Head Frame...",
    empty: "No Head Frames found.",
    assetLabel: "Frame Asset (SVGA / WebP / MP4 / Image)",
    sendTitle: (name) => `Send ${name || "Head Frame"}`,
  },
  antiEffect: {
    title: "Anti Effect",
    heading: "Gift Store: Anti Effect",
    breadcrumb: "Gift Store / Anti Effect",
    tableTitle: "GIFT STORE : ANTI-EFFECT",
    searchPlaceholder: "Search Anti Effect...",
    empty: "No Anti Effects found.",
    assetLabel: "Effect Asset (SVGA / WebP / MP4 / Image)",
    sendTitle: (name) => `Send ${name || "Anti Effect"}`,
  },
  medal: {
    title: "Medal",
    heading: "Gift Store: Medal",
    breadcrumb: "Gift Store / Medal",
    tableTitle: "GIFT STORE : MEDAL",
    searchPlaceholder: "Search Medal...",
    empty: "No Medals found.",
    assetLabel: "Medal Asset (SVGA / WebP / Image)",
    sendTitle: (name) => `Send ${name || "Medal"}`,
  },
  chatBubble: {
    title: "Chat Bubble",
    heading: "Gift Store: Chat Bubble",
    breadcrumb: "Gift Store / Chat Bubble",
    tableTitle: "GIFT STORE : CHAT BUBBLE",
    searchPlaceholder: "Search Chat Bubble...",
    empty: "No Chat Bubbles found.",
    assetLabel: "Bubble Asset (SVGA / WebP / Image)",
    sendTitle: (name) => `Send ${name || "Chat Bubble"}`,
  },
  profileSort: {
    title: "Profile Sort",
    heading: "Gift Store: Profile Sort",
    breadcrumb: "Gift Store / Profile Sort",
    tableTitle: "GIFT STORE : PROFILE SORT",
    searchPlaceholder: "Search Profile Sort...",
    empty: "No Profile Sorts found.",
    assetLabel: "Sort Asset (SVGA / WebP / Image)",
    sendTitle: (name) => `Send ${name || "Profile Sort"}`,
  },
};

const detectFileType = (urlOrFileName) => {
  if (!urlOrFileName) return "UNKNOWN";
  const ext = String(urlOrFileName).split(".").pop().toLowerCase();
  if (ext === "svga") return "SVGA ANIMATION";
  if (ext === "webp") return "ANIMATED WEBP";
  if (ext === "webm" || ext === "mov" || ext === "mp4") return "ALPHA VIDEO";
  if (ext === "mp3" || ext === "wav" || ext === "aac") return "AUDIO";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "gif") return "IMAGE";
  return ext.toUpperCase();
};

const assetSrc = (path) => {
  if (!path) return noImage;
  if (path.startsWith("blob:")) return path;
  return resolveMediaUrl(path) || noImage;
};

const assetPreviewSrc = (item) => {
  const imagePath = item?.image || "";
  const thumbPath = item?.thumbnail || "";
  const imageType = detectFileType(imagePath);
  const thumbType = detectFileType(thumbPath);

  if (imageType === "SVGA") {
    if (thumbPath && thumbType !== "SVGA") {
      return assetSrc(thumbPath);
    }
    return noImage;
  }

  return assetSrc(imagePath || thumbPath);
};

const GiftStoreKindPage = ({ kind }) => {
  const meta = KIND_META[kind] || KIND_META.headFrame;
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [uploadMode, setUploadMode] = useState("file");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);

  const [sendForm, setSendForm] = useState({
    profileId: "",
    duration: 7,
  });

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    imageUrl: "",
    fileName: "",
    assetType: "SVGA",
    validity: "7 Days",
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiInstanceFetch.get(`giftStore/items?kind=${kind}`);
      setData(res && res.status && Array.isArray(res.data) ? res.data : []);
    } catch {
      setData([]);
      Toast("error", `Failed to load ${meta.title} catalog`);
    } finally {
      setLoading(false);
    }
  }, [kind, meta.title]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      Toast("error", "File size exceeds 25MB limit.");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUploadFile(file);
    setNewItemForm((prev) => ({
      ...prev,
      imageUrl: objectUrl,
      fileName: file.name,
      assetType: detectFileType(file.name),
    }));
    Toast("success", `${file.name} selected`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete this ${meta.title}?`)) return;
    try {
      const res = await apiInstanceFetch.delete(`giftStore/items/${id}?kind=${kind}`);
      if (res && res.status) {
        Toast("success", `${meta.title} deleted`);
        loadItems();
      } else {
        Toast("error", res?.message || "Delete failed");
      }
    } catch {
      Toast("error", "Delete failed");
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newItemForm.name || (!uploadFile && !newItemForm.imageUrl)) {
      Toast("error", "Please add a name and asset.");
      return;
    }
    setSaving(true);
    try {
      let res;
      if (uploadMode === "file" && uploadFile) {
        const formData = new FormData();
        formData.append("kind", kind);
        formData.append("name", newItemForm.name);
        formData.append("validity", newItemForm.validity);
        formData.append("diamond", "0");
        formData.append("image", uploadFile);
        res = await axios.post("giftStore/items", formData);
        res = res.data;
      } else {
        res = await apiInstanceFetch.post("giftStore/items", {
          kind,
          name: newItemForm.name,
          validity: newItemForm.validity,
          diamond: 0,
          imageUrl: newItemForm.imageUrl,
        });
      }
      if (res && res.status) {
        Toast("success", `${meta.title} created`);
        setIsCreateModalOpen(false);
        setUploadFile(null);
        setNewItemForm({ name: "", imageUrl: "", fileName: "", assetType: "SVGA", validity: "7 Days" });
        loadItems();
      } else {
        Toast("error", res?.message || "Create failed");
      }
    } catch (err) {
      Toast("error", err?.response?.data?.message || "Create failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!sendForm.profileId) {
      Toast("error", "Please enter User Unique ID.");
      return;
    }
    setSaving(true);
    try {
      const res = await apiInstanceFetch.post("giftStore/assign", {
        kind,
        itemId: selectedItem?._id || selectedItem?.id,
        uniqueId: sendForm.profileId.trim(),
        durationDays: Number(sendForm.duration) || 7,
        action: "add",
      });
      if (res && res.status) {
        Toast("success", res.message || `Sent to ${sendForm.profileId}`);
        setIsSendModalOpen(false);
        setSendForm({ profileId: "", duration: 7 });
        setSelectedItem(null);
      } else {
        Toast("error", res?.message || "Send failed");
      }
    } catch {
      Toast("error", "Send failed");
    } finally {
      setSaving(false);
    }
  };

  const filteredData = useMemo(
    () =>
      data.filter((item) =>
        String(item.name || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [data, search]
  );

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  {meta.heading}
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
                      {meta.breadcrumb}
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none",
              color: "#2f3542",
            }}
          >
            <div className="card-header pb-0 bg-transparent border-0 pt-4">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-3">
                <h4 style={{ margin: 0, fontWeight: "700", color: "#2f3542", fontSize: "16px", textTransform: "uppercase" }}>
                  {meta.tableTitle}
                </h4>
                <div className="d-flex gap-2 align-items-center w-100" style={{ maxWidth: "400px" }}>
                  <input
                    type="text"
                    placeholder={meta.searchPlaceholder}
                    className="form-control"
                    style={{ height: "40px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button
                    className="btn btn-success px-4"
                    style={{ height: "40px", borderRadius: "8px", fontWeight: "600", whiteSpace: "nowrap" }}
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    Create
                  </button>
                </div>
              </div>
            </div>

            <div className="card-body pt-3 card-overflow">
              <table className="table table-hover align-middle text-center" style={{ borderCollapse: "separate", borderSpacing: "0 10px" }}>
                <thead>
                  <tr style={{ color: "#747d8c", fontSize: "11px", fontWeight: "700", borderBottom: "1px solid #f1f2f6" }}>
                    <th className="py-3 border-0">NAME</th>
                    <th className="py-3 border-0">ASSET</th>
                    <th className="py-3 border-0">TYPE</th>
                    <th className="py-3 border-0">VALIDITY</th>
                    <th className="py-3 border-0">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        Loading catalog…
                      </td>
                    </tr>
                  ) : filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id || item._id} style={{ backgroundColor: "#f8fafc", borderRadius: "8px" }}>
                        <td className="fw-bold text-dark">{item.name}</td>
                        <td>
                          <img
                            src={assetPreviewSrc(item)}
                            alt={item.name}
                            loading="lazy"
                            style={{ width: "45px", height: "45px", borderRadius: "8px", objectFit: "cover" }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = noImage;
                            }}
                          />
                        </td>
                        <td>
                          <span className="badge px-2 py-1" style={{ backgroundColor: "#9b5de5", fontSize: "11px" }}>
                            {item.assetType || detectFileType(item.image)}
                          </span>
                        </td>
                        <td>{item.validity || "—"}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              className="btn btn-sm btn-primary"
                              style={{ backgroundColor: "#38ef7d", borderColor: "#38ef7d", color: "#000", fontWeight: "600" }}
                              onClick={() => {
                                setSelectedItem(item);
                                setIsSendModalOpen(true);
                              }}
                            >
                              Send
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id || item._id)}>
                              <i className="bi bi-trash"></i> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        {meta.empty}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isCreateModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            padding: "15px",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "520px", background: "#ffffff", borderRadius: "12px" }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0 font-weight-bold">Create {meta.title}</h5>
              <button type="button" className="btn-close" onClick={() => setIsCreateModalOpen(false)}></button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Enter ${meta.title} name...`}
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label text-muted m-0">{meta.assetLabel}</label>
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className={`btn ${uploadMode === "file" ? "btn-primary" : "btn-outline-secondary"}`}
                        onClick={() => setUploadMode("file")}
                        style={uploadMode === "file" ? { backgroundColor: "#9b5de5", borderColor: "#9b5de5" } : {}}
                      >
                        Upload File
                      </button>
                      <button
                        type="button"
                        className={`btn ${uploadMode === "url" ? "btn-primary" : "btn-outline-secondary"}`}
                        onClick={() => setUploadMode("url")}
                        style={uploadMode === "url" ? { backgroundColor: "#9b5de5", borderColor: "#9b5de5" } : {}}
                      >
                        Enter URL
                      </button>
                    </div>
                  </div>
                  {uploadMode === "file" ? (
                    <input
                      type="file"
                      className="form-control"
                      accept=".svga,.webp,.mp4,.webm,.mov,.mp3,.wav,.aac,.png,.jpg,.jpeg,.gif"
                      onChange={handleFileUpload}
                    />
                  ) : (
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://example.com/asset.svga"
                      value={newItemForm.imageUrl}
                      onChange={(e) => {
                        const url = e.target.value;
                        setUploadFile(null);
                        setNewItemForm({
                          ...newItemForm,
                          imageUrl: url,
                          assetType: detectFileType(url),
                        });
                      }}
                    />
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted">Validity Duration</label>
                  <select
                    className="form-select"
                    value={newItemForm.validity}
                    onChange={(e) => setNewItemForm({ ...newItemForm, validity: e.target.value })}
                  >
                    <option value="7 Days">7 Days</option>
                    <option value="10 Days">10 Days</option>
                    <option value="30 Days">30 Days</option>
                    <option value="Lifetime">Lifetime</option>
                  </select>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid #f1f2f6" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSendModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            padding: "15px",
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: "500px", background: "#ffffff", borderRadius: "12px" }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0 font-weight-bold">{meta.sendTitle(selectedItem?.name)}</h5>
              <button type="button" className="btn-close" onClick={() => setIsSendModalOpen(false)}></button>
            </div>
            <form onSubmit={handleSendSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">User Unique ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Unique ID (e.g. 10600994)"
                    value={sendForm.profileId}
                    onChange={(e) => setSendForm({ ...sendForm, profileId: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted">Validity (Days)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    value={sendForm.duration}
                    onChange={(e) => setSendForm({ ...sendForm, duration: Number(e.target.value) || 7 })}
                    required
                  />
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid #f1f2f6" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsSendModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}
                  disabled={saving}
                >
                  {saving ? "Sending…" : "Send to User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default GiftStoreKindPage;
