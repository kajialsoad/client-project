import React, { useEffect, useState } from "react";
import axios from "axios";
import PhoneSimulator from "./PhoneSimulator";
import { baseURL, key } from "../util/Config";

/**
 * Public Android WebView entry for CM / Sub Admin Phone Simulator.
 * URL: /phone-panel?id=<managementAccountId>
 */
const PublicPhonePanel = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id) {
      setError("Missing account id");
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
          setError(res.data?.message || "Account not found");
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load");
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
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1a2e",
          color: "#ff6b6b",
          padding: 24,
          textAlign: "center",
        }}
      >
        {error || "Unable to open phone panel"}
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
