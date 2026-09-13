import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./store/provider";
import axios from "axios";
import { baseURL, key } from "./util/Config";
import { CLOSE_SPINNER_PROGRESS, OPEN_SPINNER_PROGRESS } from "./store/spinner/types";
import { UNSET_ADMIN } from "./store/admin/types";
import "./assets/css/main.min.css";
import "./assets/css/custom.css";

// Suppress third-party Chrome / browser extension errors from triggering CRA error overlay
if (typeof window !== "undefined") {
  const isExtensionError = (err, filename) => {
    const stack = (err && err.stack) ? String(err.stack) : "";
    const file = filename || (err && err.filename) || "";
    const msg = (err && err.message) ? String(err.message) : String(err || "");
    return (
      file.includes("chrome-extension://") ||
      file.includes("moz-extension://") ||
      stack.includes("chrome-extension://") ||
      stack.includes("moz-extension://") ||
      stack.includes("eppiocemhmnlbhjplcgkofciiegomcon") ||
      file.includes("executors/200.js") ||
      stack.includes("executors/200.js") ||
      msg.includes("M_ID") ||
      msg.includes("ResizeObserver loop")
    );
  };

  window.addEventListener("error", (event) => {
    if (isExtensionError(event.error, event.filename)) {
      event.stopImmediatePropagation();
      event.preventDefault();
      return true;
    }
  }, true);

  window.addEventListener("unhandledrejection", (event) => {
    if (isExtensionError(event.reason)) {
      event.stopImmediatePropagation();
      event.preventDefault();
      return true;
    }
  }, true);
}

const token = sessionStorage.getItem("token");

// Axios Defaults
axios.defaults.baseURL = baseURL;

// Default Key Join In Axios
axios.defaults.headers.common["Authorization"] = token;
axios.defaults.headers.common["key"] = key;

const isPublicUnauthedPath = () => {
  const path = window.location.pathname || "";
  return path.includes("phone-panel") || path.startsWith("/invite");
};

// Axios Interceptors
axios.interceptors.request.use(
  (req) => {
    if (!isPublicUnauthedPath()) {
      store.dispatch({ type: OPEN_SPINNER_PROGRESS });
    }
    if (req.method && req.method.toLowerCase() === "get") {
      req.params = { ...req.params, _t: Date.now() };
    }
    return req;
  },
  (error) => {
    console.error("Request Error:", error);
    if (!isPublicUnauthedPath()) {
      store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
    }
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (res) => {
    if (!isPublicUnauthedPath()) {
      store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
    }
    return res;
  },
  (err) => {
    if (err.message === "Network Error") {
      console.error("Network Error:", err);
    }
    
    // Global 401 Error Handling (Token Invalidated)
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      if (!isPublicUnauthedPath()) {
        sessionStorage.clear();
        localStorage.clear();
        store.dispatch({ type: UNSET_ADMIN });
        window.location.href = "/admin/login";
      }
    }

    if (!isPublicUnauthedPath()) {
      store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
    }
    return Promise.reject(err);
  }
);

// ReactDOM Render
const root = ReactDOM.createRoot(document.getElementById("root"));
const phonePanelBoot = (
  <div style={{ minHeight: "100vh", background: "#1a1a2e" }} />
);
root.render(
  <Provider store={store}>
    {isPublicUnauthedPath() ? (
      <App />
    ) : (
      <PersistGate loading={phonePanelBoot} persistor={persistor}>
        <App />
      </PersistGate>
    )}
  </Provider>
);

// Report Web Vitals (Optional)
reportWebVitals();
