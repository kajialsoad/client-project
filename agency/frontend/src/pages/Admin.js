import React, { useState, useEffect } from "react";

const Admin = () => {
  const [simulatorUrl, setSimulatorUrl] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const getAgencyId = () => {
      const rawAgency = localStorage.getItem("AGENCY");
      let agencyObj = null;
      try {
        agencyObj = rawAgency ? JSON.parse(rawAgency) : null;
      } catch (e) {
        console.error(e);
      }
      return localStorage.getItem("agencyId") || agencyObj?._id || agencyObj?.id;
    };

    const agencyId = getAgencyId();
    if (!agencyId || agencyId === "null" || agencyId === "undefined") {
      // Without a real account id the panel would request an unresolvable
      // profile, so surface the login problem instead.
      setLoadError(true);
      return;
    }
    const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    const base = isLocal ? "http://localhost:5001" : "https://admin.luplive.com";
    setSimulatorUrl(`${base}/phone-panel?id=${encodeURIComponent(agencyId)}`);
  }, []);

  if (loadError) {
    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0F1219",
          color: "#fff",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <h2 style={{ fontSize: "18px", marginBottom: "8px" }}>Session expired</h2>
        <p style={{ fontSize: "13px", opacity: 0.75, maxWidth: "320px" }}>
          Your agency session could not be found. Please open the Agency Center again from the app.
        </p>
      </div>
    );
  }

  if (!simulatorUrl) return null;

  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    return (
      <iframe
        src={simulatorUrl}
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
        src={simulatorUrl}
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
