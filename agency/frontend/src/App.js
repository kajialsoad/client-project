import React, { Suspense, useEffect } from "react";
// routing
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
// types
import { SET_ADMIN } from "./store/admin/types";

import Admin from "./pages/Admin";
import TotalIncome from "./pages/TotalIncome";
import Creators from "./pages/Creators";
import HostHistory from "./pages/HostHistory";
import { AgencyRedeem } from "../src/pages/AgencyRedeem";
import HostRequest from "./pages/hostRequest/HostRequest";

function App() {
  const dispatch = useDispatch();
  const { isAuth } = useSelector((state) => state.admin);
  const token = localStorage.getItem("TOKEN");
  const key = localStorage.getItem("KEY");
  const navigate = useNavigate();
  const location = useLocation();


  // When Open In Local :-
  
  // const params = new URLSearchParams(window.location.search);
  // const agencyId = params.get("id") || localStorage.getItem("agencyId");
  // localStorage.setItem("agencyId", agencyId);

  useEffect(() => {
    if (!token && !key) return;
    dispatch({ type: SET_ADMIN, payload: token });
  }, [token, key, dispatch]);

  // When Open in Server :-

  useEffect(() => {
    // Parse parameter 'id' from search, hash, or router location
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
      console.log("Agency ID found in URL:", id);
      localStorage.setItem("agencyId", id);
      // Always land on phone-simulator home (not old desktop portal)
      if (
        location.pathname === "/" ||
        location.pathname === "" ||
        location.pathname.toLowerCase().includes("dashboard") ||
        location.pathname.toLowerCase().includes("login")
      ) {
        navigate("/agencypanel/homePage", { replace: true });
      }
    } else if (localStorage.getItem("agencyId")) {
      console.log("Agency ID found in localStorage");
      if (location.pathname === "/" || location.pathname === "") {
        navigate("/agencypanel/homePage", { replace: true });
      }
    }
  }, [location, navigate]); // Run on mount and routing change

  return (
    <div className="App">
      <Suspense fallback={""}>
        <Routes>
          <Route path="/agencypanel/homePage" element={<Admin />} />
          <Route path="/agencypanel/Income" element={<TotalIncome />} />
          <Route path="/agencypanel/creators" element={<Creators />} />
          <Route path="/agencypanel/creatorRequest" element={<HostRequest />} />
          <Route path="/agencypanel/hosthistory" element={<HostHistory />} />
          <Route
              path={"/agencypanel/agencyredeem"}
              element={<AgencyRedeem />} 
            />
          <Route
            path="/"
            element={<Navigate to="/agencypanel/homePage" replace />}
          />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
