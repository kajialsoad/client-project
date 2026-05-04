import React, { Suspense, useEffect } from "react";

// routing
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
//redux
import { useDispatch, useSelector } from "react-redux";
//types
import { SET_ADMIN } from "./store/admin/types";

import Admin from "./pages/Admin";
import HostHistory from "./pages/HostHistory";
import HostHistoryInfo from "./pages/HostHistoryInfo";

function App() {
  const dispatch = useDispatch();
  const { isAuth } = useSelector((state) => state.admin);
  const token = localStorage.getItem("TOKEN");
  const key = localStorage.getItem("KEY");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check URL parameters for host ID
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    
    if (id) {
      console.log("Host ID found in URL:", id);
      localStorage.setItem("hostId", id);
      // Only redirect if we're on the root path
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/host/homePage", { replace: true });
      }
    } else if (localStorage.getItem("hostId")) {
      console.log("Host ID found in localStorage");
      // Only redirect to homepage if we're on the root path
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/host/homePage", { replace: true });
      }
    }
  }, []); // Run only once on mount

  useEffect(() => {
    if (!token && !key) return;
    dispatch({ type: SET_ADMIN, payload: token });
  }, [token, key, dispatch]);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          <Route path="/host/homePage" element={<Admin />} />
          <Route path="/host/hosthistory" element={<HostHistory />} />
          <Route path="/host/historyInfo" element={<HostHistoryInfo />} />
          <Route path="*" element={<Navigate to="/host/homePage" />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
