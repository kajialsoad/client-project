import React, { Suspense, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { SET_ADMIN } from "./store/admin/types";

import PhoneShell from "./component/PhoneShell";
import Admin from "./pages/Admin";
import TotalIncome from "./pages/TotalIncome";
import Creators from "./pages/Creators";
import HostHistory from "./pages/HostHistory";
import { AgencyRedeem } from "../src/pages/AgencyRedeem";
import HostRequest from "./pages/hostRequest/HostRequest";

function App() {
  const dispatch = useDispatch();
  const token = localStorage.getItem("TOKEN");
  const key = localStorage.getItem("KEY");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!token && !key) return;
    dispatch({ type: SET_ADMIN, payload: token });
  }, [token, key, dispatch]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");

    if (id) {
      localStorage.setItem("agencyId", id);
      if (
        location.pathname === "/" ||
        location.pathname === "" ||
        location.pathname.toLowerCase().includes("dashboard") ||
        location.pathname.toLowerCase().includes("login")
      ) {
        navigate("/agencypanel/homePage", { replace: true });
      }
    } else if (localStorage.getItem("agencyId")) {
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/agencypanel/homePage", { replace: true });
      }
    }
  }, []);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          {/* All agency pages stay inside PhoneSimulator-style frame */}
          <Route element={<PhoneShell />}>
            <Route path="/agencypanel/homePage" element={<Admin />} />
            <Route path="/agencypanel/Income" element={<TotalIncome />} />
            <Route path="/agencypanel/creators" element={<Creators />} />
            <Route path="/agencypanel/creatorRequest" element={<HostRequest />} />
            <Route path="/agencypanel/hosthistory" element={<HostHistory />} />
            <Route path="/agencypanel/agencyredeem" element={<AgencyRedeem />} />
            <Route path="/" element={<Navigate to="/agencypanel/homePage" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
