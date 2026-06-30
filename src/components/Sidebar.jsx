import { useNavigate, useLocation } from "react-router-dom";
import { FaHome, FaBox, FaChartBar, FaThLarge } from "react-icons/fa";
import logo from "../assets/Login_assets/logo.png";
import "../css/Sidebar.css";

const NAV_ITEMS = [
  { id: "dashboard", icon: <FaHome />,     label: "Home",      path: "/dashboard" },
  { id: "inventory", icon: <FaBox />,      label: "Inventory", path: "/inventory" },
  { id: "reports",   icon: <FaChartBar />, label: "Report",    path: "/reports"   },
  { id: "more",      icon: <FaThLarge />,  label: "More",      path: "/more"      },
];

const MAIN_PATHS = ["/dashboard", "/inventory", "/reports", "/more"];

/**
 * Left sidebar navigation.
 *
 * Props (both optional):
 *   active   – string id of the currently active section (used by MainApp)
 *   onSelect – callback(item) when a nav item is clicked  (used by MainApp)
 *
 * When neither prop is provided (standalone pages) the component reads
 * the current URL via useLocation to decide the active item.
 */
function Sidebar({ active, onSelect }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (item) => {
    if (active) return active === item.id;
    const path = location.pathname;
    // exact match for main paths
    if (MAIN_PATHS.includes(path)) return path === item.path;
    // sub-pages under "more"
    const MORE_PATHS = ["/my-plan", "/about", "/terms", "/notifications"];
    if (MORE_PATHS.includes(path)) return item.path === "/more";
    // sub-pages under "reports"
    const REPORT_PATHS = ["/profit-loss"];
    if (REPORT_PATHS.includes(path)) return item.path === "/reports";
    // everything else (dashboard sub-pages) → highlight Home
    return item.path === "/dashboard";
  };

  const handleClick = (item) => {
    if (onSelect) {
      onSelect(item);
    } else {
      navigate(item.path);
    }
  };

  return (
    <aside className="sidebar">
      {/* Brand mark */}
      <div className="sidebar-brand">
        <img src={logo} alt="SmartInven" className="sidebar-brand-logo" />
        <span className="sidebar-brand-text">SmartInven</span>
      </div>

      {/* Nav items */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item${isActive(item) ? " active" : ""}`}
            onClick={() => handleClick(item)}
            aria-current={isActive(item) ? "page" : undefined}
          >
            <span className="sidebar-item-icon">{item.icon}</span>
            <span className="sidebar-item-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
