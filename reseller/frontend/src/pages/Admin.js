import React, { forwardRef, useEffect, useState } from "react";

// js
import "../assets/js/main.min.js";

//router
import { NavLink as Link, useNavigate } from "react-router-dom";

// css
import "../assets/css/main.min.css";
import "../assets/css/custom.css";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// component

import { useDispatch, useSelector } from "react-redux";
import { getProfile } from "../store/admin/action.js";
import male from "../assets/images/male.png";
import moment from "moment";
import { disableHost, getUser } from "../store/user/action.js";
import {
  getAgencyCommission,
  getAgencyTypeCommission,
} from "../store/agencyCommission/action.js";
import { getAgencyEarning } from "../store/history/history.action.js";
import CoinSeller from "../component/dialog/CoinSeller.js";
import { OPEN_COIN_SELLER_DIALOGUE } from "../store/seller/seller.type.js";
import { OPEN_NEW_REDEEM_DIALOG } from "../store/myRedeem/type.js";
import AgencyRedeemCreate from "../component/dialog/AgencyRedeemCreate.js";
import { permissionError } from "../util/Alert.js";
import rCoin from "../assets/images/r coin 2.png";
import leftArrow from "../assets/images/leftArrow.png";
import gredientImage from "../assets/images/gredientrectengle.png";
import grendientearning from "../assets/images/grendientearning.png";
import upArrow from "../assets/images/upArrow.png";
import rounded from "../assets/images/rounded-shape.png";
import { getSetting } from "../store/redeem/action.js";

const headerCardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "15px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  color: "#2f3542",
  marginTop: "65px",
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

const gridItemStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 5px",
  borderRadius: "12px",
  border: "1.5px solid rgba(0, 0, 0, 0.03)",
  backgroundColor: "#ffffff",
  transition: "all 0.2s ease-in-out",
  cursor: "pointer",
};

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

const Admin = () => {
  // const location = useRouteMatch();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const admin = useSelector((state) => state.admin.seller);
  const { user } = useSelector((state) => state.user);
  const { agencyType } = useSelector((state) => state.agencyCommission);
  const { setting } = useSelector((state) => state.redeem);
  const agencyId = localStorage.getItem("resellerId") || localStorage.getItem("agencyId");


  useEffect(() => {
    dispatch(getProfile(agencyId));
    dispatch(getAgencyTypeCommission());
    dispatch(getUser(agencyId));
    dispatch(getSetting())
  }, [dispatch, agencyId]);

  const handleOpenCreator = () => {
    if (admin?.isActive === false) return permissionError();
    dispatch({ type: OPEN_COIN_SELLER_DIALOGUE });
  };

  const handleBack = () => {
    if (window.Android) {
      window.Android.showToast("");
    } else {
      window.history.back();
    }
  };

  const handleOpenAgencyIncome = (id) => {
    navigate("/agencypanel/Income", { state: id });
  };

  const handleOpenAgencyRedeemDetails = (admin) => {
   navigate("/agencypanel/agencyredeem", { state: admin?._id });
  };

  const handleOpenCreatorDetails = (adminId) => {
    navigate("/agencypanel/creatorRequest", { state: adminId });
   };
 

  const handleOpenRedeem = () => {
    if (admin?.isActive === false) return permissionError();
    dispatch({ type: OPEN_NEW_REDEEM_DIALOG });
  };

  const handleOpenHostHistory = (id) => {
    navigate("/agencypanel/hosthistory", { state: id });
  };

  const handleClick = (id) => {
    dispatch(disableHost(id));
  };


  return (
    <>
      <div
        className="page-container"
        style={{
          background: "#0F1219",
          minHeight: "100vh",
          paddingBottom: "30px",
        }}
      >
        <div className="page-content">
          <div className="main-wrapper ps-0">
            <div
              className="row mb-2"  
              style={{
                zIndex: "9",
                position: "fixed",
                width: "100%",
                top: "0",
                background: "#231C2C",
                paddingTop: "15px",
                paddingBottom: "15px",
                paddingLeft: "11px",
                paddingRight: "11px",
                borderBottomLeftRadius: "20px",
                borderBottomRightRadius: "20px",
              }}
            >
              <div className="col-4 d-flex align-items-center">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  onClick={() => handleBack()}
                  style={{ cursor: "pointer" }}
                >
                  <path
                    d="M1.18529 11.648L7.60196 18.0647C7.77484 18.2317 8.0064 18.3241 8.24674 18.322C8.48709 18.3199 8.717 18.2235 8.88696 18.0535C9.05692 17.8836 9.15332 17.6537 9.15541 17.4133C9.1575 17.173 9.0651 16.9414 8.89812 16.7685L4.04621 11.9166H20.1667C20.4098 11.9166 20.643 11.82 20.8149 11.6481C20.9868 11.4762 21.0834 11.2431 21.0834 11C21.0834 10.7568 20.9868 10.5237 20.8149 10.3518C20.643 10.1799 20.4098 10.0833 20.1667 10.0833H4.04621L8.89812 5.23137C8.98568 5.14681 9.05551 5.04566 9.10355 4.93382C9.15159 4.82198 9.17688 4.7017 9.17794 4.57999C9.179 4.45827 9.1558 4.33757 9.10971 4.22491C9.06362 4.11226 8.99555 4.00991 8.90949 3.92384C8.82342 3.83777 8.72107 3.7697 8.60842 3.72361C8.49576 3.67752 8.37506 3.65433 8.25334 3.65539C8.13163 3.65645 8.01134 3.68173 7.8995 3.72978C7.78767 3.77782 7.68652 3.84765 7.60196 3.9352L1.18529 10.3519C1.01344 10.5238 0.916904 10.7569 0.916904 11C0.916904 11.243 1.01344 11.4761 1.18529 11.648Z"
                    fill="white"
                  />
                </svg>
              </div>
              <div className="col-4 text-center">
                <p
                  className="mb-0 text-white text-center"
                  style={{ fontSize: "20px", fontWeight: 500 }}
                >
                  Reseller
                </p>
              </div>
            </div>
            
            <div
              className="main-section px-3"
              style={{ paddingTop: "14px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              {/* User Profile Header Card */}
              <div style={headerCardStyle}>
                <img
                  src={admin?.image || male}
                  alt={admin?.name}
                  style={avatarStyle}
                />
                <div style={{ flex: 1 }}>
                  <h5 style={{ margin: 0, fontWeight: "700", fontSize: "16px", color: "#2f3542" }}>{admin?.name || "-"}</h5>
                  <p style={{ margin: 0, fontSize: "11px", color: "#747d8c", fontWeight: "500" }}>
                    User ID: #RSL{admin?.profileId || "-"}
                  </p>
                  <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
                    <span style={{ fontSize: "10px", padding: "2px 8px", backgroundColor: "#e8f0fe", borderRadius: "10px", fontWeight: "600", color: "#1a73e8", display: "inline-flex", alignItems: "center" }}>
                      <i className="fas fa-store" style={{ fontSize: "8px", marginRight: "3px" }}></i>Reseller
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid Cards Container */}
              <div style={gridCardStyle}>
                <div className="row g-2">
                  {/* Income */}
                  <div className="col-4">
                    <div
                      onClick={() => handleOpenAgencyIncome(admin?._id)}
                      style={gridItemStyle}
                      title="Income"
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
                      onClick={() => handleOpenHostHistory(admin?._id)}
                      style={gridItemStyle}
                      title="Broadcast Data"
                    >
                      <div style={circleIconStyle("#3498db")}>
                        <i className="fas fa-broadcast-tower"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Broadcast Data</span>
                    </div>
                  </div>

                  {/* Bank Account */}
                  <div className="col-4">
                    <div
                      onClick={() => handleOpenAgencyRedeemDetails(admin)}
                      style={gridItemStyle}
                      title="Bank Account"
                    >
                      <div style={circleIconStyle("#54a0ff")}>
                        <i className="fas fa-university"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Bank Account</span>
                    </div>
                  </div>

                  {/* Invite Member / Add Host */}
                  <div className="col-4">
                    <div onClick={handleOpenCreator} style={gridItemStyle}>
                      <div style={circleIconStyle("#1dd1a1")}>
                        <i className="fas fa-user-plus"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Invite Member</span>
                    </div>
                  </div>

                  {/* Add Sub Seller */}
                  <div className="col-4">
                    <div
                      onClick={() => navigate("/agencypanel/creators")}
                      style={gridItemStyle}
                      title="Add Sub Seller"
                    >
                      <div style={circleIconStyle("#1dd1a1")}>
                        <i className="fas fa-user-plus"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Add Sub Seller</span>
                    </div>
                  </div>

                  {/* Send to Sub Seller */}
                  <div className="col-4">
                    <div
                      onClick={() => navigate("/agencypanel/creators")}
                      style={gridItemStyle}
                      title="Send to Sub Seller"
                    >
                      <div style={circleIconStyle("#ff9f43")}>
                        <i className="fas fa-exchange-alt"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send to Sub Seller</span>
                    </div>
                  </div>

                  {/* Send to User */}
                  <div className="col-4">
                    <div
                      onClick={() => navigate("/agencypanel/creators")}
                      style={gridItemStyle}
                      title="Send to User"
                    >
                      <div style={circleIconStyle("#3867d6")}>
                        <i className="fas fa-coins"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send to User</span>
                    </div>
                  </div>

                  {/* Record */}
                  <div className="col-4">
                    <div
                      onClick={() => navigate("/agencypanel/creators")}
                      style={gridItemStyle}
                      title="Record"
                    >
                      <div style={circleIconStyle("#3867d6")}>
                        <i className="fas fa-clipboard-list"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Record</span>
                    </div>
                  </div>

                  {/* Record / Host Request */}
                  <div className="col-4">
                    <div
                      onClick={() => handleOpenCreatorDetails(admin?._id)}
                      style={gridItemStyle}
                      title="Record"
                    >
                      <div style={circleIconStyle("#3867d6")}>
                        <i className="fas fa-clipboard-list"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Record</span>
                    </div>
                  </div>

                  {/* Platform Policy */}
                  <div className="col-4">
                    <div
                      onClick={() => alert("Platform Policy: Rules and regulations apply.")}
                      style={gridItemStyle}
                      title="Platform Policy"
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
                      onClick={() => alert("Settings page is under development.")}
                      style={gridItemStyle}
                      title="Setting"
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
                      onClick={() => navigate("/agencypanel/agencyredeem")}
                      style={gridItemStyle}
                      title="KYC Verification"
                    >
                      <div style={circleIconStyle("#ffa801")}>
                        <i className="fas fa-id-card"></i>
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>KYC Verification</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CoinSeller />
      <AgencyRedeemCreate />
    </>
  );
};

export default Admin;
