import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Cancel, CheckCircle, Warning, HelpOutline } from "@mui/icons-material";
import { CLOSE_COMPLAIN_DIALOG } from "../../store/complain/types";
import { solvedComplain } from "../../store/complain/action";
import { baseURL } from "../../util/Config";
import Male from "../../assets/images/male.png";
import dayjs from "dayjs";

const ComplainDetails = (props) => {
  const dispatch = useDispatch();
  const { dialog: open, dialogData } = useSelector((state) => state.complain);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    window.onbeforeunload = closePopup();
  }, []);

  const closePopup = () => {
    setPreviewImage(null);
    dispatch({ type: CLOSE_COMPLAIN_DIALOG });
  };

  const handleResolve = () => {
    if (dialogData?._id) {
      dispatch(solvedComplain(dialogData._id));
      closePopup();
    }
  };

  const getImgUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return (baseURL || "") + (path.startsWith("/") ? path : "/" + path);
  };

  const buyerProof = getImgUrl(dialogData?.image);
  const sellerProof = getImgUrl(dialogData?.sellerProofImage);

  return (
    <>
      <Dialog
        open={open}
        aria-labelledby="responsive-dialog-title"
        onClose={closePopup}
        disableBackdropClick
        disableEscapeKeyDown
        fullWidth
        maxWidth="md"
      >
        <DialogTitle id="responsive-dialog-title" className="d-flex justify-content-between align-items-center pb-2 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="text-danger font-weight-bold h5 mb-0">
              ⚖️ Dispute & Complain Case #{dialogData?._id ? String(dialogData._id).slice(-6) : ""}
            </span>
            <span
              className={`badge ms-2 ${
                dialogData?.solved || dialogData?.status === "RESOLVED"
                  ? "bg-success"
                  : dialogData?.status === "SELLER_REPLIED"
                  ? "bg-info text-dark"
                  : "bg-warning text-dark"
              }`}
              style={{ fontSize: "11px", padding: "4px 8px" }}
            >
              {dialogData?.solved || dialogData?.status === "RESOLVED"
                ? "RESOLVED ✅"
                : dialogData?.status === "SELLER_REPLIED"
                ? "SELLER REPLIED WITH PROOF 📸"
                : "PENDING REVIEW ⏳"}
            </span>
          </div>

          <IconButton onClick={closePopup} size="small">
            <Cancel className="text-danger" />
          </IconButton>
        </DialogTitle>

        <DialogContent className="pt-3">
          {/* Dispute Meta Bar */}
          <div className="row g-2 mb-3 p-2 bg-light rounded border text-muted" style={{ fontSize: "12px" }}>
            <div className="col-sm-3">
              <strong>Report Type:</strong>{" "}
              <span className="text-capitalize text-primary">
                {dialogData?.reportType === "seller_fraud" ? "Seller Fraud / Dispute" : dialogData?.reportType || "General"}
              </span>
            </div>
            <div className="col-sm-3">
              <strong>Trx ID:</strong>{" "}
              <span className="text-dark font-monospace fw-bold">{dialogData?.trxId || "N/A"}</span>
            </div>
            <div className="col-sm-3">
              <strong>Disputed Amount:</strong>{" "}
              <span className="text-danger fw-bold">{dialogData?.amount ? `৳${dialogData.amount} BDT` : "N/A"}</span>
            </div>
            <div className="col-sm-3">
              <strong>Submitted:</strong>{" "}
              <span>{dialogData?.createdAt ? dayjs(dialogData.createdAt).format("DD MMM YYYY, hh:mm A") : "N/A"}</span>
            </div>
          </div>

          <div className="row g-3">
            {/* LEFT COLUMN: BUYER / USER CLAIM */}
            <div className="col-md-6">
              <div className="card h-100 border-primary" style={{ borderWidth: "1.5px", borderRadius: "10px" }}>
                <div className="card-header bg-primary text-white py-2 d-flex justify-content-between align-items-center">
                  <span className="fw-bold" style={{ fontSize: "13px" }}>👤 Buyer Claim & Details</span>
                  <span style={{ fontSize: "11px", opacity: 0.9 }}>
                    ID: {dialogData?.userId?.uniqueId || "N/A"}
                  </span>
                </div>
                <div className="card-body p-3" style={{ fontSize: "12px" }}>
                  <div className="d-flex align-items-center mb-3">
                    <img
                      height="48"
                      width="48"
                      alt="buyer"
                      src={dialogData?.userId?.image || Male}
                      style={{ borderRadius: "50%", objectFit: "cover", border: "2px solid #0d6efd" }}
                    />
                    <div className="ms-2">
                      <div className="fw-bold text-dark" style={{ fontSize: "13px" }}>{dialogData?.userId?.name || "Anonymous User"}</div>
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        Contact: {dialogData?.contact || "N/A"} • Country: {dialogData?.userId?.country || "BD"}
                      </div>
                    </div>
                  </div>

                  <div className="mb-2">
                    <span className="text-muted d-block" style={{ fontSize: "11px", fontWeight: "600" }}>DISPUTE REASON:</span>
                    <span className="badge bg-danger text-white">{dialogData?.reason || "Payment Dispute"}</span>
                  </div>

                  <div className="mb-3">
                    <span className="text-muted d-block" style={{ fontSize: "11px", fontWeight: "600" }}>BUYER MESSAGE:</span>
                    <div className="p-2 bg-light rounded border text-dark" style={{ minHeight: "50px", whiteSpace: "pre-wrap" }}>
                      {dialogData?.message || "No description provided"}
                    </div>
                  </div>

                  <div>
                    <span className="text-muted d-block mb-1" style={{ fontSize: "11px", fontWeight: "600" }}>BUYER EVIDENCE SCREENSHOT:</span>
                    {buyerProof ? (
                      <div style={{ position: "relative", display: "inline-block" }}>
                        <img
                          src={buyerProof}
                          alt="buyer evidence"
                          onClick={() => setPreviewImage(buyerProof)}
                          style={{
                            maxHeight: "140px",
                            maxWidth: "100%",
                            borderRadius: "8px",
                            border: "1px solid #ced4da",
                            cursor: "pointer",
                            objectFit: "cover",
                          }}
                        />
                        <div style={{ fontSize: "10px", color: "#6c757d", marginTop: "2px" }}>🔍 Click to enlarge</div>
                      </div>
                    ) : (
                      <div className="p-2 bg-light rounded text-center text-muted border border-dashed" style={{ fontSize: "11px" }}>
                        No buyer screenshot attached
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: SELLER RESPONSE & PROOF */}
            <div className="col-md-6">
              <div className="card h-100 border-success" style={{ borderWidth: "1.5px", borderRadius: "10px" }}>
                <div className="card-header bg-success text-white py-2 d-flex justify-content-between align-items-center">
                  <span className="fw-bold" style={{ fontSize: "13px" }}>🏪 Seller Defense & Proof</span>
                  <span className="badge bg-light text-dark" style={{ fontSize: "10px" }}>
                    {dialogData?.sellerRole ? String(dialogData.sellerRole).replace("_", " ").toUpperCase() : "COIN SELLER"}
                  </span>
                </div>
                <div className="card-body p-3" style={{ fontSize: "12px" }}>
                  <div className="d-flex align-items-center mb-3">
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        backgroundColor: "#198754",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                        fontWeight: "bold",
                      }}
                    >
                      🏪
                    </div>
                    <div className="ms-2">
                      <div className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                        {dialogData?.sellerUser?.name || dialogData?.sellerId || "Seller"}
                      </div>
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        Seller Identifier: <strong className="text-dark">{dialogData?.sellerId || dialogData?.sellerUser?.uniqueId || "N/A"}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <span className="text-muted d-block" style={{ fontSize: "11px", fontWeight: "600" }}>SELLER RESPONSE / EXPLANATION:</span>
                    {dialogData?.sellerReply ? (
                      <div className="p-2 bg-success-subtle rounded border border-success text-dark" style={{ minHeight: "50px", backgroundColor: "#e8f5e9", whiteSpace: "pre-wrap" }}>
                        <strong>"{dialogData.sellerReply}"</strong>
                        {dialogData?.sellerRepliedAt && (
                          <div style={{ fontSize: "10px", color: "#6c757d", marginTop: "4px" }}>
                            🕒 Replied at: {dayjs(dialogData.sellerRepliedAt).format("DD MMM YYYY, hh:mm A")}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-2 bg-warning-subtle rounded border border-warning text-dark text-center" style={{ backgroundColor: "#fff3cd", fontSize: "11px" }}>
                        ⚠️ Seller has not submitted an explanation or proof yet.
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-muted d-block mb-1" style={{ fontSize: "11px", fontWeight: "600" }}>SELLER PROOF SCREENSHOT (Payment/Release):</span>
                    {sellerProof ? (
                      <div style={{ position: "relative", display: "inline-block" }}>
                        <img
                          src={sellerProof}
                          alt="seller proof"
                          onClick={() => setPreviewImage(sellerProof)}
                          style={{
                            maxHeight: "140px",
                            maxWidth: "100%",
                            borderRadius: "8px",
                            border: "2px solid #198754",
                            cursor: "pointer",
                            objectFit: "cover",
                          }}
                        />
                        <div style={{ fontSize: "10px", color: "#198754", fontWeight: "bold", marginTop: "2px" }}>
                          ✅ bKash/Nagad Proof Attached (Click to enlarge)
                        </div>
                      </div>
                    ) : (
                      <div className="p-2 bg-light rounded text-center text-muted border border-dashed" style={{ fontSize: "11px" }}>
                        No proof screenshot uploaded by seller yet
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full Image Preview Modal */}
          {previewImage && (
            <div
              onClick={() => setPreviewImage(null)}
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
                padding: "20px",
              }}
            >
              <div style={{ position: "relative", maxWidth: "90%", maxHeight: "90%" }}>
                <img
                  src={previewImage}
                  alt="Enlarged proof"
                  style={{ maxHeight: "85vh", maxWidth: "85vw", borderRadius: "8px", boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}
                />
                <button
                  onClick={() => setPreviewImage(null)}
                  className="btn btn-danger btn-sm"
                  style={{ position: "absolute", top: "-12px", right: "-12px", borderRadius: "50%", width: "30px", height: "30px", padding: 0 }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Master Admin Decision Footer */}
          <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
            <div style={{ fontSize: "11.5px", color: "#6c757d" }}>
              🛡️ Master Admin arbitration connects Buyer, Seller, and Platform. Verify both TrxID and screenshot before solving.
            </div>
            <div className="d-flex gap-2">
              {!dialogData?.solved && dialogData?.status !== "RESOLVED" && (
                <button
                  type="button"
                  className="btn btn-success btn-sm px-3"
                  onClick={handleResolve}
                  style={{ fontWeight: "700" }}
                >
                  <CheckCircle style={{ fontSize: "16px", marginRight: "4px" }} /> Mark as Resolved & Notify Both
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm px-3"
                onClick={closePopup}
              >
                Close
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ComplainDetails;

