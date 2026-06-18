import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBell, FaMoon, FaExclamationTriangle,
  FaStar, FaCashRegister, FaCalendarAlt,
  FaTruck, FaInfoCircle, FaFileContract,
  FaHeadset, FaSignOutAlt, FaUserEdit
} from "react-icons/fa";
import TopBar from "../components/TopBar";
import { MoreMenuSection, MoreMenuRow } from "../components/MoreMenuSection";
import { useTheme } from "../context/ThemeContext";
import "../css/More.css";

const USER = { name: "Nischal Baral", email: "nischalbaral40@gmail.com" };
const getInitials = (name) => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

function MoreContent() {
  const navigate = useNavigate();
  const { darkMode, toggleDark } = useTheme();

  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [supportOpen,    setSupportOpen]    = useState(false);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      navigate("/login");
    }
  };

  return (
    <div className="more-page">
      <TopBar userName={USER.name} />

      <div className="more-profile-card">
        <div className="more-avatar">{getInitials(USER.name)}</div>
        <div className="more-profile-info">
          <p className="more-profile-name">{USER.name}</p>
          <p className="more-profile-email">{USER.email}</p>
          <button className="more-edit-btn" onClick={() => alert("Edit Profile coming soon")}>
            <FaUserEdit /> Edit Profile
          </button>
        </div>
      </div>

      <p className="more-section-label">Settings</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaBell />} iconClass="more-icon-blue" title="Notifications" sub="Manage notification preferences" onClick={() => navigate("/notifications")} />
        <MoreMenuRow icon={<FaMoon />} iconClass="more-icon-purple" title="Dark Mode" sub="Reduce eye strain in low light" toggle={{ checked: darkMode, onChange: toggleDark }} />
        <MoreMenuRow icon={<FaExclamationTriangle />} iconClass="more-icon-orange" title="Low Stock Alerts" sub="Get notified when stock is low" toggle={{ checked: lowStockAlerts, onChange: () => setLowStockAlerts(v => !v) }} />
      </MoreMenuSection>

      <p className="more-section-label">Account</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaStar />} iconClass="more-icon-teal" title="My Plan" sub="View your plan & trial status" onClick={() => navigate("/my-plan")} />
      </MoreMenuSection>

      <p className="more-section-label">Reports &amp; Analytics</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaCashRegister />} iconClass="more-icon-green" title="Sales" sub="View sales history" onClick={() => navigate("/reports")} />
        <MoreMenuRow icon={<FaCalendarAlt />} iconClass="more-icon-blue" title="View Reports" sub="Sales, profit & stock analytics" onClick={() => navigate("/reports")} />
      </MoreMenuSection>

      <p className="more-section-label">Suppliers</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaTruck />} iconClass="more-icon-slate" title="Suppliers" sub="Manage suppliers" onClick={() => navigate("/supplier")} />
      </MoreMenuSection>

      <p className="more-section-label">About</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaInfoCircle />} iconClass="more-icon-blue" title="About" sub="Learn more about Smart Inven" onClick={() => navigate("/about")} />
      </MoreMenuSection>

      <p className="more-section-label">Terms &amp; Condition</p>
      <MoreMenuSection>
        <MoreMenuRow icon={<FaFileContract />} iconClass="more-icon-slate" title="Terms &amp; Conditions" sub="Read our policies and guidelines" onClick={() => navigate("/terms")} />
        <MoreMenuRow icon={<FaHeadset />} iconClass="more-icon-teal" title="Support" sub="Get help and contact support" onClick={() => setSupportOpen(v => !v)} expanded={supportOpen} />
        {supportOpen && (
          <div className="more-support-expand">
            <p>Need help? Reach out to our support team.</p>
            <button className="more-support-link" onClick={() => alert("support@smartinven.com")}>
              <FaHeadset /> Contact Support
            </button>
          </div>
        )}
      </MoreMenuSection>

      <div className="more-logout-row" onClick={handleLogout}>
        <div className="more-logout-icon"><FaSignOutAlt /></div>
        <p className="more-logout-text">Log Out</p>
      </div>

      <p className="more-version">Smart Inven v1.0.0</p>
    </div>
  );
}

export default MoreContent;
