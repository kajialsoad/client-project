import React from "react";

const Admin = () => {
  const getCoinSellerId = () => {
    const rawAgency = localStorage.getItem("AGENCY");
    let agencyObj = null;
    try {
      agencyObj = rawAgency ? JSON.parse(rawAgency) : null;
    } catch (e) {
      console.error(e);
    }
    return localStorage.getItem("coinSellerId") || agencyObj?._id || agencyObj?.id;
  };

  const coinSellerId = getCoinSellerId();

  const getAdminSimulatorUrl = () => {
    const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    const base = isLocal ? "http://localhost:5001" : "https://admin.luplive.com";
    return `${base}/phone-panel?id=${coinSellerId}`;
  };

  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    return (
      <iframe
        src={getAdminSimulatorUrl()}
        style={{
          width: "100vw",
          height: "100vh",
          border: "none",
          margin: 0,
          padding: 0,
          overflow: "hidden"
        }}
        title="Phone Simulator"
      />
    );
  }

  // Desktop view: Center the simulator inside a phone frame mockup
  return (
    <div
      style={{
        background: "#0F1219",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: 0,
        padding: 0,
        overflow: "hidden"
      }}
    >
      <iframe
        src={getAdminSimulatorUrl()}
        style={{
          width: "360px",
          height: "740px",
          border: "none",
          borderRadius: "40px",
          boxShadow: "0 12px 40px rgba(0,0,0,0.8)",
          background: "#000"
        }}
        title="Phone Simulator"
      />
    </div>
  );
};

export default Admin;
