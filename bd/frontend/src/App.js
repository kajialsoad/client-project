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
      localStorage.setItem("bdId", id);
      try {
        localStorage.removeItem("AGENCY");
        localStorage.removeItem("agencyId");
      } catch (e) {
        /* ignore */
      }
      const path = String(location.pathname || "").toLowerCase();
      if (
        path === "/" ||
        path === "" ||
        path.includes("dashboard") ||
        path.includes("agencypanel")
      ) {
        navigate("/bdpanel/homePage", { replace: true });
      }
    } else if (localStorage.getItem("bdId")) {
      const path = String(location.pathname || "").toLowerCase();
      if (path === "/" || path === "" || path.includes("agencypanel")) {
        navigate("/bdpanel/homePage", { replace: true });
      }
    }
  }, [location, navigate]);

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          <Route path="/bdpanel/homePage" element={<Admin />} />
          <Route path="/bdpanel/Income" element={<TotalIncome />} />
          <Route path="/bdpanel/creators" element={<Creators />} />
          <Route path="/bdpanel/creatorRequest" element={<HostRequest />} />
          <Route path="/bdpanel/hosthistory" element={<HostHistory />} />
          <Route path="/bdpanel/agencyredeem" element={<AgencyRedeem />} />
          {/* Legacy agencypanel paths redirect to BD — never load Agency UI in this shell. */}
          <Route path="/agencypanel/*" element={<Navigate to="/bdpanel/homePage" replace />} />
          <Route path="/" element={<Navigate to="/bdpanel/homePage" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
