import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../../util/Toast";

const ChatBubble = () => {
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  
  const [sendForm, setSendForm] = useState({
    profileId: "",
    duration: 15
  });

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    imageUrl: "",
    validity: "15 Days"
  });

  const [data, setData] = useState([
    {
      id: 1,
      name: "Neon Bubble",
      image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=80&q=80",
      validity: "15 Days"
    },
    {
      id: 2,
      name: "Cyberpunk Bubble",
      image: "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=80&q=80",
      validity: "30 Days"
    }
  ]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Chat Bubble?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
      Toast("success", "Chat Bubble deleted successfully!");
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newItemForm.name || !newItemForm.imageUrl) {
      Toast("error", "Please fill in all fields.");
      return;
    }
    const newItem = {
      id: Date.now(),
      name: newItemForm.name,
      image: newItemForm.imageUrl,
      validity: newItemForm.validity
    };
    setData((prev) => [...prev, newItem]);
    setIsCreateModalOpen(false);
    setNewItemForm({ name: "", imageUrl: "", validity: "15 Days" });
    Toast("success", "Chat Bubble created successfully!");
  };

  const handleSendSubmit = (e) => {
    e.preventDefault();
    if (!sendForm.profileId) {
      Toast("error", "Please enter User Profile ID.");
      return;
    }
    Toast("success", `Sent ${selectedItem.name} bubble to User ID: ${sendForm.profileId} for ${sendForm.duration} days!`);
    setIsSendModalOpen(false);
    setSendForm({ profileId: "", duration: 15 });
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
                  Gift Store: Chat Bubble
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
                      Gift Store / Chat Bubble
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
                  GIFT STORE : CHAT-BUBBLE
                </h4>
                <div className="d-flex gap-2 align-items-center w-100" style={{ maxWidth: "400px" }}>
                  <input
                    type="text"
                    placeholder="Search Chat Bubble..."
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
                    <th className="py-3 border-0">IMAGE</th>
                    <th className="py-3 border-0">VALIDITY</th>
                    <th className="py-3 border-0">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                      <tr key={item.id} style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #f8f9fa" }}>
                        <td className="py-3 font-weight-bold">{item.name}</td>
                        <td className="py-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: "45px", height: "45px", borderRadius: "8px", objectFit: "cover" }}
                          />
                        </td>
                        <td className="py-3 text-muted">{item.validity}</td>
                        <td className="py-3">
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              className="btn btn-sm btn-primary px-3"
                              style={{ borderRadius: "6px", fontWeight: "600" }}
                              onClick={() => {
                                setSelectedItem(item);
                                setIsSendModalOpen(true);
                              }}
                            >
                              Send
                            </button>
                            <button
                              className="btn btn-sm btn-danger d-flex align-items-center justify-content-center"
                              style={{ width: "32px", height: "32px", borderRadius: "6px" }}
                              onClick={() => handleDelete(item.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-5">
                        No Chat Bubbles Found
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
          <div className="card" style={{ width: "100%", maxWidth: "500px", background: "#ffffff", borderRadius: "12px" }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6" }}>
              <h5 className="m-0 font-weight-bold">Create Chat Bubble</h5>
              <button type="button" className="btn-close" onClick={() => setIsCreateModalOpen(false)}></button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">Bubble Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted">Image URL</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newItemForm.imageUrl}
                    onChange={(e) => setNewItemForm({ ...newItemForm, imageUrl: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted">Validity Duration</label>
                  <select
                    className="form-select"
                    value={newItemForm.validity}
                    onChange={(e) => setNewItemForm({ ...newItemForm, validity: e.target.value })}
                  >
                    <option value="7 Days">7 Days</option>
                    <option value="15 Days">15 Days</option>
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
              <h5 className="m-0 font-weight-bold">Send {selectedItem?.name} Bubble</h5>
              <button type="button" className="btn-close" onClick={() => setIsSendModalOpen(false)}></button>
            </div>
            <form onSubmit={handleSendSubmit}>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label text-muted">User Profile ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Profile ID..."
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
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>Send</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBubble;
