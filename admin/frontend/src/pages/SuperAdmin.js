import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Toast } from "../util/Toast";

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

const SuperAdmin = () => {
  const [search, setSearch] = useState("");
  const [viewingAdmin, setViewingAdmin] = useState(null);
  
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
    setSubAdminList([]);
    setBdMembersUserId("");
    setBdMembersList([]);
    setAgencyUserId("");
    setAgencyList([]);
    setDirectSellerUserId("");
    setDirectSellerList([]);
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
  }, [viewingAdmin?.id]);

  const [superAdmins, setSuperAdmins] = useState([
    {
      id: 1,
      name: "Vikas Kumar",
      profileId: "65f33a8bf0",
      email: "vikaskumar642@gmail.com",
      phoneNumber: "017200501526",
      totalBd: 0,
      totalAgency: 0,
      totalSubAdmin: 0,
      totalDirectSeller: 0,
      totalCoinSeller: 0,
      totalDollar: 0,
      totalSellerCoin: 1000000,
      joinedDate: "2026-06-14",
      city: "",
      stateProvince: "",
      zipCode: "",
      address: "",
      country: "Bangladesh",
      image: null,
      permissions: {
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
      }
    }
  ]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    profileId: "",
    email: "",
    phoneNumber: "",
    totalDollar: "0",
    totalCoin: "0",
    city: "",
    stateProvince: "",
    zipCode: "",
    address: "",
    country: "Bangladesh",
    password: "",
    image: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, image: URL.createObjectURL(e.target.files[0]) }));
    }
  };

  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      name: "",
      profileId: Math.random().toString(36).substring(2, 12),
      email: "",
      phoneNumber: "",
      totalDollar: "0",
      totalCoin: "0",
      city: "",
      stateProvince: "",
      zipCode: "",
      address: "",
      country: "Bangladesh",
      password: "",
      image: null
    });
    setIsModalOpen(true);
  };

  const openEditModal = (admin) => {
    setModalMode("edit");
    setEditingId(admin.id);
    setFormData({
      name: admin.name,
      profileId: admin.profileId,
      email: admin.email,
      phoneNumber: admin.phoneNumber,
      totalDollar: admin.totalDollar.toString(),
      totalCoin: admin.totalSellerCoin.toString(),
      city: admin.city,
      stateProvince: admin.stateProvince,
      zipCode: admin.zipCode,
      address: admin.address,
      country: admin.country,
      password: "",
      image: admin.image
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (modalMode === "add") {
      const newAdmin = {
        id: Date.now(),
        name: formData.name,
        profileId: formData.profileId,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        totalBd: 0,
        totalAgency: 0,
        totalSubAdmin: 0,
        totalDirectSeller: 0,
        totalCoinSeller: 0,
        totalDollar: parseFloat(formData.totalDollar) || 0,
        totalSellerCoin: parseInt(formData.totalCoin) || 0,
        joinedDate: new Date().toISOString().split("T")[0],
        city: formData.city,
        stateProvince: formData.stateProvince,
        zipCode: formData.zipCode,
        address: formData.address,
        country: formData.country,
        image: formData.image,
        permissions: {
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
        }
      };
      setSuperAdmins((prev) => [...prev, newAdmin]);
    } else {
      setSuperAdmins((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name,
                profileId: formData.profileId,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
                totalDollar: parseFloat(formData.totalDollar) || 0,
                totalSellerCoin: parseInt(formData.totalCoin) || 0,
                city: formData.city,
                stateProvince: formData.stateProvince,
                zipCode: formData.zipCode,
                address: formData.address,
                country: formData.country,
                image: formData.image
              }
            : item
        )
      );
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this Super Admin?")) {
      setSuperAdmins((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const togglePermission = (permissionKey) => {
    if (!viewingAdmin) return;
    
    const updatedPermissions = {
      ...viewingAdmin.permissions,
      [permissionKey]: !viewingAdmin.permissions[permissionKey]
    };
    
    const updatedAdmin = {
      ...viewingAdmin,
      permissions: updatedPermissions
    };
    
    // Update main list
    setSuperAdmins((prev) =>
      prev.map((item) => (item.id === viewingAdmin.id ? updatedAdmin : item))
    );
    
    // Update viewing state
    setViewingAdmin(updatedAdmin);
    
    // Show toast notification
    const status = updatedPermissions[permissionKey] ? "granted" : "revoked";
    const displayName = permissionKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    Toast(
      updatedPermissions[permissionKey] ? "success" : "warning",
      `${displayName} access ${status} successfully.`
    );
  };

  const handleExchangeCoins = (cost, coins) => {
    if (!viewingAdmin) return;
    if (viewingAdmin.totalDollar < cost) {
      Toast("error", "Insufficient balance to exchange gold coins.");
      return;
    }

    const updatedDollar = viewingAdmin.totalDollar - cost;
    const updatedCoins = viewingAdmin.totalSellerCoin + coins;

    const updatedAdmin = {
      ...viewingAdmin,
      totalDollar: updatedDollar,
      totalSellerCoin: updatedCoins
    };

    // Update main list
    setSuperAdmins((prev) =>
      prev.map((item) => (item.id === viewingAdmin.id ? updatedAdmin : item))
    );

    // Update viewing state
    setViewingAdmin(updatedAdmin);

    Toast("success", `Exchanged $${cost.toFixed(2)} for ${coins.toLocaleString()} coins successfully.`);
  };

  const handleSendTransfer = () => {
    if (!viewingAdmin) return;
    if (!transferId.trim()) {
      Toast("error", "Please enter a valid Member ID.");
      return;
    }
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      Toast("error", "Please enter a valid transfer amount.");
      return;
    }
    if (viewingAdmin.totalDollar < amount) {
      Toast("error", "Insufficient dollar balance for this transfer.");
      return;
    }

    const updatedDollar = viewingAdmin.totalDollar - amount;

    const updatedAdmin = {
      ...viewingAdmin,
      totalDollar: updatedDollar
    };

    // Update main list
    setSuperAdmins((prev) =>
      prev.map((item) => (item.id === viewingAdmin.id ? updatedAdmin : item))
    );

    // Update viewing state
    setViewingAdmin(updatedAdmin);

    // Add to transfer history
    const newTx = {
      toId: transferId,
      amount: amount,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString()
    };
    setTransferHistory((prev) => [newTx, ...prev]);

    // Clear inputs
    setTransferId("");
    setTransferAmount("");

    Toast("success", `Transferred $${amount.toFixed(2)} to ${transferId} successfully.`);
  };

  const filteredAdmins = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return superAdmins;
    return superAdmins.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.phoneNumber.toLowerCase().includes(query) ||
        item.profileId.toLowerCase().includes(query)
    );
  }, [superAdmins, search]);

  const combinedTeamList = useMemo(() => {
    return [
      ...subAdminList.map(item => ({ ...item, role: "Sub Admin", roomLevel: "Level 4" })),
      ...bdMembersList.map(item => ({ ...item, role: "BD Member", roomLevel: "Level 2" })),
      ...agencyList.map(item => ({ ...item, role: "Agency Member", roomLevel: "Level 6" })),
      ...directSellerList.map(item => ({ ...item, role: "Direct Seller", roomLevel: "Level 1" }))
    ];
  }, [subAdminList, bdMembersList, agencyList, directSellerList]);

  if (viewingAdmin) {
    const adminPerms = viewingAdmin.permissions || {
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
                    onClick={() => setViewingAdmin(null)}
                    style={{ borderRadius: "50px", padding: "8px 20px" }}
                  >
                    <i className="fas fa-chevron-left"></i> Go Back
                  </button>
                  <h3 className="text-light m-0 mt-2">
                    Access Control: {viewingAdmin.name}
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
                        <span className="text-danger cursor-pointer" onClick={() => setViewingAdmin(null)}>
                          Super Admin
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
                        <img
                          src={viewingAdmin.image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                          alt={viewingAdmin.name}
                          style={avatarStyle}
                        />
                        <div style={{ flex: 1 }}>
                          <h5 style={{ margin: 0, fontWeight: "700", fontSize: "16px" }}>{viewingAdmin.name}</h5>
                          <p style={{ margin: 0, fontSize: "11px", color: "#747d8c", fontWeight: "500" }}>User ID: #{viewingAdmin.profileId ? viewingAdmin.profileId.substring(0, 8) : viewingAdmin.id}</p>
                          <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
                            <span style={{ fontSize: "10px", padding: "2px 8px", backgroundColor: "#f1f2f6", borderRadius: "10px", fontWeight: "600", color: "#2f3542", display: "inline-flex", alignItems: "center" }}>
                              <i className="fas fa-key text-warning" style={{ fontSize: "8px", marginRight: "3px" }}></i>Superadmin
                            </span>
                            <span style={{ fontSize: "10px", padding: "2px 8px", backgroundColor: "#f1f2f6", borderRadius: "10px", fontWeight: "600", color: "#2f3542", display: "inline-flex", alignItems: "center" }}>
                              <i className="fas fa-shield-alt text-primary" style={{ fontSize: "8px", marginRight: "3px" }}></i>Admin:
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Top Row Cards: Income, Broadcast, Bank */}
                      <div style={gridCardStyle}>
                        <div className="row g-2">
                          {/* Income */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("income")}
                              style={gridItemStyle(true)}
                              title="Click to view Income details"
                            >
                              <div style={circleIconStyle("#ff9f43")}>
                                <i className="fas fa-wallet"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Income</span>
                            </div>
                          </div>

                          {/* Broadcast Data */}
                          <div className="col-4">
                            <div
                              onClick={() => togglePermission("broadcastData")}
                              style={gridItemStyle(adminPerms.broadcastData)}
                              title="Click to toggle permission"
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
                              onClick={() => setPhoneScreen("kycVerification")}
                              style={gridItemStyle(true)}
                              title="Click to view KYC Verification details"
                            >
                              <div style={circleIconStyle("#54a0ff")}>
                                <i className="fas fa-university"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Bank Account</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Remaining 12 Grid Cards */}
                      <div style={gridCardStyle}>
                        <div className="row g-2">
                          {/* Invite Member */}
                          <div className="col-4">
                            <div onClick={() => togglePermission("inviteMember")} style={gridItemStyle(adminPerms.inviteMember)}>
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
                              <div style={circleIconStyle("#10ac84")}>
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
                              title="Click to view Sub Admin members"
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
                              title="Click to view BD members"
                            >
                              <div style={circleIconStyle("#5f27cd")}>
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
                              title="Click to view Agency members"
                            >
                              <div style={circleIconStyle("#341f97")}>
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
                              title="Click to view Direct Seller members"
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

                      {/* Balance Card */}
                      <div style={{
                        background: "linear-gradient(135deg, #706fd3, #4784eb)",
                        borderRadius: "16px",
                        padding: "16px",
                        color: "#ffffff",
                        boxShadow: "0 8px 16px rgba(112, 111, 211, 0.2)",
                        position: "relative",
                        minHeight: "120px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between"
                      }}>
                        <div>
                          <div className="d-flex justify-content-between align-items-center">
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.8 }}>My Balance</span>
                            <i className="fas fa-credit-card" style={{ opacity: 0.8, fontSize: "14px" }}></i>
                          </div>
                          <h3 className="m-0 mt-1 font-weight-bold" style={{ fontSize: "24px" }}>
                            0.00
                          </h3>
                        </div>
                        <div className="d-flex justify-content-between align-items-end mt-3">
                          <div>
                            <span style={{ fontSize: "9px", opacity: 0.7, display: "block" }}>Card Holder</span>
                            <span style={{ fontSize: "12px", fontWeight: "700" }}>{viewingAdmin.name}</span>
                          </div>
                          <div className="text-end">
                            <span style={{ fontSize: "9px", opacity: 0.7, display: "block" }}>Account No</span>
                            <span style={{ fontSize: "12px", fontWeight: "700", fontFamily: "monospace" }}>
                              ---- ---- ----
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Manage Your Funds */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px"
                      }}>
                        <h6 style={{ margin: 0, fontWeight: "800", color: "#4a69bd", fontSize: "13px", textAlign: "center" }}>Manage Your Funds</h6>
                        
                        <button
                          onClick={() => setPhoneScreen("transfer")}
                          className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                          style={{
                            backgroundColor: "#4a69bd",
                            borderColor: "#4a69bd",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "10px",
                            fontSize: "13px"
                          }}
                        >
                          <i className="fas fa-exchange-alt"></i> Transfer
                        </button>

                        <button
                          onClick={() => setShowCoinPackages(!showCoinPackages)}
                          className="btn btn-warning d-flex align-items-center justify-content-center gap-2 text-white"
                          style={{
                            backgroundColor: "#f39c12",
                            borderColor: "#f39c12",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "10px",
                            fontSize: "13px"
                          }}
                        >
                          <i className="fas fa-coins"></i> Exchange Gold Coins
                        </button>

                        <p style={{ margin: 0, fontSize: "10px", color: "#747d8c", textAlign: "center", lineHeight: "1.4" }}>
                          Quickly transfer your funds or convert your gold coins into balance
                        </p>
                      </div>

                      {/* Available Coin Packages */}
                      {showCoinPackages && (
                        <div style={{
                          backgroundColor: "#ffffff",
                          borderRadius: "16px",
                          padding: "16px",
                          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                        }}>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <i className="fas fa-check-circle text-primary" style={{ fontSize: "13px" }}></i>
                            <h6 style={{ margin: 0, fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Available Coin Packages</h6>
                          </div>

                          <div className="table-responsive">
                            <table className="table m-0 align-middle" style={{ fontSize: "11px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c" }}>
                                  <th className="ps-0 border-0" style={{ padding: "4px" }}>Package Name</th>
                                  <th className="border-0" style={{ padding: "4px" }}>Coins</th>
                                  <th className="border-0" style={{ padding: "4px" }}>Price (USD)</th>
                                  <th className="pe-0 text-end border-0" style={{ padding: "4px" }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr style={{ borderBottom: "1px solid #f1f2f6" }}>
                                  <td className="ps-0 font-weight-bold" style={{ padding: "8px 4px" }}>New</td>
                                  <td style={{ color: "#f39c12", fontWeight: "700", padding: "8px 4px" }}>
                                    5,000
                                  </td>
                                  <td style={{ color: "#2ecc71", fontWeight: "700", padding: "8px 4px" }}>$5.00</td>
                                  <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                    <button
                                      className="btn btn-sm py-1 px-2 border-0"
                                      style={{
                                        fontSize: "9px",
                                        fontWeight: "700",
                                        borderRadius: "6px",
                                        backgroundColor: "#a5b1c2",
                                        color: "#ffffff",
                                        cursor: "default"
                                      }}
                                    >
                                      Low Balance
                                    </button>
                                  </td>
                                </tr>
                                <tr>
                                  <td className="ps-0 font-weight-bold" style={{ padding: "8px 4px" }}>Popular</td>
                                  <td style={{ color: "#f39c12", fontWeight: "700", padding: "8px 4px" }}>
                                    50,000
                                  </td>
                                  <td style={{ color: "#2ecc71", fontWeight: "700", padding: "8px 4px" }}>$50.00</td>
                                  <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                    <button
                                      className="btn btn-sm py-1 px-2 border-0"
                                      style={{
                                        fontSize: "9px",
                                        fontWeight: "700",
                                        borderRadius: "6px",
                                        backgroundColor: "#a5b1c2",
                                        color: "#ffffff",
                                        cursor: "default"
                                      }}
                                    >
                                      Low Balance
                                    </button>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {phoneScreen === "transfer" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TRANSFER COIN</span>
                        <button
                          onClick={() => setPhoneScreen("income")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Inputs Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="row g-2 align-items-center">
                          <div className="col-8">
                            <input
                              type="text"
                              placeholder="Enter Member ID..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={transferId}
                              onChange={(e) => setTransferId(e.target.value)}
                            />
                          </div>
                          <div className="col-4">
                            <input
                              type="number"
                              placeholder="Amount..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={transferAmount}
                              onChange={(e) => setTransferAmount(e.target.value)}
                            />
                          </div>
                        </div>
                        
                        <button
                          onClick={handleSendTransfer}
                          className="btn btn-primary w-100"
                          style={{
                            backgroundColor: "#4a69bd",
                            borderColor: "#4a69bd",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "8px",
                            fontSize: "12px"
                          }}
                        >
                          Send
                        </button>
                      </div>

                      {/* Transfer History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ margin: "0 0 12px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Transfer History</h6>

                        {transferHistory.length === 0 ? (
                          <div className="flex-fill d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-exchange-alt mb-2" style={{ fontSize: "28px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.6 }}>No Transactions Found.</span>
                          </div>
                        ) : (
                          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                            {transferHistory.map((tx, idx) => (
                              <div key={idx} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f1f2f6", fontSize: "11px" }}>
                                <div>
                                  <span style={{ fontWeight: "700", display: "block", color: "#2f3542" }}>To: {tx.toId}</span>
                                  <span style={{ fontSize: "9px", color: "#a4b1c2" }}>{tx.date}</span>
                                </div>
                                <span style={{ color: "#ff4d4d", fontWeight: "700" }}>-${tx.amount.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "buyCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST BUY COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {viewingAdmin.totalSellerCoin ? viewingAdmin.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to sell</span>
                      </div>

                      {/* Request Form Container */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div style={{ textAlign: "left" }}>
                          <label style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", marginBottom: "4px", display: "block" }}>Number of Coins</label>
                          <input
                            type="text"
                            placeholder="Enter amount..."
                            className="form-control"
                            style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                            disabled
                          />
                        </div>

                        {/* Info Box */}
                        <div style={{
                          backgroundColor: "#ebf5ff",
                          borderLeft: "4px solid #3867d6",
                          borderRadius: "6px",
                          padding: "8px 10px",
                          fontSize: "10px",
                          color: "#3867d6",
                          lineHeight: "1.4"
                        }}>
                          This request will be sent to the selected authority for approval.
                        </div>

                        <div className="text-end">
                          <button
                            className="btn text-white"
                            style={{
                              backgroundColor: "#2ecc71",
                              borderColor: "#2ecc71",
                              borderRadius: "8px",
                              fontWeight: "700",
                              padding: "6px 14px",
                              fontSize: "11px",
                              cursor: "default"
                            }}
                          >
                            Send Request
                          </button>
                        </div>
                      </div>

                      {/* History Table */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ margin: "0 0 10px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Coin Purchase Request History</h6>

                        <div className="table-responsive">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date & Time</th>
                                <th className="border-0" style={{ padding: "4px" }}>Amount</th>
                                <th className="border-0" style={{ padding: "4px" }}>Status</th>
                                <th className="pe-0 border-0" style={{ padding: "4px" }}>Note/Reason</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr style={{ borderBottom: "1px solid #f1f2f6" }}>
                                <td className="ps-0" style={{ padding: "8px 4px" }}>Jul 04, 2026 12:19 AM</td>
                                <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>1,000,000 Coins</td>
                                <td style={{ padding: "8px 4px" }}>
                                  <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: "#fff3cd", color: "#856404", fontWeight: "800", border: "1px solid #ffeeba", borderRadius: "4px", display: "inline-block" }}>Pending</span>
                                </td>
                                <td className="pe-0 text-muted" style={{ padding: "8px 4px", fontSize: "9px" }}>Request sent to Master admin</td>
                              </tr>
                              <tr style={{ borderBottom: "none" }}>
                                <td className="ps-0" style={{ padding: "8px 4px" }}>Jul 04, 2026 12:19 AM</td>
                                <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>1,000,000 Coins</td>
                                <td style={{ padding: "8px 4px" }}>
                                  <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: "#d4edda", color: "#155724", fontWeight: "800", border: "1px solid #c3e6cb", borderRadius: "4px", display: "inline-block" }}>Approved</span>
                                </td>
                                <td className="pe-0 text-muted" style={{ padding: "8px 4px", fontSize: "9px" }}>Request sent to Master admin</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "sellCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST SELL COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {viewingAdmin.totalSellerCoin ? viewingAdmin.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to send</span>
                      </div>

                      {/* Pending Coin Requests Table Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <div className="table-responsive flex-fill">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date</th>
                                <th className="border-0" style={{ padding: "4px" }}>Requester</th>
                                <th className="border-0" style={{ padding: "4px" }}>Role</th>
                                <th className="border-0" style={{ padding: "4px" }}>Requested Amount</th>
                                <th className="pe-0 border-0" style={{ padding: "4px" }}>Actions</th>
                              </tr>
                            </thead>
                          </table>
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.6 }}>No pending coin requests.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "rechargeCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>RECHARGE COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {viewingAdmin.totalSellerCoin ? viewingAdmin.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to send</span>
                      </div>

                      {/* Recharge History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ margin: "0 0 10px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Recent Recharge History</h6>

                        <div className="table-responsive">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date & Time</th>
                                <th className="border-0" style={{ padding: "4px" }}>Receiver ID</th>
                                <th className="border-0" style={{ padding: "4px" }}>Coins Sent</th>
                                <th className="pe-0 border-0 text-end" style={{ padding: "4px" }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr style={{ borderBottom: "1px solid #f1f2f6" }}>
                                <td className="ps-0" style={{ padding: "8px 4px" }}>Jul 04, 2026 12:19 AM</td>
                                <td style={{ fontWeight: "700", color: "#2f3542", padding: "8px 4px" }}>#7829103</td>
                                <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>10,000 Coins</td>
                                <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                  <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: "#d4edda", color: "#155724", fontWeight: "800", border: "1px solid #c3e6cb", borderRadius: "4px", display: "inline-block" }}>Success</span>
                                </td>
                              </tr>
                              <tr style={{ borderBottom: "none" }}>
                                <td className="ps-0" style={{ padding: "8px 4px" }}>Jul 03, 2026 09:30 PM</td>
                                <td style={{ fontWeight: "700", color: "#2f3542", padding: "8px 4px" }}>#9038291</td>
                                <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>5,000 Coins</td>
                                <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                  <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: "#d4edda", color: "#155724", fontWeight: "800", border: "1px solid #c3e6cb", borderRadius: "4px", display: "inline-block" }}>Success</span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "subAdmin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB ADMIN MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Super Admin ID</label>
                            <input
                              type="text"
                              value={viewingAdmin.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={subAdminUserId}
                              onChange={(e) => setSubAdminUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              onClick={() => {
                                if (subAdminUserId.trim()) {
                                  setSubAdminList(prev => [
                                    ...prev,
                                    {
                                      id: Date.now(),
                                      userId: subAdminUserId.trim(),
                                      role: "Sub Admin",
                                      totalCoin: 0,
                                      totalDollar: 0
                                    }
                                  ]);
                                  setSubAdminUserId("");
                                  Toast("success", "Sub Admin added successfully!");
                                } else {
                                  Toast("error", "Please enter a valid User ID");
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i> Add Member
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({subAdminList.length})</h6>
                        
                        {subAdminList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users-cog mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your sub-admin team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                </tr>
                              </thead>
                              <tbody>
                                {subAdminList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {m.userId.substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{m.totalCoin.toLocaleString()}.00</td>
                                    <td className="pe-0 text-end" style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${m.totalDollar.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "bdMembers" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BD MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Super Admin ID</label>
                            <input
                              type="text"
                              value={viewingAdmin.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={bdMembersUserId}
                              onChange={(e) => setBdMembersUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              onClick={() => {
                                if (bdMembersUserId.trim()) {
                                  setBdMembersList(prev => [
                                    ...prev,
                                    {
                                      id: Date.now(),
                                      userId: bdMembersUserId.trim(),
                                      role: "BD Member",
                                      totalCoin: 0,
                                      totalDollar: 0
                                    }
                                  ]);
                                  setBdMembersUserId("");
                                  Toast("success", "BD Member added successfully!");
                                } else {
                                  Toast("error", "Please enter a valid User ID");
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i> Add Member
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({bdMembersList.length})</h6>
                        
                        {bdMembersList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your BD team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                </tr>
                              </thead>
                              <tbody>
                                {bdMembersList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {m.userId.substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{m.totalCoin.toLocaleString()}.00</td>
                                    <td className="pe-0 text-end" style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${m.totalDollar.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "agencyMember" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>AGENCY MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Super Admin ID</label>
                            <input
                              type="text"
                              value={viewingAdmin.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={agencyUserId}
                              onChange={(e) => setAgencyUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              onClick={() => {
                                if (agencyUserId.trim()) {
                                  setAgencyList(prev => [
                                    ...prev,
                                    {
                                      id: Date.now(),
                                      userId: agencyUserId.trim(),
                                      role: "Agency Member",
                                      totalCoin: 0,
                                      totalDollar: 0
                                    }
                                  ]);
                                  setAgencyUserId("");
                                  Toast("success", "Agency Member added successfully!");
                                } else {
                                  Toast("error", "Please enter a valid User ID");
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i> Add Member
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({agencyList.length})</h6>
                        
                        {agencyList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-building mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your Agency team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                </tr>
                              </thead>
                              <tbody>
                                {agencyList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {m.userId.substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{m.totalCoin.toLocaleString()}.00</td>
                                    <td className="pe-0 text-end" style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${m.totalDollar.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "directSeller" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>DIRECT SELLER MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Super Admin ID</label>
                            <input
                              type="text"
                              value={viewingAdmin.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={directSellerUserId}
                              onChange={(e) => setDirectSellerUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              onClick={() => {
                                if (directSellerUserId.trim()) {
                                  setDirectSellerList(prev => [
                                    ...prev,
                                    {
                                      id: Date.now(),
                                      userId: directSellerUserId.trim(),
                                      role: "Direct Seller",
                                      totalCoin: 0,
                                      totalDollar: 0
                                    }
                                  ]);
                                  setDirectSellerUserId("");
                                  Toast("success", "Direct Seller added successfully!");
                                } else {
                                  Toast("error", "Please enter a valid User ID");
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i> Add Member
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({directSellerList.length})</h6>
                        
                        {directSellerList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-store mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your Direct Seller team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                </tr>
                              </thead>
                              <tbody>
                                {directSellerList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {m.userId.substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{m.totalCoin.toLocaleString()}.00</td>
                                    <td className="pe-0 text-end" style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${m.totalDollar.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "sendGift" && (() => {
                    const giftsData = {
                      headFrames: [
                        { id: 1, name: "Neon Glow", price: 85, icon: "fas fa-circle-notch fa-spin text-primary" },
                        { id: 2, name: "Golden Ring", price: 120, icon: "fas fa-circle text-warning" }
                      ],
                      animation: [
                        { id: 3, name: "Star Sparkle", price: 250, icon: "fas fa-star text-info fa-pulse" },
                        { id: 4, name: "Fire Blast", price: 500, icon: "fas fa-fire text-danger" }
                      ],
                      medals: [
                        { id: 5, name: "Top Contributor", price: 150, icon: "fas fa-award text-success" },
                        { id: 6, name: "Supernova", price: 300, icon: "fas fa-trophy text-warning" }
                      ],
                      profileTheme: [
                        { id: 7, name: "Dark Nebula", price: 450, icon: "fas fa-image text-secondary" },
                        { id: 8, name: "Vibrant Aurora", price: 999, icon: "fas fa-paint-brush text-danger" }
                      ]
                    };

                    const activeCategoryName = {
                      headFrames: "Head Frame Gifts",
                      animation: "Animation Gifts",
                      medals: "Medal Gifts",
                      profileTheme: "Profile Theme Gifts"
                    }[giftCategory] || "Gifts";

                    const currentGifts = giftsData[giftCategory] || [];

                    return (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND GIFT</span>
                          <button
                            onClick={() => setPhoneScreen("grid")}
                            className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                            style={{ fontSize: "12px", fontWeight: "700" }}
                          >
                            <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                          </button>
                        </div>

                        {/* Main Split Layout */}
                        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                          {/* Left Sidebar - Gift Categories */}
                          <div style={{
                            width: "110px",
                            backgroundColor: "#ffffff",
                            borderRadius: "12px",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                            overflow: "hidden"
                          }}>
                            <div style={{
                              backgroundColor: "#3867d6",
                              color: "#ffffff",
                              padding: "8px",
                              fontSize: "10px",
                              fontWeight: "800",
                              textAlign: "center"
                            }}>
                              Gift Categories
                            </div>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              {/* Head Frames Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("headFrames");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "headFrames" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "headFrames" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "headFrames" ? "700" : "600",
                                  color: giftCategory === "headFrames" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s"
                                }}
                              >
                                <span>Head Frames</span>
                                <span style={{ backgroundColor: giftCategory === "headFrames" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "headFrames" ? 1 : 0.8 }}>
                                  {giftsData.headFrames.length}
                                </span>
                              </div>

                              {/* Animation Effects Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("animation");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "animation" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "animation" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "animation" ? "700" : "600",
                                  color: giftCategory === "animation" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>Animation</span>
                                <span style={{ backgroundColor: giftCategory === "animation" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "animation" ? 1 : 0.8 }}>
                                  {giftsData.animation.length}
                                </span>
                              </div>

                              {/* Medals Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("medals");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "medals" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "medals" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "medals" ? "700" : "600",
                                  color: giftCategory === "medals" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>Medals</span>
                                <span style={{ backgroundColor: giftCategory === "medals" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "medals" ? 1 : 0.8 }}>
                                  {giftsData.medals.length}
                                </span>
                              </div>

                              {/* Profile Theme Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("profileTheme");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "profileTheme" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "profileTheme" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "profileTheme" ? "700" : "600",
                                  color: giftCategory === "profileTheme" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>Profile Theme</span>
                                <span style={{ backgroundColor: giftCategory === "profileTheme" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "profileTheme" ? 1 : 0.8 }}>
                                  {giftsData.profileTheme.length}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Content Pane - Gifts Area */}
                          <div style={{
                            flex: 1,
                            backgroundColor: "#ffffff",
                            borderRadius: "12px",
                            padding: "10px",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            minHeight: "260px"
                          }}>
                            {/* Pane Title */}
                            <div className="d-flex justify-content-between align-items-center pb-1" style={{ borderBottom: "1px solid #f1f2f6" }}>
                              <span style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>{activeCategoryName}</span>
                              <span style={{
                                fontSize: "7px",
                                backgroundColor: "#3867d6",
                                color: "#ffffff",
                                borderRadius: "4px",
                                padding: "2px 6px",
                                fontWeight: "800"
                              }}>
                                gifts available
                              </span>
                            </div>

                            {/* Gift Item Grid */}
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
                              {currentGifts.map((gift) => (
                                /* Gift Card */
                                <div key={gift.id} style={{
                                  width: "100%",
                                  border: "1px solid #ced4da",
                                  borderRadius: "10px",
                                  padding: "8px",
                                  textAlign: "center",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "4px"
                                }}>
                                  {/* Gift Title & Icon */}
                                  <div style={{ fontSize: "9px", fontWeight: "700", color: "#747d8c" }}>{gift.name}</div>
                                  <div style={{
                                    width: "38px",
                                    height: "38px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                  }}>
                                    <i className={gift.icon} style={{ fontSize: "22px" }}></i>
                                  </div>

                                  {/* Price Label */}
                                  <div style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>
                                    {gift.price} Coins
                                  </div>

                                  {/* Action Buttons */}
                                  {sendingGiftId !== gift.id ? (
                                    <div className="d-flex gap-2 w-100 mt-1">
                                      <button
                                        onClick={() => Toast("success", `${gift.name} purchased successfully!`)}
                                        className="btn btn-primary btn-sm flex-fill"
                                        style={{ fontSize: "9px", padding: "3px 0", borderRadius: "6px", fontWeight: "700" }}
                                      >
                                        + Buy
                                      </button>
                                      <button
                                        onClick={() => setSendingGiftId(gift.id)}
                                        className="btn btn-outline-primary btn-sm flex-fill bg-white"
                                        style={{ fontSize: "9px", padding: "3px 0", borderRadius: "6px", fontWeight: "700", border: "1px solid #3867d6" }}
                                      >
                                        Send
                                      </button>
                                    </div>
                                  ) : (
                                    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
                                      <input
                                        type="text"
                                        placeholder="Enter User ID..."
                                        value={sendGiftUserId}
                                        onChange={(e) => setSendGiftUserId(e.target.value)}
                                        style={{
                                          width: "100%",
                                          padding: "4px 8px",
                                          fontSize: "9px",
                                          height: "26px",
                                          borderRadius: "6px",
                                          border: "1px solid #ced4da",
                                          backgroundColor: "#ffffff",
                                          color: "#000000"
                                        }}
                                      />
                                      <div className="d-flex gap-1 w-100">
                                        <button
                                          onClick={() => {
                                            if (sendGiftUserId.trim()) {
                                              Toast("success", `${gift.name} sent to ID: ${sendGiftUserId.trim()} successfully!`);
                                              setSendingGiftId(null);
                                              setSendGiftUserId("");
                                            } else {
                                              Toast("error", "Please enter a valid User ID");
                                            }
                                          }}
                                          className="btn btn-success btn-sm flex-fill text-white"
                                          style={{ fontSize: "8px", padding: "2px 0", borderRadius: "4px", fontWeight: "700" }}
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          onClick={() => {
                                            setSendingGiftId(null);
                                            setSendGiftUserId("");
                                          }}
                                          className="btn btn-secondary btn-sm flex-fill text-white"
                                          style={{ fontSize: "8px", padding: "2px 0", borderRadius: "4px", fontWeight: "700" }}
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {phoneScreen === "teamMembers" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TEAM MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({combinedTeamList.length})</h6>
                        
                        {combinedTeamList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No hierarchy members found.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "9px" }}>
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
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "platformPolicy" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>PLATFORM POLICY</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Target User Banner */}
                      <div style={{
                        backgroundColor: "#2f3542",
                        borderRadius: "12px",
                        padding: "12px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        color: "#ffffff"
                      }}>
                        <div>
                          <div style={{ fontSize: "12px", fontWeight: "800" }}>Target User: {viewingAdmin.name}</div>
                          <div style={{ fontSize: "9px", color: "#a4b0be", marginTop: "2px" }}>User ID: {viewingAdmin.profileId || "816548693"}</div>
                        </div>
                        <div style={{
                          backgroundColor: "#2ecc71",
                          color: "#ffffff",
                          fontSize: "10px",
                          fontWeight: "800",
                          borderRadius: "6px",
                          padding: "6px 10px"
                        }}>
                          0 Coins Collected
                        </div>
                      </div>

                      {/* Info Alert Box */}
                      <div style={{
                        backgroundColor: "#e8f0fe",
                        border: "1px solid #d2e3fc",
                        borderRadius: "8px",
                        padding: "10px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "6px"
                      }}>
                        <i className="fas fa-info-circle text-primary" style={{ fontSize: "12px", marginTop: "2px" }}></i>
                        <span style={{ fontSize: "9px", color: "#1a73e8", fontWeight: "600", lineHeight: "1.3" }}>
                          <strong>Validity Period:</strong> 15 days per cycle. Complete any level to start your timer. Progress resets to Level 1 after each 15-day window.
                        </span>
                      </div>

                      {/* Levels Table Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        overflowX: "auto"
                      }}>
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
                            {/* LV 1 */}
                            <tr style={{ backgroundColor: "#fff9e6", borderRadius: "8px", borderBottom: "1px solid #f1f2f6" }}>
                              <td style={{ padding: "8px 4px", fontWeight: "800", color: "#d35400" }}>LV 1</td>
                              <td style={{ padding: "8px 4px", color: "#2f3542", fontWeight: "600" }}>15 Days</td>
                              <td style={{ padding: "8px 4px", color: "#3867d6", fontWeight: "700", cursor: "pointer" }}>10,000</td>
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
                            {/* LV 2 to 8 */}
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
                                <td style={{ padding: "8px 4px", color: "#3867d6", fontWeight: "700", cursor: "pointer" }}>{row.target}</td>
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
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SETTING</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Content Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "24px 16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to leave the agency?")) {
                              Toast("success", "Request to leave the agency submitted successfully.");
                            }
                          }}
                          className="btn btn-danger btn-sm w-100"
                          style={{ fontSize: "11px", fontWeight: "700", padding: "10px 0", borderRadius: "8px" }}
                        >
                          Leave the Agency
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "bankAccount" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BANK ACCOUNT</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Bank Details Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6", paddingBottom: "8px" }}>
                          <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Linked Bank Account</span>
                          <span style={{ fontSize: "8px", color: "#2ecc71", backgroundColor: "#e8fdf0", padding: "2px 6px", borderRadius: "4px", fontWeight: "700" }}>
                            <span style={{ display: "inline-block", width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#2ecc71", marginRight: "4px" }}></span>
                            Active
                          </span>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "10px" }}>
                          <div className="d-flex justify-content-between">
                            <span style={{ color: "#747d8c", fontWeight: "600" }}>Bank Name:</span>
                            <span style={{ color: "#2f3542", fontWeight: "700" }}>Islamic Bank Bangladesh PLC</span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span style={{ color: "#747d8c", fontWeight: "600" }}>Account Holder:</span>
                            <span style={{ color: "#2f3542", fontWeight: "700" }}>Vikas Kumar</span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span style={{ color: "#747d8c", fontWeight: "600" }}>Account No:</span>
                            <span style={{ color: "#2f3542", fontWeight: "700" }}>xxxx xxxx xxxx 8472</span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span style={{ color: "#747d8c", fontWeight: "600" }}>Branch:</span>
                            <span style={{ color: "#2f3542", fontWeight: "700" }}>Dhaka Main Branch</span>
                          </div>
                        </div>
                      </div>

                      {/* KYC Verification Required Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        border: "1px solid #ffccd5"
                      }}>
                        <div className="d-flex align-items-center gap-2 text-danger">
                          <i className="fas fa-exclamation-triangle" style={{ fontSize: "14px" }}></i>
                          <span style={{ fontSize: "10.5px", fontWeight: "800" }}>KYC VERIFICATION REQUIRED</span>
                        </div>
                        <p style={{ fontSize: "9px", color: "#747d8c", margin: 0, lineHeight: "1.4", fontWeight: "500" }}>
                          Please verify your identity to enable coin withdraw transactions, bank transfers, and SVIP privilege package access.
                        </p>
                        <button
                          onClick={() => setPhoneScreen("kycVerification")}
                          className="btn btn-danger btn-sm w-100 mt-1 d-flex align-items-center justify-content-center gap-2"
                          style={{ fontSize: "10.5px", fontWeight: "700", padding: "8px 0", borderRadius: "8px" }}
                        >
                          <i className="fas fa-id-card"></i> Proceed to KYC Verification
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "kycVerification" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>KYC VERIFICATION</span>
                        <button
                          onClick={() => setPhoneScreen("bankAccount")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Form Container */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        maxHeight: "560px",
                        overflowY: "auto"
                      }} className="phone-screen-scroll">
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "16px" }}>KYC Verification</h6>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {/* Row 1: Full Name & Date of Birth */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Full Name</label>
                              <input
                                type="text"
                                value={kycFullName}
                                onChange={(e) => setKycFullName(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Date of Birth</label>
                              <input
                                type="date"
                                value={kycDob}
                                onChange={(e) => setKycDob(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                          </div>

                          {/* Row 2: Nationality & ID Type */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Nationality</label>
                              <input
                                type="text"
                                value={kycNationality}
                                onChange={(e) => setKycNationality(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Type</label>
                              <select
                                value={kycIdType}
                                onChange={(e) => setKycIdType(e.target.value)}
                                style={{ width: "100%", padding: "4px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              >
                                <option value="Passport">Passport</option>
                                <option value="National ID">National ID</option>
                                <option value="Driving License">Driving License</option>
                              </select>
                            </div>
                          </div>

                          {/* Row 3: ID Number & Phone Number */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Number</label>
                              <input
                                type="text"
                                placeholder="Enter ID number"
                                value={kycIdNumber}
                                onChange={(e) => setKycIdNumber(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Phone Number</label>
                              <input
                                type="text"
                                placeholder="+880xxxxxxxxxx"
                                value={kycPhoneNumber}
                                onChange={(e) => setKycPhoneNumber(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                          </div>

                          {/* Row 4: Residential Address */}
                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Residential Address</label>
                            <textarea
                              rows="2"
                              placeholder="123 Main Street, City, Country"
                              value={kycAddress}
                              onChange={(e) => setKycAddress(e.target.value)}
                              style={{ width: "100%", padding: "6px 8px", fontSize: "10px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                            ></textarea>
                          </div>

                          {/* Row 5: Upload ID front & back */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Front</label>
                              <input
                                type="file"
                                onChange={(e) => setKycFrontFile(e.target.files[0]?.name || "")}
                                style={{ fontSize: "8px", width: "100%" }}
                              />
                              {kycFrontFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycFrontFile}</div>}
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Back</label>
                              <input
                                type="file"
                                onChange={(e) => setKycBackFile(e.target.files[0]?.name || "")}
                                style={{ fontSize: "8px", width: "100%" }}
                              />
                              {kycBackFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycBackFile}</div>}
                            </div>
                          </div>

                          {/* Row 6: Selfie with ID */}
                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Selfie with ID</label>
                            <input
                              type="file"
                              onChange={(e) => setKycSelfieFile(e.target.files[0]?.name || "")}
                              style={{ fontSize: "8px", width: "100%" }}
                            />
                            {kycSelfieFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycSelfieFile}</div>}
                          </div>

                          {/* Buttons */}
                          <div className="d-flex justify-content-end gap-2 mt-2">
                            <button
                              onClick={() => {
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
                                Toast("success", "KYC fields reset successfully.");
                              }}
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px" }}
                            >
                              Reset
                            </button>
                            <button
                              onClick={() => {
                                if (!kycFullName || !kycIdNumber || !kycPhoneNumber) {
                                  Toast("error", "Please fill in all required fields (Name, ID, Phone).");
                                  return;
                                }
                                Toast("success", "KYC documents submitted successfully!");
                                setPhoneScreen("bankAccount");
                              }}
                              className="btn btn-primary btn-sm"
                              style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px", backgroundColor: "#3867d6" }}
                            >
                              SUBMIT KYC
                            </button>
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
  }

  return (
    <>
      <div style={{ height: "10px" }}></div>
      <div className="row">
        <div className="col-12">
          {/* Page Header */}
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3 className="mb-3 text-light" style={{ color: "#e4eeff" }}>
                  Super Admin Management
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
                      Super Admin
                    </li>
                  </ol>
                </nav>
              </div>
            </div>
          </div>

          {/* Main Card View */}
          <div className="card" id="card">
            <div className="card-header pb-0">
              <div className="row my-3 align-items-center">
                <div className="col-12 col-md-4">
                  <h4 className="text-light m-0">SUPER ADMIN USERS</h4>
                </div>
                <div className="col-12 col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                  <div className="input-group border rounded-pill" style={{ maxWidth: "320px" }}>
                    <input
                      type="search"
                      placeholder="Search by name, email, phone..."
                      className="form-control bg-none border-0 rounded-pill searchBar text-white"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="input-group-prepend border-0">
                      <div className="btn text-danger">
                        <i className="fas fa-search mt-1"></i>
                      </div>
                    </div>
                  </div>
                  <button className="btn btn-success px-4" onClick={openAddModal}>
                    Add
                  </button>
                </div>
              </div>
            </div>
            
            {/* Table View */}
            <div className="card-body card-overflow pt-0">
              <table className="table table-striped mt-2 text-center align-middle">
                <thead>
                  <tr>
                    <th>PHONE NUMBER</th>
                    <th>TOTAL BD</th>
                    <th>TOTAL AGENCY</th>
                    <th>TOTAL SUB ADMIN</th>
                    <th>TOTAL DIRECT SELLER</th>
                    <th>TOTAL COIN SELLER</th>
                    <th>TOTAL DOLLAR</th>
                    <th>TOTAL SELLER COIN</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdmins.length > 0 ? (
                    filteredAdmins.map((admin) => (
                      <tr key={admin.id}>
                        <td>{admin.phoneNumber || "N/A"}</td>
                        <td>{admin.totalBd}</td>
                        <td>{admin.totalAgency}</td>
                        <td>{admin.totalSubAdmin}</td>
                        <td>{admin.totalDirectSeller}</td>
                        <td>{admin.totalCoinSeller}</td>
                        <td>{admin.totalDollar}</td>
                        <td>{admin.totalSellerCoin}</td>
                        <td>{admin.joinedDate}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-1">
                            {/* Edit Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#9b5de5", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => openEditModal(admin)}
                            >
                              <i className="fas fa-pen"></i>
                            </button>
                            {/* Delete Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#ff4d4d", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => handleDelete(admin.id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                            {/* Detail / Eye Action Button */}
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              style={{ backgroundColor: "#06d6a0", color: "#fff", width: "32px", height: "32px", borderRadius: "4px" }}
                              onClick={() => {
                                const finalAdmin = {
                                  ...admin,
                                  permissions: admin.permissions || {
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
                                  }
                                };
                                setViewingAdmin(finalAdmin);
                              }}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center text-muted py-5">
                        No Super Admin Users Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="d-flex justify-content-between align-items-center mt-3 text-muted">
                <span>Showing 1 to {filteredAdmins.length} of {filteredAdmins.length} entries</span>
                <nav>
                  <ul className="pagination pagination-sm m-0">
                    <li className="page-item disabled"><span className="page-link">&laquo;</span></li>
                    <li className="page-item active"><span className="page-link" style={{ backgroundColor: "#9b5de5", borderColor: "#9b5de5" }}>1</span></li>
                    <li className="page-item disabled"><span className="page-link">&raquo;</span></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Dialog Form */}
      {isModalOpen && (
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
          <div className="card text-white" style={{
            width: "100%",
            maxWidth: "600px",
            background: "#1f1f2b",
            borderRadius: "8px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)"
          }}>
            <div className="card-header d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <h5 className="m-0 text-white">
                {modalMode === "add" ? "Add Super Admin" : `Edit : ${formData.name}`}
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={closeModal} aria-label="Close"></button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="card-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                <div className="row g-3">
                  {/* Name */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  {/* Profile ID */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Profile ID</label>
                    <input
                      type="text"
                      name="profileId"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.profileId}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Email</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  {/* Phone Number */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Phone Number</label>
                    <input
                      type="text"
                      name="phoneNumber"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Total Dollar */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Total Dollar</label>
                    <input
                      type="number"
                      name="totalDollar"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalDollar}
                      onChange={handleInputChange}
                    />
                  </div>
                  {/* Total Coin */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Total Coin</label>
                    <input
                      type="number"
                      name="totalCoin"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.totalCoin}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Profile Image */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Profile Image</label>
                    <input
                      type="file"
                      className="form-control bg-dark text-white border-secondary"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    {formData.image && (
                      <div className="mt-2">
                        <span className="text-muted d-block small">Current Profile Image:</span>
                        <img
                          src={formData.image}
                          alt="preview"
                          style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", marginTop: "5px" }}
                        />
                      </div>
                    )}
                  </div>
                  {/* City */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">City</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.city}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* State/Province */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">State/Province</label>
                    <input
                      type="text"
                      name="stateProvince"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.stateProvince}
                      onChange={handleInputChange}
                    />
                  </div>
                  {/* Zip Code */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Address */}
                  <div className="col-12">
                    <label className="form-label text-muted">Address</label>
                    <textarea
                      name="address"
                      rows="2"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.address}
                      onChange={handleInputChange}
                    ></textarea>
                  </div>

                  {/* Country */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Country</label>
                    <input
                      type="text"
                      name="country"
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.country}
                      onChange={handleInputChange}
                    />
                  </div>
                  {/* Password */}
                  <div className="col-12 col-sm-6">
                    <label className="form-label text-muted">Password</label>
                    <input
                      type="password"
                      name="password"
                      placeholder={modalMode === "edit" ? "Leave blank for keep old password" : "Enter password"}
                      className="form-control bg-dark text-white border-secondary"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={modalMode === "add"}
                    />
                  </div>
                </div>
              </div>
              <div className="card-footer d-flex justify-content-end gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Close
                </button>
                <button type="submit" className="btn text-white" style={{ backgroundColor: "#9b5de5" }}>
                  {modalMode === "add" ? "Save" : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default SuperAdmin;
