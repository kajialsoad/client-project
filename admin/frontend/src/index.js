import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

// Redux Store
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./store/provider";

// Axios Configuration
import axios from "axios";
import { baseURL, key } from "./util/Config";

// Spinner Action Types
import { CLOSE_SPINNER_PROGRESS, OPEN_SPINNER_PROGRESS } from "./store/spinner/types";
import { UNSET_ADMIN } from "./store/admin/types";

const token = sessionStorage.getItem("token");

// Axios Defaults
axios.defaults.baseURL = baseURL;

// Default Key Join In Axios
axios.defaults.headers.common["Authorization"] = token;
axios.defaults.headers.common["key"] = key;

const isPublicPhonePanel = () => window.location.pathname.includes("phone-panel");

// Axios Interceptors
axios.interceptors.request.use(
  (req) => {
    if (!isPublicPhonePanel()) {
      store.dispatch({ type: OPEN_SPINNER_PROGRESS });
    }
    if (req.method && req.method.toLowerCase() === "get") {
      req.params = { ...req.params, _t: Date.now() };
    }
    return req;
  },
  (error) => {
    console.error("Request Error:", error);
    if (!isPublicPhonePanel()) {
      store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
    }
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (res) => {
    if (!isPublicPhonePanel()) {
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
      if (!isPublicPhonePanel()) {
        sessionStorage.clear();
        localStorage.clear();
        store.dispatch({ type: UNSET_ADMIN });
        window.location.href = "/admin/login";
      }
    }

    if (!isPublicPhonePanel()) {
      store.dispatch({ type: CLOSE_SPINNER_PROGRESS });
    }
    return Promise.reject(err);
  }
);

// ReactDOM Render
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <App />
    </PersistGate>
  </Provider>
);

// Report Web Vitals (Optional)
reportWebVitals();
