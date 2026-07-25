import React, { useState } from "react";
import axios from "axios";
import { baseURL, key } from "../util/Config";

const PORTAL_TOKEN_KEY = "portalToken";

const shell = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#1a1a2e",
  padding: "24px 16px",
};

const card = {
  width: "100%",
  maxWidth: "360px",
  background: "#232342",
  borderRadius: "18px",
  padding: "26px 22px",
  boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
  color: "#fff",
};

const label = {
  display: "block",
  fontSize: "12px",
  fontWeight: 600,
  marginBottom: "6px",
  opacity: 0.85,
};

const input = {
  width: "100%",
  padding: "11px 13px",
  borderRadius: "10px",
  border: "1px solid #39396b",
  background: "#1c1c36",
  color: "#fff",
  fontSize: "14px",
  marginBottom: "14px",
  boxSizing: "border-box",
};

const button = (disabled) => ({
  width: "100%",
  padding: "12px",
  borderRadius: "24px",
  border: "none",
  background: disabled ? "#39396b" : "#3867d6",
  color: "#fff",
  fontWeight: 700,
  fontSize: "14px",
  cursor: disabled ? "not-allowed" : "pointer",
});

const tab = (active) => ({
  flex: 1,
  padding: "9px",
  borderRadius: "20px",
  border: "none",
  background: active ? "#3867d6" : "transparent",
  color: "#fff",
  fontWeight: 600,
  fontSize: "13px",
  cursor: "pointer",
});

/**
 * Portal Login / Sign Up: authenticates with user ID + password and hands the
 * session token to the panel, so panels no longer trust a bare id in the URL.
 */
const PortalLogin = ({ onAuthenticated }) => {
  const [mode, setMode] = useState("login");
  const [uniqueId, setUniqueId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isSignup = mode === "signup";

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!uniqueId.trim()) {
      setError("Please enter your user ID.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const endpoint = isSignup ? "portalAuth/signup" : "portalAuth/login";
      const body = isSignup
        ? { uniqueId: uniqueId.trim(), password, confirmPassword, email: email.trim() }
        : { uniqueId: uniqueId.trim(), password };

      const res = await axios.post(`${baseURL}${endpoint}`, body, {
        headers: { key },
        params: { key },
      });

      const data = res.data;
      if (!data?.status) {
        setError(data?.message || "Could not sign you in. Please try again.");
        return;
      }

      localStorage.setItem(PORTAL_TOKEN_KEY, data.token);
      setNotice(data.message || "Success");
      onAuthenticated?.(data.token, data.user);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not reach the server. Please check your connection."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={shell}>
      <form style={card} onSubmit={submit} noValidate>
        <h1 style={{ fontSize: "19px", margin: "0 0 4px", textAlign: "center" }}>
          LupLive Portal
        </h1>
        <p
          style={{
            fontSize: "12px",
            opacity: 0.7,
            textAlign: "center",
            margin: "0 0 18px",
          }}
        >
          {isSignup
            ? "Create a password for your user ID"
            : "Sign in with your user ID and password"}
        </p>

        <div
          style={{
            display: "flex",
            gap: "6px",
            background: "#1c1c36",
            borderRadius: "22px",
            padding: "4px",
            marginBottom: "18px",
          }}
        >
          <button type="button" style={tab(!isSignup)} onClick={() => switchMode("login")}>
            Login
          </button>
          <button type="button" style={tab(isSignup)} onClick={() => switchMode("signup")}>
            Sign Up
          </button>
        </div>

        <label style={label} htmlFor="portal-unique-id">
          User ID
        </label>
        <input
          id="portal-unique-id"
          style={input}
          type="text"
          inputMode="numeric"
          autoComplete="username"
          placeholder="e.g. 10125369"
          value={uniqueId}
          onChange={(e) => setUniqueId(e.target.value)}
        />

        {isSignup && (
          <>
            <label style={label} htmlFor="portal-email">
              Account email
            </label>
            <input
              id="portal-email"
              style={input}
              type="email"
              autoComplete="email"
              placeholder="The email on your account"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </>
        )}

        <label style={label} htmlFor="portal-password">
          Password
        </label>
        <input
          id="portal-password"
          style={input}
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "At least 6 characters" : "Your password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {isSignup && (
          <>
            <label style={label} htmlFor="portal-confirm">
              Confirm password
            </label>
            <input
              id="portal-confirm"
              style={input}
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </>
        )}

        {error ? (
          <div
            role="alert"
            style={{
              background: "rgba(214,48,49,0.15)",
              border: "1px solid rgba(214,48,49,0.5)",
              color: "#ff9f9f",
              borderRadius: "10px",
              padding: "9px 11px",
              fontSize: "12px",
              marginBottom: "12px",
            }}
          >
            {error}
          </div>
        ) : null}

        {notice && !error ? (
          <div
            role="status"
            style={{
              background: "rgba(46,213,115,0.14)",
              border: "1px solid rgba(46,213,115,0.45)",
              color: "#9ff5bd",
              borderRadius: "10px",
              padding: "9px 11px",
              fontSize: "12px",
              marginBottom: "12px",
            }}
          >
            {notice}
          </div>
        ) : null}

        <button type="submit" style={button(busy)} disabled={busy}>
          {busy ? "Please wait..." : isSignup ? "Create password" : "Login"}
        </button>

        <p
          style={{
            fontSize: "11px",
            opacity: 0.6,
            textAlign: "center",
            margin: "14px 0 0",
            lineHeight: 1.5,
          }}
        >
          {isSignup
            ? "Sign Up sets a password on your existing app account. It does not create a new account."
            : "Use the same user ID shown on your app profile."}
        </p>
      </form>
    </div>
  );
};

export { PORTAL_TOKEN_KEY };
export default PortalLogin;
