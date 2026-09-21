
import React, { Suspense, useEffect, useState, lazy } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// Redux
import { useDispatch } from "react-redux";
// Types
import { SET_ADMIN, UNSET_ADMIN } from "./store/admin/types";

import { IdleTimeoutManager } from "idle-timer-manager";

import Spinner from "./pages/Spinner";
import axios from "axios"
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = lazy(() => import("./pages/LoginPage"));
const UnlockScreenPage = lazy(() => import("./pages/UnlockScreenPage"));
const Page404 = lazy(() => import("./pages/Page404"));
const Admin = lazy(() => import("./pages/Admin"));
const AuthRouter = lazy(() => import("./util/AuthRouter"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const Registration = lazy(() => import("./pages/Registration"));
const UpdateCode = lazy(() => import("./pages/UpdateCode"));
const PublicPhonePanel = lazy(() => import("./pages/PublicPhonePanel"));
const InviteLanding = lazy(() => import("./pages/InviteLanding"));

const routeFallback = (
  <div style={{ minHeight: "100vh", background: "#1a1a2e" }} />
);

const adminTheme = createTheme({
  components: {
    MuiModal: {
      defaultProps: {
        disableEnforceFocus: true,
      },
    },
  },
});

const isPublicUnauthedPath = () => {
  const path = window.location.pathname || "";
  return path.includes("phone-panel") || path.startsWith("/invite");
};

function App() {
  const dispatch = useDispatch();
  const isAuth = sessionStorage.getItem("isAuth");
  const token = sessionStorage.getItem("TOKEN");
  const key = sessionStorage.getItem("KEY");
  const [login, setLogin] = useState(null);

  useEffect(() => {
    if (isPublicUnauthedPath()) {
      setLogin(false);
      return;
    }
    axios
      .get("/validateLogin")
      .then((res) => {
        setLogin(res.data.login);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    if (!token && !key) return;
    dispatch({ type: SET_ADMIN, payload: token })
  }, [dispatch, token, key]);

  useEffect(() => {
    if (isPublicUnauthedPath()) {
      return undefined;
    }
    const manager = new IdleTimeoutManager({
      timeout: 1800, // 30 minutes
      onExpired: () => {
        dispatch({ type: UNSET_ADMIN });
        window.location.href = "/";
      },
    });

    return () => {
      manager.clear();
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={adminTheme}>
    <div className="App">
      <Suspense fallback={routeFallback}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot" element={<ForgotPassword />} />
            <Route path="/changePassword/:id" element={<ChangePassword />} />
            <Route path="/unlock" element={<UnlockScreenPage />} />

            {/* Registration and Code Update (if needed) */}
            <Route path="/registration" element={<Registration />} />
            <Route path="/code" element={<UpdateCode />} />
            {/* Android WebView: role Phone Simulator (opened with ?id=...) */}
            <Route path="/phone-panel" element={<PublicPhonePanel />} />
            {/* Public live-room invite landing (WhatsApp / browser share links) */}
            <Route path="/invite" element={<InviteLanding />} />
            <Route path="/invite/room/:roomId" element={<InviteLanding />} />
            <Route path="/invite/:code" element={<InviteLanding />} />
            <Route path="/invite/*" element={<InviteLanding />} />

            <Route element={<AuthRouter />}>
              <Route path="/admin/*" element={<Admin />} />
            </Route>

            {/* Fallback Route */}
            <Route path="*" element={<Page404 />} />
          </Routes>
          <Spinner />
          <ToastContainer />
        </BrowserRouter>
      </Suspense>
    </div>
    </ThemeProvider>
  );
}

export default App;
