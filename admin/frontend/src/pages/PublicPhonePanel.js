import React, { useEffect, useState } from "react";
import axios from "axios";
import PhoneSimulator from "./PhoneSimulator";
import { baseURL, key } from "../util/Config";

const defaultMockUser = {
  id: "6699a9a9a9a9a9a9a9a9a9a9",
  _id: "6699a9a9a9a9a9a9a9a9a9a9",
  name: "Hh gg",
  uniqueId: "10531908",
  roleType: "bd",
  role: "bd",
  diamond: 100,
  rCoin: 1000,
  isActive: true,
  image: ""
};

/**
 * Public Android WebView entry for CM / Sub Admin Phone Simulator.
 * URL: /phone-panel?id=<managementAccountId>
 */
const PublicPhonePanel = () => {
  const [user, setUser] = useState(defaultMockUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id || id === "null" || id === "undefined" || id.length < 12) {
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
        }
      })
      .catch((err) => {
        console.error("Failed to load user profile, using static mockup fallback", err);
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
