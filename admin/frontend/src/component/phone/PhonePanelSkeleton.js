import React from "react";

const frame = {
  width: "360px",
  height: "760px",
  backgroundColor: "#2d3436",
  borderRadius: "40px",
  padding: "12px",
  border: "4px solid #4b6584",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
};

const screen = {
  flex: 1,
  backgroundColor: "#f4f6fa",
  borderRadius: "32px",
  padding: "24px 14px 14px",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const card = {
  background: "#fff",
  borderRadius: "16px",
  padding: "15px",
  display: "flex",
  gap: "12px",
  alignItems: "center",
};

const shimmer = {
  background: "linear-gradient(90deg, #eceff4 25%, #f5f6fa 50%, #eceff4 75%)",
  backgroundSize: "200% 100%",
  animation: "phoneShimmer 1.2s ease-in-out infinite",
};

/**
 * Lightweight placeholder shown while the phone panel hydrates.
 */
const PhonePanelSkeleton = ({ name, uniqueId, image }) => (
  <div style={{ minHeight: "100vh", background: "#1a1a2e", padding: "20px 0" }}>
    <style>{`
      @keyframes phoneShimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
    <div style={frame}>
      <div style={screen}>
        <div style={card}>
          {image ? (
            <img
              src={image}
              alt={name || "User"}
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #ff3b82",
              }}
            />
          ) : (
            <div style={{ ...shimmer, width: 60, height: 60, borderRadius: "50%" }} />
          )}
          <div style={{ flex: 1 }}>
            <div
              style={{
                ...(name ? {} : shimmer),
                height: 16,
                width: name ? "auto" : "70%",
                borderRadius: 8,
                fontWeight: 700,
                color: "#2f3542",
                marginBottom: 6,
              }}
            >
              {name || ""}
            </div>
            <div style={{ fontSize: 11, color: "#747d8c" }}>
              {uniqueId ? `User ID: #${uniqueId}` : <span style={{ ...shimmer, display: "inline-block", width: 90, height: 10, borderRadius: 6 }} />}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              style={{
                ...shimmer,
                height: 72,
                borderRadius: 12,
                opacity: 0.85,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default PhonePanelSkeleton;
