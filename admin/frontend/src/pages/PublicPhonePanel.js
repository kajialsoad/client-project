import React, { useEffect, useState } from "react";
import axios from "axios";
import PhoneSimulator from "./PhoneSimulator";
import { baseURL, key } from "../util/Config";

/**
 * Public Android WebView entry for role portals (Agency / Host / CM / Sub Admin
 * / BD / Direct Seller / Coin Seller) Phone Simulator.
 * URL: /phone-panel?id=<accountId>
 *
 * Never substitutes placeholder data: if the account cannot be resolved the
 * panel surfaces the error instead of silently showing someone else's profile.
 */
const PublicPhonePanel = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id || id === "null" || id === "undefined" || id.length < 12) {
      setError("No account ID was provided in the link.");
      setLoading(false);
      return;
    }

    axios
      .get(`${baseURL}managementAccount/phone/${id}`, {
        headers: { key },
        params: { key },
      })
      .then((res) => {
        if (res.data?.status && res.data.data) {
          const data = res.data.data;
          setUser({
            ...data,
            id: data.id || data._id,
            _id: data._id || data.id,
            role: data.roleType,
            roleType: data.roleType,
          });
        } else {
          setError(res.data?.message || "This account could not be found.");
        }
      })
      .catch((err) => {
        console.error("Failed to load account profile", err);
        setError("Could not load your profile. Please check your connection and try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1a2e",
          color: "#fff",
        }}
      >
        Loading...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1a2e",
          color: "#fff",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>⚠️</div>
        <h2 style={{ fontSize: "18px", margin: "0 0 8px" }}>Profile unavailable</h2>
        <p style={{ fontSize: "13px", opacity: 0.75, margin: 0, maxWidth: "320px" }}>
          {error || "This account could not be found."}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            marginTop: "20px",
            padding: "10px 22px",
            borderRadius: "22px",
            border: "none",
            background: "#3867d6",
            color: "#fff",
            fontWeight: 600,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#1a1a2e",
        padding: "20px 0",
      }}
    >
      <PhoneSimulator
        user={user}
        onBack={() => {
          try {
            if (window.AndroidBridge && window.AndroidBridge.close) {
              window.AndroidBridge.close();
            } else if (window.showAndroidToast) {
              window.showAndroidToast();
            }
          } catch (e) {
            /* ignore */
          }
        }}
        onUpdateUser={(u) => setUser(u)}
      />
    </div>
  );
};

export default PublicPhonePanel;
