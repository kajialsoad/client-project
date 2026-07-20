import React from "react";
import { Outlet } from "react-router-dom";

/** Same phone chrome as admin PhoneSimulator — all portal pages stay inside this frame */
const phoneFrameStyle = {
  width: "360px",
  height: "760px",
  maxWidth: "100vw",
  maxHeight: "100vh",
  backgroundColor: "#2d3436",
  borderRadius: "40px",
  padding: "12px",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
  border: "4px solid #4b6584",
  position: "relative",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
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
  backgroundColor: "#0F1219",
  borderRadius: "32px",
  overflowY: "auto",
  overflowX: "hidden",
  position: "relative",
  WebkitOverflowScrolling: "touch",
};

const outerStyle = {
  minHeight: "100vh",
  width: "100%",
  background: "#0a0c10",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "16px 8px",
  boxSizing: "border-box",
};

/**
 * Wraps portal routes so Income / Host / Request / etc. stay in phone simulation UI
 * instead of expanding to full desktop layout.
 */
function PhoneShell({ children }) {
  return (
    <div style={outerStyle} className="phone-shell-outer">
      <div style={phoneFrameStyle} className="phone-shell-frame">
        <div style={phoneNotchStyle} />
        <div style={phoneScreenStyle} className="phone-shell-screen">
          {children != null ? children : <Outlet />}
        </div>
      </div>
    </div>
  );
}

export default PhoneShell;
