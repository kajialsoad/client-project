import React, { useState, useEffect } from "react";

// Host panel now mirrors the Agency panel: it simply embeds the shared
// Phone Simulator (admin.luplive.com/phone-panel) so the host sees the same
// modern UI (Income, Salary, Broadcast, KYC, etc.) as every other role.
const Admin = () => {
  const [simulatorUrl, setSimulatorUrl] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const getHostId = () => {
      const rawHost = localStorage.getItem("HOST");
      let hostObj = null;
      try {
        hostObj = rawHost ? JSON.parse(rawHost) : null;
      } catch (e) {
        console.error(e);
      }
      return localStorage.getItem("hostId") || hostObj?._id || hostObj?.id;
    };

    const hostId = getHostId();
    if (!hostId || hostId === "null" || hostId === "undefined") {
      setLoadError(true);
      return;
    }
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const base = isLocal ? "http://localhost:5001" : "https://admin.luplive.com";
    setSimulatorUrl(`${base}/phone-panel?id=${encodeURIComponent(hostId)}&role=host`);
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
          Your host session could not be found. Please open the Host Center again from the app.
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
          overflow: "hidden",
        }}
        title="Phone Simulator"
      />
    );
  }

  // Desktop view: center the simulator inside a phone frame mockup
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
        overflow: "hidden",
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
          background: "#000",
        }}
        title="Phone Simulator"
      />
    </div>
  );
};

export default Admin;
