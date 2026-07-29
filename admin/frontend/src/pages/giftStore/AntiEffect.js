import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";

const detectFileType = (urlOrFileName) => {
  if (!urlOrFileName) return "UNKNOWN";
  const ext = urlOrFileName.split(".").pop().toLowerCase();
  if (ext === "svga") return "SVGA ANIMATION";
  if (ext === "webp") return "ANIMATED WEBP";
  if (ext === "webm" || ext === "mov" || ext === "mp4") return "ALPHA VIDEO (Transparent 6-10s)";
  if (ext === "mp3" || ext === "wav" || ext === "aac") return "AUDIO (6-10s)";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "gif") return "IMAGE";
  return ext.toUpperCase();
};

const AntiEffect = () => {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [uploadMode, setUploadMode] = useState("file"); // "file" or "url"

  const [sendForm, setSendForm] = useState({
    profileId: "",
    duration: 7
  });

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    imageUrl: "",
    fileName: "",
    assetType: "SVGA",
    validity: "7 Days"
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Dragon Rider",
      image: "https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=80&q=80",
      assetType: "SVGA",
      validity: "7 Days"
    },
    {
      id: 2,
      name: "Golden Wings",
      image: "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=80&q=80",
      assetType: "WEBP",
      validity: "30 Days"
    }
  ]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileExt = file.name.split(".").pop().toLowerCase();
    const type = detectFileType(file.name);

    if (file.size > 25 * 1024 * 1024) {
      Toast("error", "File size exceeds 25MB limit.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    if (fileExt === "mp4" || fileExt === "webm" || fileExt === "mov") {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        if (video.duration > 10.5) {
          Toast("error", `Video duration is ${Math.round(video.duration)}s. Maximum allowed video gift duration is 10 seconds!`);
          return;
        }
        setNewItemForm((prev) => ({
          ...prev,
          imageUrl: objectUrl,
          fileName: file.name,
          assetType: `MP4 VIDEO (${Math.round(video.duration)}s)`
        }));
        Toast("success", `MP4 Video gift (${Math.round(video.duration)} seconds) selected successfully!`);
      };
      video.src = objectUrl;
      return;
    }

    setNewItemForm((prev) => ({
      ...prev,
      imageUrl: objectUrl,
      fileName: file.name,
      assetType: type
    }));
    Toast("success", `File ${file.name} (${type}) selected successfully!`);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Anti Effect?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Anti Effect deleted successfully!");
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newItemForm.name || !newItemForm.imageUrl) {
      Toast("error", "Please select a file or enter an image URL.");
      return;
    }
    const newItem = {
      id: Date.now(),
      name: newItemForm.name,
      image: newItemForm.imageUrl,
      assetType: newItemForm.assetType || detectFileType(newItemForm.imageUrl),
      validity: newItemForm.validity
    };
    setData((prev) => [...prev, newItem]);
    setIsCreateModalOpen(false);
    setNewItemForm({ name: "", imageUrl: "", fileName: "", assetType: "SVGA", validity: "7 Days" });
    Toast("success", "Anti Effect created successfully!");
  };

  const handleSendSubmit = (e) => {
    e.preventDefault();
    if (!sendForm.profileId) {
      Toast("error", "Please enter User Profile ID.");
      return;
    }
    Toast("success", `Sent ${selectedItem?.name} effect to User ID: ${sendForm.profileId} for ${sendForm.duration} days!`);
    setIsSendModalOpen(false);
    setSendForm({ profileId: "", duration: 7 });
  };

  const filteredData = data.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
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
                  Gift Store: Anti Effect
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
                      Gift Store / Anti Effect
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          <div className="card" style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
            border: "none",
            color: "#2f3542"
          }}>
            <div className="card-header pb-0 bg-transparent border-0 pt-4">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-3">
                <h4 style={{ margin: 0, fontWeight: "700", color: "#2f3542", fontSize: "16px", textTransform: "uppercase" }}>
                  GIFT STORE : ANTI-EFFECT
                </h4>
                <div className="d-flex gap-2 align-items-center w-100" style={{ maxWidth: "400px" }}>
                  <input
                    type="text"
                    placeholder="Search Anti Effect..."
                    className="form-control"
                    style={{ height: "40px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button className="btn btn-success px-4" style={{ height: "40px", borderRadius: "8px", fontWeight: "600", whiteSpace: "nowrap" }} onClick={() => setIsCreateModalOpen(true)}>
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
                    <th className="py-3 border-0">IMAGE / ASSET</th>
                    <th className="py-3 border-0">TYPE</th>
                    <th className="py-3 border-0">VALIDITY</th>
                    <th className="py-3 border-0">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id} style={{ backgroundColor: "#f8fafc", borderRadius: "8px" }}>
                        <td className="fw-bold text-dark">{item.name}</td>
                        <td>
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: "45px", height: "45px", borderRadius: "8px", objectFit: "cover" }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://via.placeholder.com/45?text=Asset";
                            }}
                          />
                        </td>
                        <td>
                          <span className="badge bg-purple px-2 py-1" style={{ backgroundColor: "#9b5de5", fontSize: "11px" }}>
                            {item.assetType || detectFileType(item.image)}
                          </span>
                        </td>
                        <td>{item.validity}</td>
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
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(item.id)}
                            >
                              <i className="bi bi-trash"></i> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No Anti Effects found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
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
          zIndex: 99999,
          padding: "15px"
        }}>
          <div className="card" style={{ width: "100%", maxWidth: "520px", background: "#ffffff", borderRadius: "12px" }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0 font-weight-bold">Create Anti Effect</h5>
              <button type="button" className="btn-close" onClick={() => setIsCreateModalOpen(false)}></button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">Effect Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter effect name..."
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label text-muted m-0">Effect Asset (AE Alpha Video / WebM / MOV / SVGA / WebP)</label>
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
                    <div>
                      <input
                        type="file"
                        className="form-control"
                        accept=".webm,.mov,.mp4,.svga,.webp,.mp3,.wav,.png,.jpg,.jpeg,.gif"
                        onChange={handleFileUpload}
                      />
                      <small className="text-muted mt-1 d-block" style={{ fontSize: "11px" }}>
                        Supported: <strong>Adobe After Effects Alpha Video (.webm, .mov, .mp4 transparent)</strong>, .svga, .webp (Max 10s)
                      </small>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://example.com/asset.svga"
                        value={newItemForm.imageUrl}
                        onChange={(e) => {
                          const url = e.target.value;
                          setNewItemForm({
                            ...newItemForm,
                            imageUrl: url,
                            assetType: detectFileType(url)
                          });
                        }}
                      />
                    </div>
                  )}

                  {newItemForm.imageUrl && (
                    <div className="mt-2 p-2 rounded d-flex align-items-center justify-content-between" style={{ backgroundColor: "#f1f5f9" }}>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-purple" style={{ backgroundColor: "#9b5de5" }}>
                          {newItemForm.assetType}
                        </span>
                        <span className="small text-truncate" style={{ maxWidth: "260px" }}>
                          {newItemForm.fileName || newItemForm.imageUrl}
                        </span>
                      </div>
                      <small className="text-success fw-bold">Ready</small>
                    </div>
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
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Send Modal */}
      {isSendModalOpen && (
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
          zIndex: 99999,
          padding: "15px"
        }}>
          <div className="card" style={{ width: "100%", maxWidth: "500px", background: "#ffffff", borderRadius: "12px" }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0 font-weight-bold">Send {selectedItem?.name} Effect</h5>
              <button type="button" className="btn-close" onClick={() => setIsSendModalOpen(false)}></button>
            </div>
            <form onSubmit={handleSendSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">User Profile ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Profile ID (e.g. 10600994)..."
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
                    value={sendForm.duration}
                    onChange={(e) => setSendForm({ ...sendForm, duration: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid #f1f2f6" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsSendModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>Send to User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AntiEffect;
