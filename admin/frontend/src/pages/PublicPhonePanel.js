import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import PhoneSimulator from "./PhoneSimulator";
import PortalLogin, { PORTAL_TOKEN_KEY } from "./PortalLogin";
import { baseURL, key } from "../util/Config";

const screen = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  background: "#1a1a2e",
  color: "#fff",
  padding: "24px",
  textAlign: "center",
};

/**
 * Public entry for role portals (Agency / Host / CM / Sub Admin / BD /
 * Direct Seller / Coin Seller).
 *
 * Two ways in:
 *  - `?id=<accountId>` opened from the app (existing behaviour), and
 *  - user ID + password login, which also proves panel ownership server-side.
 *
 * Never substitutes placeholder data: unresolved accounts show an explicit
 * error instead of silently rendering someone else's profile.
 */
const PublicPhonePanel = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const authHeaders = useCallback(() => {
    const token = localStorage.getItem(PORTAL_TOKEN_KEY);
    return token ? { key, Authorization: `Bearer ${token}` } : { key };
  }, []);

  const loadPanel = useCallback(
    async (panelId) => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`${baseURL}managementAccount/phone/${panelId}`, {
          headers: authHeaders(),
          params: { key },
        });
        const body = res.data;
        if (body?.status && body.data) {
          const data = body.data;
          setUser({
            ...data,
            id: data.id || data._id,
            _id: data._id || data.id,
            role: data.roleType,
            roleType: data.roleType,
          });
        } else {
          setError(body?.message || "This account could not be found.");
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401) {
          // Session expired or invalid: fall back to the login screen.
          localStorage.removeItem(PORTAL_TOKEN_KEY);
          setNeedsLogin(true);
        } else if (status === 403) {
          setError("You do not have access to this panel.");
        } else {
          console.error("Failed to load account profile", err);
          setError("Could not load your profile. Please check your connection and try again.");
        }
      } finally {
        setLoading(false);
      }
    },
    [authHeaders]
  );

  // Picks the panel to open for an account that holds several roles.
  const choosePanelId = (loggedInUser) => {
    const roles = loggedInUser?.roles || [];
    if (!roles.length) return loggedInUser?._id || loggedInUser?.id;
    const params = new URLSearchParams(window.location.search);
    const requestedRole = (params.get("role") || "").toLowerCase();
    const match = roles.find((r) => r.role === requestedRole);
    return (match || roles[0]).panelId;
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const hasValidId = id && id !== "null" && id !== "undefined" && id.length >= 12;

    if (hasValidId) {
      loadPanel(id);
      return;
    }

    // No id in the link: resume an existing session, else ask for credentials.
    const token = localStorage.getItem(PORTAL_TOKEN_KEY);
    if (!token) {
      setNeedsLogin(true);
      setLoading(false);
      return;
    }

    axios
      .get(`${baseURL}portalAuth/me`, {
        headers: { key, Authorization: `Bearer ${token}` },
        params: { key },
      })
      .then((res) => {
        if (res.data?.status && res.data.user) {
          loadPanel(choosePanelId(res.data.user));
        } else {
          localStorage.removeItem(PORTAL_TOKEN_KEY);
          setNeedsLogin(true);
          setLoading(false);
        }
      })
      .catch(() => {
        localStorage.removeItem(PORTAL_TOKEN_KEY);
        setNeedsLogin(true);
        setLoading(false);
      });
  }, [loadPanel]);

  const handleAuthenticated = (_token, loggedInUser) => {
    setNeedsLogin(false);
    loadPanel(choosePanelId(loggedInUser));
  };

  if (needsLogin) {
    return <PortalLogin onAuthenticated={handleAuthenticated} />;
  }

  if (loading) {
    return <div style={screen}>Loading...</div>;
  }

  if (error || !user) {
    return (
      <div role="alert" style={screen}>
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>⚠️</div>
        <h2 style={{ fontSize: "18px", margin: "0 0 8px" }}>Profile unavailable</h2>
        <p style={{ fontSize: "13px", opacity: 0.75, margin: 0, maxWidth: "320px" }}>
          {error || "This account could not be found."}
        </p>
        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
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
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(PORTAL_TOKEN_KEY);
              setError("");
              setNeedsLogin(true);
            }}
            style={{
              padding: "10px 22px",
              borderRadius: "22px",
              border: "1px solid #39396b",
              background: "transparent",
              color: "#fff",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a2e", padding: "20px 0" }}>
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
