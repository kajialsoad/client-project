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
    const getParam = (name) => {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get(name)) return searchParams.get(name);
      
      const hash = window.location.hash;
      const hashSearchIndex = hash.indexOf("?");
      if (hashSearchIndex !== -1) {
        const hashParams = new URLSearchParams(hash.substring(hashSearchIndex));
        if (hashParams.get(name)) return hashParams.get(name);
      }
      
      const routeParams = new URLSearchParams(location.search);
      if (routeParams.get(name)) return routeParams.get(name);
      
      return null;
    };
    
    const id = getParam("id");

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
  }, [location, navigate]);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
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
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
