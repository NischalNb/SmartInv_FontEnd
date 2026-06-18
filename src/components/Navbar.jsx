import { useNavigate, useLocation } from "react-router-dom";
import { FaHome, FaBox, FaChartBar, FaThLarge } from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const NAV_PATHS = ["/dashboard", "/inventory", "/reports", "/more"];
  const matched   = NAV_PATHS.includes(location.pathname);

  /* If we're on a sub-page (e.g. /supplier, /categories),
     highlight Home as the active parent tab */
  const isActive = (path) =>
    location.pathname === path ||
    (!matched && path === "/dashboard");

  return (
    <div className="bottom-nav-wrap">

      {/* curved notch above FAB */}
      <div className="bottom-nav-notch" />

      <div className="bottom-nav">

        <div
          className={`nav-item${isActive("/dashboard") ? " active" : ""}`}
          onClick={() => navigate("/dashboard")}
        >
          <FaHome />
          <span>Home</span>
        </div>

        <div
          className={`nav-item${isActive("/inventory") ? " active" : ""}`}
          onClick={() => navigate("/inventory")}
        >
          <FaBox />
          <span>Inventory</span>
        </div>

        {/* empty space for FAB */}
        <div style={{ width: "62px" }} />

        <div
          className={`nav-item${isActive("/reports") ? " active" : ""}`}
          onClick={() => navigate("/reports")}
        >
          <FaChartBar />
          <span>Report</span>
        </div>

        <div
          className={`nav-item${isActive("/more") ? " active" : ""}`}
          onClick={() => navigate("/more")}
        >
          <FaThLarge />
          <span>More</span>
        </div>

      </div>
    </div>
  );
}

export default Navbar;
