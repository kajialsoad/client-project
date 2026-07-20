import React, { Suspense, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch } from "react-redux";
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
      localStorage.setItem("coinSellerId", id);
      localStorage.setItem("agencyId", id);
      if (
        location.pathname === "/" ||
        location.pathname === "" ||
        location.pathname.toLowerCase().includes("dashboard")
      ) {
        navigate("/coinsellerpanel/homePage", { replace: true });
      }
    } else if (localStorage.getItem("coinSellerId") || localStorage.getItem("agencyId")) {
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/coinsellerpanel/homePage", { replace: true });
      }
    }
  }, []);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          <Route element={<PhoneShell />}>
            <Route path="/coinsellerpanel/homePage" element={<Admin />} />
            <Route path="/coinsellerpanel/Income" element={<TotalIncome />} />
            <Route path="/coinsellerpanel/creators" element={<Creators />} />
            <Route path="/coinsellerpanel/creatorRequest" element={<HostRequest />} />
            <Route path="/coinsellerpanel/hosthistory" element={<HostHistory />} />
            <Route path="/coinsellerpanel/agencyredeem" element={<AgencyRedeem />} />
            <Route path="/agencypanel/homePage" element={<Admin />} />
            <Route path="/agencypanel/Income" element={<TotalIncome />} />
            <Route path="/agencypanel/creators" element={<Creators />} />
            <Route path="/agencypanel/creatorRequest" element={<HostRequest />} />
            <Route path="/agencypanel/hosthistory" element={<HostHistory />} />
            <Route path="/agencypanel/agencyredeem" element={<AgencyRedeem />} />
            <Route path="/" element={<Navigate to="/coinsellerpanel/homePage" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
