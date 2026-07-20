import React, { Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { SET_ADMIN } from "./store/admin/types";

import PhoneShell from "./component/PhoneShell";
import Admin from "./pages/Admin";
import HostHistory from "./pages/HostHistory";
import HostHistoryInfo from "./pages/HostHistoryInfo";

function App() {
  const dispatch = useDispatch();
  const token = localStorage.getItem("TOKEN");
  const key = localStorage.getItem("KEY");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");

    if (id) {
      localStorage.setItem("hostId", id);
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/host/homePage", { replace: true });
      }
    } else if (localStorage.getItem("hostId")) {
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/host/homePage", { replace: true });
      }
    }
  }, []);

  useEffect(() => {
    if (!token && !key) return;
    dispatch({ type: SET_ADMIN, payload: token });
  }, [token, key, dispatch]);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          <Route element={<PhoneShell />}>
            <Route path="/host/homePage" element={<Admin />} />
            <Route path="/host/hosthistory" element={<HostHistory />} />
            <Route path="/host/historyInfo" element={<HostHistoryInfo />} />
            <Route path="*" element={<Navigate to="/host/homePage" />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
