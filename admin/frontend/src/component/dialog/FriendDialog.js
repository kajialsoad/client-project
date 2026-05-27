import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Cancel } from "@mui/icons-material";
import RelationMediaPreview from "../common/RelationMediaPreview";
import {
  createMediaPayload,
  RELATION_MEDIA_ACCEPT,
} from "../../util/relationMedia";

const FriendDialog = ({ open, onClose, dialogData, onSave }) => {
  const [mongoId, setMongoId] = useState("");
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [validity, setValidity] = useState("");
  const [validityResetMode, setValidityResetMode] = useState("keep_progress");
  const [friendSlots, setFriendSlots] = useState("");
  const [imagePath, setImagePath] = useState(null);
  const [friendIconPath, setFriendIconPath] = useState(null);

  // Gifts state: array of { type: "Frame" | "Medal" | "Anti Effect" | "Special Icon", image: string | null, validity: string }
  const [gifts, setGifts] = useState([]);

  // For custom Gift Type overlay select
  const [activeGiftIndexForTypeSelect, setActiveGiftIndexForTypeSelect] = useState(null);

  const [errors, setError] = useState({});

  useEffect(() => {
    if (open) {
      if (dialogData) {
        setMongoId(dialogData._id || "");
        setName(dialogData.name || "");
        setTarget(dialogData.target || "");
        setValidity(dialogData.validity || "");
        setValidityResetMode(dialogData.validityResetMode || "keep_progress");
        setFriendSlots(dialogData.friendSlots || 9);
        setImagePath(dialogData.image || null);
        setFriendIconPath(dialogData.friendIcon || null);
        setGifts(dialogData.gifts ? JSON.parse(JSON.stringify(dialogData.gifts)) : []);
      } else {
        setMongoId("");
        setName("");
        setTarget("");
        setValidity("");
        setValidityResetMode("keep_progress");
        setFriendSlots(9);
        setImagePath(null);
        setFriendIconPath(null);
        setGifts([]);
      }
      setError({});
    }
  }, [open, dialogData]);

  const HandleInputImage = async (e) => {
    if (!e.target.files[0]) return;

    try {
      const mediaPayload = await createMediaPayload(e.target.files[0]);
      setImagePath(mediaPayload);
    } catch (error) {
      console.error("Failed to prepare level icon preview:", error);
    }
  };

  const handleInputFriendIcon = async (e) => {
    if (!e.target.files[0]) return;

    try {
      const mediaPayload = await createMediaPayload(e.target.files[0]);
      setFriendIconPath(mediaPayload);
    } catch (error) {
      console.error("Failed to prepare friend icon preview:", error);
    }
  };

  const handleAddGift = () => {
    setGifts([...gifts, { type: "Frame", image: null, validity: "" }]);
  };

  const handleRemoveGift = (index) => {
    const updated = gifts.filter((_, i) => i !== index);
    setGifts(updated);
  };

  const handleGiftImageChange = async (index, file) => {
    if (!file) return;

    try {
      const mediaPayload = await createMediaPayload(file);
      const updated = [...gifts];
      updated[index].image = mediaPayload;
      setGifts(updated);
    } catch (error) {
      console.error("Failed to prepare gift media preview:", error);
    }
  };

  const handleGiftValidityChange = (index, value) => {
    const updated = [...gifts];
    updated[index].validity = value;
    setGifts(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const tempErrors = {};
    if (!name) tempErrors.name = "Level Name is Required!";
    if (!target) tempErrors.target = "Level Target is Required!";
    if (!validity) tempErrors.validity = "Level Validity is Required!";
    if (!friendSlots) tempErrors.friendSlots = "Friend Slots is Required!";
    if (!imagePath) tempErrors.image = "Level Icon is Required!";

    if (Object.keys(tempErrors).length > 0) {
      setError(tempErrors);
      return;
    }

    const payload = {
      _id: mongoId || "fr_" + Math.random().toString(36).substring(2, 9),
      name,
      target: parseInt(target, 10),
      validity: parseInt(validity, 10),
      validityResetMode,
      friendSlots: parseInt(friendSlots, 10),
      image: imagePath,
      friendIcon: friendIconPath,
      gifts,
    };

    onSave(payload);
    onClose();
  };

  const giftTypes = [
    "Select Type",
    "Frame",
    "Medal",
    "Anti Effect",
    "Special Icon",
    "Broadcast",
    "Friend Background",
    "Gift",
    "Friend Emoji",
  ];

  const validityResetOptions = [
    { value: "keep_progress", label: "Keep Progress" },
    { value: "restart_level", label: "Restart Same Level" },
    { value: "restart_from_level_1", label: "Restart From Lv.1" },
  ];

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        disableEscapeKeyDown
        fullWidth
        maxWidth="sm"
        PaperProps={{
          style: {
            backgroundColor: "#1c1b2e",
            color: "#fff",
            borderRadius: "15px",
          },
        }}
      >
        <DialogTitle>
          <span className="text-danger font-weight-bold h4">
            {mongoId ? "Edit Friend Level" : "Create Friend Level"}
          </span>
        </DialogTitle>

        <IconButton
          style={{
            position: "absolute",
            right: 10,
            top: 10,
          }}
          onClick={onClose}
        >
          <Tooltip title="Close">
            <Cancel className="text-danger" />
          </Tooltip>
        </IconButton>

        <DialogContent dividers style={{ borderColor: "#2d2b45" }}>
          <div className="modal-body p-0">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 form-group mb-3">
                  <label className="mb-2 text-gray">Level Name</label>
                  <input
                    type="text"
                    className="form-control bg-dark border-0 text-white"
                    placeholder="e.g. LV 3"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  {errors.name && <span className="text-red fs-6">{errors.name}</span>}
                </div>

                <div className="col-md-6 form-group mb-3">
                  <label className="mb-2 text-gray">Level Target</label>
                  <input
                    type="number"
                    className="form-control bg-dark border-0 text-white"
                    placeholder="e.g. 500000"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  />
                  {errors.target && <span className="text-red fs-6">{errors.target}</span>}
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 form-group mb-3">
                  <label className="mb-2 text-gray">Level Validity (Days)</label>
                  <input
                    type="number"
                    className="form-control bg-dark border-0 text-white"
                    placeholder="e.g. 30"
                    value={validity}
                    onChange={(e) => setValidity(e.target.value)}
                  />
                  {errors.validity && <span className="text-red fs-6">{errors.validity}</span>}
                </div>

                <div className="col-md-6 form-group mb-3">
                  <label className="mb-2 text-gray">Validity Expire Action</label>
                  <select
                    className="form-control bg-dark border-0 text-white"
                    value={validityResetMode}
                    onChange={(e) => setValidityResetMode(e.target.value)}
                  >
                    {validityResetOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 form-group mb-3">
                  <label className="mb-2 text-gray">Friend Slots</label>
                  <input
                    type="number"
                    className="form-control bg-dark border-0 text-white"
                    placeholder="e.g. 100"
                    value={friendSlots}
                    onChange={(e) => setFriendSlots(e.target.value)}
                  />
                  {errors.friendSlots && <span className="text-red fs-6">{errors.friendSlots}</span>}
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 form-group mb-4">
                  <label className="mb-2 text-gray">Level Icon</label>
                  <input
                    type="file"
                    className="form-control form-control-sm bg-dark border-0 text-white"
                    accept={RELATION_MEDIA_ACCEPT}
                    onChange={HandleInputImage}
                  />
                  {errors.image && <span className="text-red d-block mt-1">{errors.image}</span>}
                  {imagePath && (
                    <RelationMediaPreview
                      source={imagePath}
                      alt="level icon preview"
                      width={70}
                      height={70}
                      showControls
                      style={{
                        boxShadow: "0 5px 15px 0 rgb(0 0 0 / 50%)",
                        border: "2px solid #2d2b45",
                        borderRadius: 10,
                        marginTop: 10,
                      }}
                    />
                  )}
                </div>

                <div className="col-md-6 form-group mb-4">
                  <label className="mb-2 text-gray">Friend Icon</label>
                  <input
                    type="file"
                    className="form-control form-control-sm bg-dark border-0 text-white"
                    accept={RELATION_MEDIA_ACCEPT}
                    onChange={handleInputFriendIcon}
                  />
                  {friendIconPath && (
                    <RelationMediaPreview
                      source={friendIconPath}
                      alt="friend icon preview"
                      width={70}
                      height={70}
                      showControls
                      style={{
                        boxShadow: "0 5px 15px 0 rgb(0 0 0 / 50%)",
                        border: "2px solid #2d2b45",
                        borderRadius: 10,
                        marginTop: 10,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Gifts Section */}
              <div className="border-top pt-3 mt-4" style={{ borderColor: "#2d2b45" }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="text-white mb-0">Gifts</h5>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={handleAddGift}
                  >
                    + Add More Gifts
                  </button>
                </div>

                {gifts.map((gift, index) => (
                  <div
                    key={index}
                    className="p-3 mb-3 rounded"
                    style={{ backgroundColor: "#131224", border: "1px solid #2d2b45" }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-gray fw-bold">Gift #{index + 1}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger py-0 px-2"
                        onClick={() => handleRemoveGift(index)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="form-group mb-3">
                      <label className="mb-2 text-gray d-block">Gift Type</label>
                      <div
                        className="form-control bg-dark border-0 text-white pointer-cursor d-flex justify-content-between align-items-center"
                        style={{ height: "38px" }}
                        onClick={() => setActiveGiftIndexForTypeSelect(index)}
                      >
                        <span>{gift.type || "Select Type"}</span>
                        <i className="fas fa-palette text-warning"></i>
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <label className="mb-2 text-gray">Gift Image</label>
                      <input
                        type="file"
                        className="form-control form-control-sm bg-dark border-0 text-white"
                        accept={RELATION_MEDIA_ACCEPT}
                        onChange={(e) => handleGiftImageChange(index, e.target.files[0])}
                      />
                      {gift.image && (
                        <RelationMediaPreview
                          source={gift.image}
                          alt="gift preview"
                          width={60}
                          height={60}
                          showControls
                          style={{
                            boxShadow: "0 5px 15px 0 rgb(0 0 0 / 50%)",
                            border: "2px solid #2d2b45",
                            borderRadius: 8,
                            marginTop: 10,
                          }}
                        />
                      )}
                    </div>

                    <div className="form-group mb-0">
                      <label className="mb-2 text-gray">Validity (Days)</label>
                      <input
                        type="text"
                        className="form-control bg-dark border-0 text-white"
                        placeholder="Enter days"
                        value={gift.validity}
                        onChange={(e) => handleGiftValidityChange(index, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-end mt-4 pt-3 border-top" style={{ borderColor: "#2d2b45" }}>
                <button
                  type="button"
                  className="btn btn-outline-light me-2"
                  onClick={onClose}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-danger">
                  {mongoId ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom Bottom Sheet style Selection Overlay for Gift Type (Matches Image 5) */}
      {activeGiftIndexForTypeSelect !== null && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            zIndex: 99999,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
          onClick={() => setActiveGiftIndexForTypeSelect(null)}
        >
          {/* Bottom Sheet Container */}
          <div
            style={{
              width: "100%",
              maxWidth: "500px",
              backgroundColor: "#ffffff",
              borderTopLeftRadius: "24px",
              borderTopRightRadius: "24px",
              padding: "24px",
              boxShadow: "0 -8px 24px rgba(0, 0, 0, 0.25)",
              color: "#333333",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                textAlign: "left",
                paddingBottom: "16px",
                borderBottom: "1px solid #eeeeee",
                marginBottom: "8px",
                color: "#111111",
              }}
            >
              Select Type
            </div>

            {/* List options */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              {giftTypes.map((type) => {
                const currentVal = gifts[activeGiftIndexForTypeSelect]?.type;
                const isChecked = currentVal === type || (!currentVal && type === "Select Type");

                return (
                  <div
                    key={type}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 0",
                      borderBottom: "1px solid #f9f9f9",
                      cursor: "pointer",
                      fontSize: "16px",
                    }}
                    onClick={() => {
                      const updated = [...gifts];
                      updated[activeGiftIndexForTypeSelect].type = type === "Select Type" ? "" : type;
                      setGifts(updated);
                      setActiveGiftIndexForTypeSelect(null);
                    }}
                  >
                    <span style={{ color: isChecked ? "#111111" : "#555555", fontWeight: isChecked ? "600" : "normal" }}>
                      {type}
                    </span>
                    <div
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                        border: isChecked ? "6px solid #8e2de2" : "2px solid #cccccc",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Floating style circular Close Button below bottom sheet */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "20px",
              }}
            >
              <button
                type="button"
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  backgroundColor: "#f5a623",
                  border: "none",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
                  cursor: "pointer",
                }}
                onClick={() => setActiveGiftIndexForTypeSelect(null)}
              >
                <i className="fas fa-times" style={{ color: "#ffffff", fontSize: "20px" }}></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FriendDialog;
