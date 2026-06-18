import { useRef, useState, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa";

import MainLayout, { Section } from "../components/MainLayout";

/* ── page content components (stripped of their own Navbar) ── */
import DashboardContent  from "./DashboardContent";
import InventoryContent  from "./InventoryContent";
import ReportsContent    from "./ReportsContent";
import MoreContent       from "./MoreContent";

import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/MainLayout.css";

/* Map route paths → section ids */
const PATH_TO_SECTION = {
  "/dashboard": "dashboard",
  "/inventory": "inventory",
  "/reports":   "reports",
  "/more":      "more",
};

function MainApp() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const scrollRef = useRef(null);

  /* Active section tracked by IntersectionObserver */
  const [active, setActive] = useState(
    PATH_TO_SECTION[location.pathname] ?? "dashboard"
  );

  /* FAB spin state */
  const [fabSpinning, setFabSpinning] = useState(false);

  const handleFab = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  /* When the section snaps into view, update active + URL */
  const handleSnap = useCallback((sectionId) => {
    setActive(sectionId);
    const paths = {
      dashboard: "/dashboard",
      inventory: "/inventory",
      reports:   "/reports",
      more:      "/more",
    };
    navigate(paths[sectionId], { replace: true });
  }, [navigate]);

  /* On first mount, scroll to the section matching the URL */
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const targetId = PATH_TO_SECTION[location.pathname] ?? "dashboard";
    const target   = container.querySelector(`[data-section="${targetId}"]`);
    if (target) {
      /* use instant scroll on mount so there's no visible pan */
      target.scrollIntoView({ behavior: "instant", inline: "start", block: "nearest" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <MainLayout active={active} onSnap={handleSnap} scrollRef={scrollRef}>
        <Section id="dashboard">
          <DashboardContent />
        </Section>

        <Section id="inventory">
          <InventoryContent />
        </Section>

        <Section id="reports">
          <ReportsContent />
        </Section>

        <Section id="more">
          <MoreContent />
        </Section>
      </MainLayout>

      {/* Shared FAB — floats above the nav bar */}
      <button
        className={`snap-fab${fabSpinning ? " spinning" : ""}`}
        onClick={handleFab}
        title="Add new item"
      >
        <FaPlus />
      </button>
    </>
  );
}

export default MainApp;
