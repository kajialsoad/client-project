import React, { useState, useEffect } from "react";

const Admin = () => {
  const [simulatorUrl, setSimulatorUrl] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    // BD Center must only open the BD management seat — never fall back to a
    // stale Agency session left in WebView localStorage from another portal.
    try {
      localStorage.removeItem("AGENCY");
      localStorage.removeItem("agencyId");
    } catch (e) {
      /* ignore */
    }

    const getBdId = () => {
      const fromUrl = new URLSearchParams(window.location.search).get("id");
      if (fromUrl && /^[a-fA-F0-9]{24}$/.test(fromUrl)) return fromUrl;
      const stored = localStorage.getItem("bdId");
      if (stored && stored !== "null" && stored !== "undefined") return stored;
      return null;
    };

    const bdId = getBdId();
    if (!bdId || bdId === "null" || bdId === "undefined") {
      setLoadError(true);
      return;
    }

    localStorage.setItem("bdId", bdId);

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const base = isLocal ? "http://localhost:5001" : "https://admin.luplive.com";
    setSimulatorUrl(`${base}/phone-panel?id=${encodeURIComponent(bdId)}`);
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
          Your BD session could not be found. Please open the BD Center again from the app.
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
        title="BD Phone Simulator"
      />
    );
  }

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
        title="BD Phone Simulator"
      />
    </div>
  );
};

export default Admin;
