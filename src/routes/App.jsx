import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";

import Login          from "../pages/Login";
import Register       from "../pages/Register";
import MainApp        from "../pages/MainApp";
import ProductList    from "../pages/ProductList";
import Notifications  from "../pages/Notifications";
import Supplier       from "../pages/Supplier";
import Categories     from "../pages/Categories";
import ProfitLoss     from "../pages/ProfitLoss";
import MyPlan         from "../pages/MyPlan";
import AboutApp       from "../pages/AboutApp";
import TermsConditions from "../pages/TermsConditions";
import StockIn        from "../pages/StockIn";
import StockOut       from "../pages/StockOut";
import Credit         from "../pages/Credit";
import EditProfile    from "../pages/EditProfile";

/* ─────────────────────────────────────────────────────────
   PrivateRoute — redirects to /login if not authenticated.
   Shows nothing while the session is still being restored
   from localStorage (ready === false) to avoid a flash.
   ───────────────────────────────────────────────────────── */
function PrivateRoute({ children }) {
  const { isAuthenticated, ready } = useAuth();
  if (!ready) return null;                              // still hydrating
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

/* ─────────────────────────────────────────────────────────
   Transition wrapper — fades + slides old page out,
   then lets React unmount it and mount the new page
   which gets the pageFadeUp animation via .with-sidebar.
   ───────────────────────────────────────────────────────── */
function TransitionWatcher() {
  const location  = useLocation();
  const prevPath  = useRef(location.pathname);

  useEffect(() => {
    // pathname changed — find every .with-sidebar that is about to leave
    // (the old DOM hasn't been replaced yet at this point) and play exit
    if (prevPath.current === location.pathname) return;
    prevPath.current = location.pathname;

    // Briefly flash a full-viewport fade overlay for silky-smooth feel
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      background: transparent;
      animation: routeFadeOverlay 0.38s cubic-bezier(0.22,1,0.36,1) both;
    `;

    // Inject keyframes once
    if (!document.getElementById("__route-fade-style")) {
      const style = document.createElement("style");
      style.id = "__route-fade-style";
      style.textContent = `
        @keyframes routeFadeOverlay {
          0%   { opacity: .18; }
          100% { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(overlay);
    const cleanup = () => overlay.remove();
    overlay.addEventListener("animationend", cleanup);
    setTimeout(cleanup, 500);
  }, [location.pathname]);

  return null;
}

function App() {
  const location = useLocation();

  return (
    <>
      <TransitionWatcher />

      {/*
        KEY on Routes forces every route component to fully
        unmount + remount on path change, retriggering the
        pageFadeUp animation on .with-sidebar automatically.
        MainApp paths share the same key so the snap-container
        doesn't remount when scrolling between tabs.
      */}
      <Routes location={location} key={getRouteKey(location.pathname)}>
        <Route path="/"          element={<Navigate to="/login" replace />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/signup"    element={<Register />} />

        {/* ── Main snap-container (4 tabs, one shell) ── */}
        <Route path="/dashboard" element={<PrivateRoute><MainApp /></PrivateRoute>} />
        <Route path="/inventory" element={<PrivateRoute><MainApp /></PrivateRoute>} />
        <Route path="/reports"   element={<PrivateRoute><MainApp /></PrivateRoute>} />
        <Route path="/more"      element={<PrivateRoute><MainApp /></PrivateRoute>} />

        {/* ── Standalone pages ── */}
        <Route path="/products"      element={<PrivateRoute><ProductList /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/supplier"      element={<PrivateRoute><Supplier /></PrivateRoute>} />
        <Route path="/categories"    element={<PrivateRoute><Categories /></PrivateRoute>} />
        <Route path="/profit-loss"   element={<PrivateRoute><ProfitLoss /></PrivateRoute>} />
        <Route path="/my-plan"       element={<PrivateRoute><MyPlan /></PrivateRoute>} />
        <Route path="/about"         element={<PrivateRoute><AboutApp /></PrivateRoute>} />
        <Route path="/terms"         element={<PrivateRoute><TermsConditions /></PrivateRoute>} />
        <Route path="/stock-in"      element={<PrivateRoute><StockIn /></PrivateRoute>} />
        <Route path="/stock-out"     element={<PrivateRoute><StockOut /></PrivateRoute>} />
        <Route path="/credit"        element={<PrivateRoute><Credit /></PrivateRoute>} />
        <Route path="/edit-profile"  element={<PrivateRoute><EditProfile /></PrivateRoute>} />
      </Routes>
    </>
  );
}

/**
 * Returns a stable key for the 4 main-app tabs so they don't remount
 * when navigating between /dashboard, /inventory, /reports, /more.
 * All other routes get their own path as key so they do remount.
 */
function getRouteKey(pathname) {
  const MAIN_TABS = ["/dashboard", "/inventory", "/reports", "/more"];
  return MAIN_TABS.includes(pathname) ? "__main__" : pathname;
}

export default App;
