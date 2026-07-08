import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../util/Toast";

// --- Styling objects ---
const phoneFrameStyle = {
  width: "360px",
  height: "760px",
  backgroundColor: "#2d3436",
  borderRadius: "40px",
  padding: "12px",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
  border: "4px solid #4b6584",
  position: "relative",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
};

const phoneNotchStyle = {
  width: "120px",
  height: "20px",
  backgroundColor: "#2d3436",
  borderBottomLeftRadius: "16px",
  borderBottomRightRadius: "16px",
  position: "absolute",
  top: "12px",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 10,
};

const phoneScreenStyle = {
  flex: 1,
  backgroundColor: "#f4f6fa",
  borderRadius: "32px",
  overflowY: "auto",
  padding: "24px 14px 14px 14px",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const headerCardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "15px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  color: "#2f3542",
};

const avatarStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  border: "2px solid #ff3b82",
  padding: "2px",
  backgroundColor: "#fff",
  objectFit: "cover",
};

const gridCardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "12px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
};

const gridItemStyle = (isActive) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 5px",
  borderRadius: "12px",
  border: `1.5px solid ${isActive ? "rgba(155, 93, 229, 0.2)" : "rgba(0, 0, 0, 0.03)"}`,
  backgroundColor: isActive ? "#ffffff" : "#fbfbfb",
  transition: "all 0.2s ease-in-out",
  cursor: "pointer",
  position: "relative",
  opacity: isActive ? 1 : 0.6,
});

const circleIconStyle = (color) => ({
  width: "42px",
  height: "42px",
  borderRadius: "50%",
  backgroundColor: color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#ffffff",
  fontSize: "18px",
  marginBottom: "6px",
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
});

const PhoneSimulator = ({ user, onBack, onUpdateUser }) => {
  // Smartphone mockup simulator states
  const [phoneScreen, setPhoneScreen] = useState("grid");
  const [showCoinPackages, setShowCoinPackages] = useState(false);
  const [transferHistory, setTransferHistory] = useState([]);
  const [transferId, setTransferId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");

  const [subAdminUserId, setSubAdminUserId] = useState("");
  const [subAdminList, setSubAdminList] = useState([
    { id: 101, userId: "sub_user77", role: "Sub Admin", totalCoin: 85000, totalDollar: 120.50 }
  ]);
  const [bdMembersUserId, setBdMembersUserId] = useState("");
  const [bdMembersList, setBdMembersList] = useState([
    { id: 102, userId: "bd_member99", role: "BD Member", totalCoin: 15000, totalDollar: 45.00 }
  ]);
  const [agencyUserId, setAgencyUserId] = useState("");
  const [agencyList, setAgencyList] = useState([
    { id: 103, userId: "agency_mod55", role: "Agency Member", totalCoin: 250000, totalDollar: 680.00 }
  ]);
  const [directSellerUserId, setDirectSellerUserId] = useState("");
  const [directSellerList, setDirectSellerList] = useState([
    { id: 104, userId: "seller_pro12", role: "Direct Seller", totalCoin: 42000, totalDollar: 88.00 }
  ]);

  const [sendGiftUserId, setSendGiftUserId] = useState("");
  const [sendingGiftId, setSendingGiftId] = useState(null);
  const [giftCategory, setGiftCategory] = useState("headFrames");

  // KYC States
  const [kycFullName, setKycFullName] = useState("John Doe");
  const [kycDob, setKycDob] = useState("");
  const [kycNationality, setKycNationality] = useState("Bangladeshi");
  const [kycIdType, setKycIdType] = useState("National ID");
  const [kycIdNumber, setKycIdNumber] = useState("");
  const [kycPhoneNumber, setKycPhoneNumber] = useState("");
  const [kycAddress, setKycAddress] = useState("");
  const [kycFrontFile, setKycFrontFile] = useState("");
  const [kycBackFile, setKycBackFile] = useState("");
  const [kycSelfieFile, setKycSelfieFile] = useState("");

  useEffect(() => {
    setPhoneScreen("grid");
    setShowCoinPackages(false);
    setTransferId("");
    setTransferAmount("");
    setTransferHistory([]);
    setSubAdminUserId("");
    setSubAdminList([
      { id: 101, userId: "sub_user77", role: "Sub Admin", totalCoin: 85000, totalDollar: 120.50 }
    ]);
    setBdMembersUserId("");
    setBdMembersList([
      { id: 102, userId: "bd_member99", role: "BD Member", totalCoin: 15000, totalDollar: 45.00 }
    ]);
    setAgencyUserId("");
    setAgencyList([
      { id: 103, userId: "agency_mod55", role: "Agency Member", totalCoin: 250000, totalDollar: 680.00 }
    ]);
    setDirectSellerUserId("");
    setDirectSellerList([
      { id: 104, userId: "seller_pro12", role: "Direct Seller", totalCoin: 42000, totalDollar: 88.00 }
    ]);
    setSendGiftUserId("");
    setSendingGiftId(null);
    setGiftCategory("headFrames");
    setKycFullName("John Doe");
    setKycDob("");
    setKycNationality("Bangladeshi");
    setKycIdType("National ID");
    setKycIdNumber("");
    setKycPhoneNumber("");
    setKycAddress("");
    setKycFrontFile("");
    setKycBackFile("");
    setKycSelfieFile("");
  }, [user?.id]);

  const combinedTeamList = useMemo(() => {
    return [
      ...subAdminList.map(item => ({ ...item, role: "Sub Admin", roomLevel: "Level 4" })),
      ...bdMembersList.map(item => ({ ...item, role: "BD Member", roomLevel: "Level 2" })),
      ...agencyList.map(item => ({ ...item, role: "Agency Member", roomLevel: "Level 6" })),
      ...directSellerList.map(item => ({ ...item, role: "Direct Seller", roomLevel: "Level 1" }))
    ];
  }, [subAdminList, bdMembersList, agencyList, directSellerList]);

  // Permissions state fallback
  const adminPerms = user.permissions || {
    income: true,
    broadcastData: true,
    bankAccount: true,
    inviteMember: true,
    buyCoin: true,
    sellCoin: true,
    rechargeCoin: true,
    subAdmin: true,
    bdMembers: true,
    agencyMember: true,
    directSeller: true,
    sendGift: true,
    teamMembers: true,
    platformPolicy: true,
    setting: true
  };

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    const amount = Number(transferAmount);
    if (!transferId.trim()) {
      Toast("error", "Please enter a valid target User ID");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      Toast("error", "Please enter a valid transfer amount");
      return;
    }
    const currentDollar = user.totalDollar || user.dollar || 0;
    if (amount > currentDollar) {
      Toast("error", "Insufficient dollar balance");
      return;
    }

    const updatedDollar = currentDollar - amount;
    const updatedUser = {
      ...user,
      totalDollar: updatedDollar,
      dollar: updatedDollar
    };

    onUpdateUser(updatedUser);

    const newTx = {
      toId: transferId,
      amount: amount,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString()
    };
    setTransferHistory((prev) => [newTx, ...prev]);
    setTransferId("");
    setTransferAmount("");
    Toast("success", `Transferred $${amount.toFixed(2)} to ${transferId} successfully.`);
  };


  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          {/* Page Header */}
          <div className="page-title mb-4">
            <div className="row align-items-center">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <button
                  className="btn btn-danger custom-btn mb-2 d-flex align-items-center gap-2"
                  onClick={onBack}
                  style={{ borderRadius: "50px", padding: "8px 20px" }}
                >
                  <i className="fas fa-chevron-left"></i> Go Back
                </button>
                <h3 className="text-light m-0 mt-2">
                  Access Control: {user.name || user.profileId}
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
                    <li className="breadcrumb-item">
                      <span className="text-danger cursor-pointer" onClick={onBack}>
                        Management
                      </span>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                      Access Control
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Centered Phone Simulator */}
          <div className="d-flex justify-content-center align-items-center py-3">
            <div style={phoneFrameStyle}>
              {/* Phone Notch */}
              <div style={phoneNotchStyle}></div>
              
              {/* Phone Screen Container */}
              <div style={phoneScreenStyle} className="phone-screen-scroll">
                {phoneScreen === "grid" && (
                  <>
                    {/* User Profile Header Card */}
                    <div style={headerCardStyle}>
                      <div style={{ position: "relative" }}>
                        <div style={{
                          width: "60px",
                          height: "60px",
                          borderRadius: "50%",
                          backgroundColor: "#ff3b82",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "bold",
                          fontSize: "20px"
                        }}>
                          {(user.name || user.profileId).substring(0, 2).toUpperCase()}
                        </div>
                        <span style={{
                          position: "absolute",
                          bottom: "2px",
                          right: "2px",
                          width: "12px",
                          height: "12px",
                          borderRadius: "50%",
                          backgroundColor: "#2ecc71",
                          border: "2px solid #ffffff"
                        }}></span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "14px", fontWeight: "800", color: "#2f3542" }}>
                          {user.name || "N/A"}
                        </span>
                        <span style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600" }}>
                          ID: {user.profileId || "816548693"}
                        </span>
                        <span style={{ fontSize: "10px", color: "#ff3b82", fontWeight: "700" }}>
                          Coins: {(user.totalSellerCoin || user.totalCoin || user.hostCoin || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Top 3 Grid Cards */}
                    <div style={gridCardStyle}>
                      <div className="row g-2">
                        {/* Income */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("income")}
                            style={gridItemStyle(true)}
                            title="Click to view Income details"
                          >
                            <div style={circleIconStyle("#ffa502")}>
                              <i className="fas fa-wallet"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Income</span>
                          </div>
                        </div>

                        {/* Broadcast Data */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("grid")}
                            style={gridItemStyle(adminPerms.broadcastData)}
                            title="Broadcast Data"
                          >
                            <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: adminPerms.broadcastData ? '#2ecc71' : '#e74c3c' }}></span>
                            <div style={circleIconStyle("#3498db")}>
                              <i className="fas fa-broadcast-tower"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Broadcast Data</span>
                          </div>
                        </div>

                        {/* Bank Account */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("bankAccount")}
                            style={gridItemStyle(true)}
                            title="Click to view Bank Account details"
                          >
                            <div style={circleIconStyle("#54a0ff")}>
                              <i className="fas fa-university"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Bank Account</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Remaining 13 Grid Cards */}
                    <div style={gridCardStyle}>
                      <div className="row g-2">
                        {/* Invite Member */}
                        <div className="col-4">
                          <div onClick={() => setPhoneScreen("grid")} style={gridItemStyle(adminPerms.inviteMember)}>
                            <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: adminPerms.inviteMember ? '#2ecc71' : '#e74c3c' }}></span>
                            <div style={circleIconStyle("#1dd1a1")}>
                              <i className="fas fa-user-plus"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Invite Member</span>
                          </div>
                        </div>

                        {/* Buy Coin */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("buyCoin")}
                            style={gridItemStyle(true)}
                            title="Click to view Request Buy Coin details"
                          >
                            <div style={circleIconStyle("#ff9f43")}>
                              <i className="fas fa-coins"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Buy Coin</span>
                          </div>
                        </div>

                        {/* Sell Coin */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("sellCoin")}
                            style={gridItemStyle(true)}
                            title="Click to view Request Sell Coin details"
                          >
                            <div style={circleIconStyle("#10ac84")}>
                              <i className="fas fa-dollar-sign"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Sell Coin</span>
                          </div>
                        </div>

                        {/* Recharge Coin */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("rechargeCoin")}
                            style={gridItemStyle(true)}
                            title="Click to view Recharge Coin details"
                          >
                            <div style={circleIconStyle("#0984e3")}>
                              <i className="fas fa-bolt"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Recharge Coin</span>
                          </div>
                        </div>

                        {/* Sub Admin */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("subAdmin")}
                            style={gridItemStyle(true)}
                            title="Click to view Sub Admin list"
                          >
                            <div style={circleIconStyle("#2ecc71")}>
                              <i className="fas fa-user-shield"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Sub Admin</span>
                          </div>
                        </div>

                        {/* BD Members */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("bdMembers")}
                            style={gridItemStyle(true)}
                            title="Click to view BD Members details"
                          >
                            <div style={circleIconStyle("#6c5ce7")}>
                              <i className="fas fa-users"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>BD Members</span>
                          </div>
                        </div>

                        {/* Agency Member */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("agencyMember")}
                            style={gridItemStyle(true)}
                            title="Click to view Agency Member details"
                          >
                            <div style={circleIconStyle("#3867d6")}>
                              <i className="fas fa-building"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Agency Member</span>
                          </div>
                        </div>

                        {/* Direct Seller */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("directSeller")}
                            style={gridItemStyle(true)}
                            title="Click to view Direct Seller details"
                          >
                            <div style={circleIconStyle("#2ecc71")}>
                              <i className="fas fa-store"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Direct Seller</span>
                          </div>
                        </div>

                        {/* Send Gift */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("sendGift")}
                            style={gridItemStyle(true)}
                            title="Click to view Send Gift details"
                          >
                            <div style={circleIconStyle("#2ecc71")}>
                              <i className="fas fa-gift"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send Gift</span>
                          </div>
                        </div>

                        {/* Team Members */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("teamMembers")}
                            style={gridItemStyle(true)}
                            title="Click to view Team Members"
                          >
                            <div style={circleIconStyle("#ff9ff3")}>
                              <i className="fas fa-sitemap"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Team Members</span>
                          </div>
                        </div>

                        {/* Platform Policy */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("platformPolicy")}
                            style={gridItemStyle(true)}
                            title="Click to view Platform Policy"
                          >
                            <div style={circleIconStyle("#2e86de")}>
                              <i className="fas fa-file-contract"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Platform Policy</span>
                          </div>
                        </div>

                        {/* Setting */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("setting")}
                            style={gridItemStyle(true)}
                            title="Click to view Settings"
                          >
                            <div style={circleIconStyle("#8395a7")}>
                              <i className="fas fa-cog"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Setting</span>
                          </div>
                        </div>

                        {/* KYC Verification */}
                        <div className="col-4">
                          <div
                            onClick={() => setPhoneScreen("kycVerification")}
                            style={gridItemStyle(true)}
                            title="Click to view KYC Verification"
                          >
                            <div style={circleIconStyle("#ffa801")}>
                              <i className="fas fa-id-card"></i>
                            </div>
                            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>KYC Verification</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {phoneScreen === "income" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>INCOME</span>
                      <button
                        onClick={() => setPhoneScreen("grid")}
                        className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                        style={{ fontSize: "12px", fontWeight: "700" }}
                      >
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>

                    {/* Balance Cards */}
                    <div style={{ display: "flex", gap: "10px" }}>
                      <div style={{
                        flex: 1,
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px"
                      }}>
                        <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Total Dollars</span>
                        <span style={{ fontSize: "16px", fontWeight: "800", color: "#2f3542" }}>
                          ${(user.totalDollar || user.dollar || 0).toFixed(2)}
                        </span>
                      </div>
                      <div style={{
                        flex: 1,
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px"
                      }}>
                        <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Total Coins</span>
                        <span style={{ fontSize: "16px", fontWeight: "800", color: "#ff3b82" }}>
                          {(user.totalSellerCoin || user.totalCoin || user.hostCoin || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Quick Transfer Button */}
                    <button
                      onClick={() => setPhoneScreen("transfer")}
                      className="btn btn-primary btn-sm d-flex align-items-center justify-content-center gap-2 py-2"
                      style={{ borderRadius: "10px", fontSize: "11px", fontWeight: "700", backgroundColor: "#9b5de5", border: "none" }}
                    >
                      <i className="fas fa-paper-plane"></i> Send Coins
                    </button>
                  </div>
                )}

                {phoneScreen === "transfer" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND COINS</span>
                      <button
                        onClick={() => setPhoneScreen("income")}
                        className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                        style={{ fontSize: "12px", fontWeight: "700" }}
                      >
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>

                    {/* Transfer Input Form */}
                    <div style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "16px",
                      padding: "16px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                    }}>
                      <form onSubmit={handleTransferSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div>
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Target User ID</label>
                          <input
                            type="text"
                            placeholder="Enter User ID..."
                            value={transferId}
                            onChange={(e) => setTransferId(e.target.value)}
                            style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Transfer Amount (Dollars)</label>
                          <input
                            type="number"
                            placeholder="0.00"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                          />
                        </div>
                        <button
                          type="submit"
                          className="btn btn-success btn-sm w-100 py-2 mt-2"
                          style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px" }}
                        >
                          Confirm & Send
                        </button>
                      </form>
                    </div>

                    {/* Transfer History list */}
                    {transferHistory.length > 0 && (
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        maxHeight: "180px",
                        overflowY: "auto"
                      }}>
                        <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: "800", marginBottom: "8px", borderBottom: "1px solid #f1f2f6", paddingBottom: "4px" }}>RECENT TRANSACTIONS</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          {transferHistory.map((tx, idx) => (
                            <div key={idx} className="d-flex justify-content-between align-items-center" style={{ fontSize: "9px", borderBottom: "1px solid #fafafa", paddingBottom: "4px" }}>
                              <div style={{ display: "flex", flexDirection: "column" }}>
                                <span style={{ fontWeight: "800", color: "#2f3542" }}>To: {tx.toId}</span>
                                <span style={{ color: "#a4b0be", fontSize: "7.5px" }}>{tx.date}</span>
                              </div>
                              <span style={{ fontWeight: "800", color: "#ff4757" }}>-${tx.amount.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Other simulated views */}
                {phoneScreen === "buyCoin" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST BUY COIN</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Coin Amount</label>
                      <input type="number" placeholder="Enter coins..." style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                      <button onClick={() => { Toast("success", "Buy Coin request submitted successfully."); setPhoneScreen("grid"); }} className="btn btn-primary btn-sm w-100 py-2 mt-3" style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px" }}>Submit Request</button>
                    </div>
                  </div>
                )}

                {phoneScreen === "sellCoin" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST SELL COIN</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Coin Amount</label>
                      <input type="number" placeholder="Enter coins..." style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                      <button onClick={() => { Toast("success", "Sell Coin request submitted successfully."); setPhoneScreen("grid"); }} className="btn btn-success btn-sm w-100 py-2 mt-3" style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px" }}>Submit Request</button>
                    </div>
                  </div>
                )}

                {phoneScreen === "rechargeCoin" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>RECHARGE COIN</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-1" style={{ borderBottom: "1px solid #f1f2f6" }}>
                        <span style={{ fontSize: "9px", fontWeight: "800", color: "#2f3542" }}>RECHARGE PACKAGES</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        {[
                          { coins: "10,000 Coins", price: "$0.99" },
                          { coins: "50,000 Coins", price: "$4.99" },
                          { coins: "100,000 Coins", price: "$9.99" },
                          { coins: "500,000 Coins", price: "$49.99" }
                        ].map((pkg, idx) => (
                          <div key={idx} className="d-flex justify-content-between align-items-center p-2" style={{ border: "1px solid #f1f2f6", borderRadius: "8px", fontSize: "9.5px", fontWeight: "700" }}>
                            <span>{pkg.coins}</span>
                            <button onClick={() => { Toast("success", `Recharged ${pkg.coins} successfully.`); setPhoneScreen("grid"); }} className="btn btn-primary btn-sm px-3 py-1" style={{ fontSize: "8px", borderRadius: "4px", backgroundColor: "#3867d6" }}>{pkg.price}</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub Admin Adding simulation inside phone */}
                {phoneScreen === "subAdmin" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB ADMIN</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <div className="row g-2">
                        <div className="col-12">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                          <input type="text" placeholder="Enter User ID..." value={subAdminUserId} onChange={(e) => setSubAdminUserId(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                        </div>
                        <div className="col-12 mt-2 text-end">
                          <button onClick={() => { if (subAdminUserId.trim()) { setSubAdminList(prev => [...prev, { id: Date.now(), userId: subAdminUserId.trim(), role: "Sub Admin", totalCoin: 0, totalDollar: 0 }]); setSubAdminUserId(""); Toast("success", "Sub Admin added successfully!"); } else { Toast("error", "Please enter a valid User ID"); } }} className="btn btn-primary btn-sm" style={{ fontSize: "9.5px", fontWeight: "700" }}>+ Add Member</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneScreen === "bdMembers" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BD MEMBERS</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <div className="row g-2">
                        <div className="col-12">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                          <input type="text" placeholder="Enter User ID..." value={bdMembersUserId} onChange={(e) => setBdMembersUserId(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                        </div>
                        <div className="col-12 mt-2 text-end">
                          <button onClick={() => { if (bdMembersUserId.trim()) { setBdMembersList(prev => [...prev, { id: Date.now(), userId: bdMembersUserId.trim(), role: "BD Member", totalCoin: 0, totalDollar: 0 }]); setBdMembersUserId(""); Toast("success", "BD Member added successfully!"); } else { Toast("error", "Please enter a valid User ID"); } }} className="btn btn-primary btn-sm" style={{ fontSize: "9.5px", fontWeight: "700" }}>+ Add Member</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneScreen === "agencyMember" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>AGENCY MEMBER</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <div className="row g-2">
                        <div className="col-12">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                          <input type="text" placeholder="Enter User ID..." value={agencyUserId} onChange={(e) => setAgencyUserId(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                        </div>
                        <div className="col-12 mt-2 text-end">
                          <button onClick={() => { if (agencyUserId.trim()) { setAgencyList(prev => [...prev, { id: Date.now(), userId: agencyUserId.trim(), role: "Agency Member", totalCoin: 0, totalDollar: 0 }]); setAgencyUserId(""); Toast("success", "Agency Member added successfully!"); } else { Toast("error", "Please enter a valid User ID"); } }} className="btn btn-primary btn-sm" style={{ fontSize: "9.5px", fontWeight: "700" }}>+ Add Member</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneScreen === "directSeller" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>DIRECT SELLER</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)" }}>
                      <div className="row g-2">
                        <div className="col-12">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                          <input type="text" placeholder="Enter User ID..." value={directSellerUserId} onChange={(e) => setDirectSellerUserId(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10.5px", borderRadius: "6px", border: "1px solid #ced4da" }} />
                        </div>
                        <div className="col-12 mt-2 text-end">
                          <button onClick={() => { if (directSellerUserId.trim()) { setDirectSellerList(prev => [...prev, { id: Date.now(), userId: directSellerUserId.trim(), role: "Direct Seller", totalCoin: 0, totalDollar: 0 }]); setDirectSellerUserId(""); Toast("success", "Direct Seller added successfully!"); } else { Toast("error", "Please enter a valid User ID"); } }} className="btn btn-primary btn-sm" style={{ fontSize: "9.5px", fontWeight: "700" }}>+ Add Member</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Send Gift Category Clickability & Item Prompts */}
                {phoneScreen === "sendGift" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND GIFT</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>

                    <div className="d-flex gap-2">
                      {/* Sidebar */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px", width: "80px" }}>
                        {[
                          { id: "headFrames", label: "Head Frames" },
                          { id: "animation", label: "Animation" },
                          { id: "medals", label: "Medals" },
                          { id: "profileTheme", label: "Profile Theme" }
                        ].map((cat) => (
                          <div key={cat.id} onClick={() => setGiftCategory(cat.id)} style={{ fontSize: "8.5px", padding: "6px 4px", borderRadius: "6px", backgroundColor: giftCategory === cat.id ? "#3867d6" : "#ffffff", color: giftCategory === cat.id ? "#ffffff" : "#2f3542", fontWeight: "700", textAlign: "center", cursor: "pointer", border: "1px solid #f1f2f6" }}>
                            {cat.label}
                          </div>
                        ))}
                      </div>

                      {/* Items Grid */}
                      <div style={{ flex: 1, backgroundColor: "#ffffff", borderRadius: "12px", padding: "10px", maxHeight: "250px", overflowY: "auto" }}>
                        <div className="row g-2">
                          {[
                            { id: 1, name: "Gold Frame", price: "2,000", icon: "fa-crown", cat: "headFrames" },
                            { id: 2, name: "VIP Ring", price: "5,000", icon: "fa-ring", cat: "headFrames" },
                            { id: 3, name: "Fire Dragon", price: "50,000", icon: "fa-dragon", cat: "animation" },
                            { id: 4, name: "Luxury Car", price: "80,000", icon: "fa-car", cat: "animation" },
                            { id: 5, name: "Super Star", price: "10,000", icon: "fa-medal", cat: "medals" },
                            { id: 6, name: "Elite Host", price: "15,000", icon: "fa-award", cat: "medals" },
                            { id: 7, name: "Dark Theme", price: "8,000", icon: "fa-palette", cat: "profileTheme" }
                          ].filter(item => item.cat === giftCategory).map((gift) => (
                            <div key={gift.id} className="col-6">
                              <div style={{ border: "1.5px solid #f1f2f6", borderRadius: "8px", padding: "6px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                                <i className={`fas ${gift.icon} text-warning`} style={{ fontSize: "14px" }}></i>
                                <span style={{ fontSize: "7.5px", fontWeight: "800", color: "#2f3542" }}>{gift.name}</span>
                                <span style={{ fontSize: "7px", color: "#ff3b82", fontWeight: "700" }}>{gift.price} c</span>
                                <button onClick={() => setSendingGiftId(gift.id)} className="btn btn-primary btn-sm w-100 mt-1" style={{ fontSize: "7px", padding: "2px 0", borderRadius: "4px", backgroundColor: "#3867d6" }}>Send</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Inline ID input prompt */}
                    {sendingGiftId !== null && (
                      <div style={{ backgroundColor: "#e8f0fe", borderRadius: "10px", padding: "10px", marginTop: "4px" }}>
                        <div style={{ fontSize: "8.5px", fontWeight: "800", color: "#3867d6", marginBottom: "6px" }}>ENTER RECIPIENT ID</div>
                        <div className="d-flex gap-2">
                          <input type="text" placeholder="Recipient User ID..." value={sendGiftUserId} onChange={(e) => setSendGiftUserId(e.target.value)} style={{ flex: 1, padding: "4px 8px", fontSize: "10px", borderRadius: "6px", border: "1px solid #ced4da", height: "28px" }} />
                          <button onClick={() => { if (sendGiftUserId.trim()) { Toast("success", `Gift sent to ${sendGiftUserId.trim()} successfully.`); setSendGiftUserId(""); setSendingGiftId(null); } else { Toast("error", "Please enter a valid User ID"); } }} className="btn btn-success btn-sm px-3" style={{ fontSize: "9px", height: "28px" }}>Send</button>
                          <button onClick={() => setSendingGiftId(null)} className="btn btn-secondary btn-sm" style={{ fontSize: "9px", height: "28px" }}>Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Team Members Unified View */}
                {phoneScreen === "teamMembers" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TEAM MEMBERS</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>

                    <div style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "12px",
                      padding: "10px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                      maxHeight: "350px",
                      overflowY: "auto"
                    }}>
                      <table className="table table-borderless m-0 align-middle" style={{ fontSize: "8px" }}>
                        <thead>
                          <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                            <th className="ps-0" style={{ padding: "4px" }}>PROFILE & HIERARCHY</th>
                            <th style={{ padding: "4px" }}>ROLE</th>
                            <th style={{ padding: "4px" }}>USER ID</th>
                            <th style={{ padding: "4px" }}>COIN / ROOM LEVEL</th>
                            <th className="pe-0 text-end" style={{ padding: "4px" }}>TOTAL DOLLARS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {combinedTeamList.map((m) => (
                            <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                              <td className="ps-0" style={{ padding: "8px 4px" }}>
                                <div className="d-flex align-items-center gap-2">
                                  <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                    {m.userId.substring(0, 2).toUpperCase()}
                                  </div>
                                  <span style={{ fontWeight: "700", color: "#2f3542" }}>{m.userId}</span>
                                </div>
                              </td>
                              <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                              <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                              <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{m.totalCoin.toLocaleString()} / {m.roomLevel}</td>
                              <td className="pe-0 text-end" style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${m.totalDollar.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Platform Policy */}
                {phoneScreen === "platformPolicy" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>PLATFORM POLICY</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>

                    <div style={{ backgroundColor: "#2f3542", borderRadius: "12px", padding: "12px 14px", display: "flex", justifyTarget: "space-between", justifyContent: "space-between", alignItems: "center", color: "#ffffff" }}>
                      <div>
                        <div style={{ fontSize: "12px", fontWeight: "800" }}>Target User: {user.name || user.profileId}</div>
                        <div style={{ fontSize: "9px", color: "#a4b0be", marginTop: "2px" }}>User ID: {user.profileId || "816548693"}</div>
                      </div>
                      <div style={{ backgroundColor: "#2ecc71", color: "#ffffff", fontSize: "10px", fontWeight: "800", borderRadius: "6px", padding: "6px 10px" }}>0 Coins Collected</div>
                    </div>

                    <div style={{ backgroundColor: "#e8f0fe", border: "1px solid #d2e3fc", borderRadius: "8px", padding: "10px", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                      <i className="fas fa-info-circle text-primary" style={{ fontSize: "12px", marginTop: "2px" }}></i>
                      <span style={{ fontSize: "9px", color: "#1a73e8", fontWeight: "600", lineHeight: "1.3" }}>
                        <strong>Validity Period:</strong> 15 days per cycle. Complete any level to start your timer. Progress resets to Level 1 after each 15-day window.
                      </span>
                    </div>

                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)", overflowX: "auto" }}>
                      <table className="table table-borderless m-0 align-middle" style={{ fontSize: "8.5px", minWidth: "300px" }}>
                        <thead>
                          <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6", fontWeight: "800" }}>
                            <th style={{ padding: "4px" }}>Level</th>
                            <th style={{ padding: "4px" }}>Validity</th>
                            <th style={{ padding: "4px" }}>Target (Coins)</th>
                            <th style={{ padding: "4px" }}>Host Dollar</th>
                            <th style={{ padding: "4px" }}>Commission</th>
                            <th style={{ padding: "4px" }}>Current Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr style={{ backgroundColor: "#fff9e6", borderRadius: "8px", borderBottom: "1px solid #f1f2f6" }}>
                            <td style={{ padding: "8px 4px", fontWeight: "800", color: "#d35400" }}>LV 1</td>
                            <td style={{ padding: "8px 4px", color: "#2f3542", fontWeight: "600" }}>15 Days</td>
                            <td style={{ padding: "8px 4px", color: "#3867d6", fontWeight: "700" }}>10,000</td>
                            <td style={{ padding: "8px 4px", color: "#2f3542", fontWeight: "700" }}>$10.00</td>
                            <td style={{ padding: "8px 4px", color: "#2ecc71", fontWeight: "800" }}>$0.20 (2%)</td>
                            <td style={{ padding: "8px 4px" }}>
                              <div style={{ width: "80px" }}>
                                <div style={{ height: "4px", backgroundColor: "#e0e0e0", borderRadius: "2px", overflow: "hidden" }}>
                                  <div style={{ width: "0%", height: "100%", backgroundColor: "#e67e22" }}></div>
                                </div>
                                <div style={{ fontSize: "7.5px", color: "#747d8c", marginTop: "2px", fontWeight: "600" }}>0 / 10,000</div>
                              </div>
                            </td>
                          </tr>
                          {[
                            { lvl: "LV 2", target: "20,000", dollar: "$20.00", comm: "$0.40 (2%)" },
                            { lvl: "LV 3", target: "30,000", dollar: "$30.00", comm: "$0.60 (2%)" },
                            { lvl: "LV 4", target: "40,000", dollar: "$40.00", comm: "$1.20 (3%)" },
                            { lvl: "LV 5", target: "50,000", dollar: "$50.00", comm: "$1.50 (3%)" },
                            { lvl: "LV 6", target: "60,000", dollar: "$60.00", comm: "$1.80 (3%)" },
                            { lvl: "LV 7", target: "70,000", dollar: "$70.00", comm: "$1.40 (2%)" },
                            { lvl: "LV 8", target: "80,000", dollar: "$80.00", comm: "$1.60 (2%)" }
                          ].map((row) => (
                            <tr key={row.lvl} style={{ borderBottom: "1px solid #f1f2f6" }}>
                              <td style={{ padding: "8px 4px", fontWeight: "800", color: "#2f3542" }}>{row.lvl}</td>
                              <td style={{ padding: "8px 4px", color: "#747d8c", fontWeight: "600" }}>15 Days</td>
                              <td style={{ padding: "8px 4px", color: "#3867d6", fontWeight: "700" }}>{row.target}</td>
                              <td style={{ padding: "8px 4px", color: "#2f3542", fontWeight: "600" }}>{row.dollar}</td>
                              <td style={{ padding: "8px 4px", color: "#2ecc71", fontWeight: "700" }}>{row.comm}</td>
                              <td style={{ padding: "8px 4px", color: "#747d8c", fontWeight: "600" }}>
                                <i className="fas fa-user-clock text-muted me-1" style={{ fontSize: "8px" }}></i> Pending
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {phoneScreen === "setting" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SETTING</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "24px 16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)", textAlign: "center" }}>
                      <button onClick={() => { if (window.confirm("Are you sure you want to leave the agency?")) { Toast("success", "Request to leave the agency submitted successfully."); } }} className="btn btn-danger btn-sm w-100" style={{ fontSize: "11px", fontWeight: "700", padding: "10px 0", borderRadius: "8px" }}>Leave the Agency</button>
                    </div>
                  </div>
                )}

                {phoneScreen === "bankAccount" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BANK ACCOUNT</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div className="d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6", paddingBottom: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Linked Bank Account</span>
                        <span style={{ fontSize: "8px", color: "#2ecc71", backgroundColor: "#e8fdf0", padding: "2px 6px", borderRadius: "4px", fontWeight: "700" }}>Active</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "10px" }}>
                        <div className="d-flex justify-content-between"><span style={{ color: "#747d8c", fontWeight: "600" }}>Bank Name:</span><span style={{ color: "#2f3542", fontWeight: "700" }}>Islamic Bank Bangladesh PLC</span></div>
                        <div className="d-flex justify-content-between"><span style={{ color: "#747d8c", fontWeight: "600" }}>Account Holder:</span><span style={{ color: "#2f3542", fontWeight: "700" }}>{user.name || "Vikas Kumar"}</span></div>
                        <div className="d-flex justify-content-between"><span style={{ color: "#747d8c", fontWeight: "600" }}>Account No:</span><span style={{ color: "#2f3542", fontWeight: "700" }}>xxxx xxxx xxxx 8472</span></div>
                        <div className="d-flex justify-content-between"><span style={{ color: "#747d8c", fontWeight: "600" }}>Branch:</span><span style={{ color: "#2f3542", fontWeight: "700" }}>Dhaka Main Branch</span></div>
                      </div>
                    </div>
                  </div>
                )}

                {phoneScreen === "kycVerification" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>KYC VERIFICATION</span>
                      <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm text-primary p-0 border-0 bg-none" style={{ fontSize: "12px", fontWeight: "700" }}>
                        <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                      </button>
                    </div>
                    <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)", maxHeight: "560px", overflowY: "auto" }} className="phone-screen-scroll">
                      <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "16px" }}>KYC Verification</h6>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Full Name</label>
                            <input type="text" value={kycFullName} onChange={(e) => setKycFullName(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }} />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Date of Birth</label>
                            <input type="date" value={kycDob} onChange={(e) => setKycDob(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }} />
                          </div>
                        </div>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Nationality</label>
                            <input type="text" value={kycNationality} onChange={(e) => setKycNationality(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }} />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Type</label>
                            <select value={kycIdType} onChange={(e) => setKycIdType(e.target.value)} style={{ width: "100%", padding: "4px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}>
                              <option value="Passport">Passport</option>
                              <option value="National ID">National ID</option>
                              <option value="Driving License">Driving License</option>
                            </select>
                          </div>
                        </div>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Number</label>
                            <input type="text" placeholder="Enter ID number" value={kycIdNumber} onChange={(e) => setKycIdNumber(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }} />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Phone Number</label>
                            <input type="text" placeholder="+880xxxxxxxxxx" value={kycPhoneNumber} onChange={(e) => setKycPhoneNumber(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }} />
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Residential Address</label>
                          <textarea rows="2" placeholder="123 Main Street, City, Country" value={kycAddress} onChange={(e) => setKycAddress(e.target.value)} style={{ width: "100%", padding: "6px 8px", fontSize: "10px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}></textarea>
                        </div>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Front</label>
                            <input type="file" onChange={(e) => setKycFrontFile(e.target.files[0]?.name || "")} style={{ fontSize: "8px", width: "100%" }} />
                            {kycFrontFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycFrontFile}</div>}
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Back</label>
                            <input type="file" onChange={(e) => setKycBackFile(e.target.files[0]?.name || "")} style={{ fontSize: "8px", width: "100%" }} />
                            {kycBackFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycBackFile}</div>}
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Selfie with ID</label>
                          <input type="file" onChange={(e) => setKycSelfieFile(e.target.files[0]?.name || "")} style={{ fontSize: "8px", width: "100%" }} />
                          {kycSelfieFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycSelfieFile}</div>}
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-2">
                          <button onClick={() => { setKycFullName("John Doe"); setKycDob(""); setKycNationality("Bangladeshi"); setKycIdType("National ID"); setKycIdNumber(""); setKycPhoneNumber(""); setKycAddress(""); setKycFrontFile(""); setKycBackFile(""); setKycSelfieFile(""); Toast("success", "KYC fields reset successfully."); }} className="btn btn-secondary btn-sm" style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px" }}>Reset</button>
                          <button onClick={() => { if (!kycFullName || !kycIdNumber || !kycPhoneNumber) { Toast("error", "Please fill in all required fields (Name, ID, Phone)."); return; } Toast("success", "KYC documents submitted successfully!"); setPhoneScreen("grid"); }} className="btn btn-primary btn-sm" style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px", backgroundColor: "#3867d6" }}>SUBMIT KYC</button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PhoneSimulator;
