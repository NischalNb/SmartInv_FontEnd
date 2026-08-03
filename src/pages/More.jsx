import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBell, FaMoon, FaExclamationTriangle,
  FaStar, FaCashRegister, FaCalendarAlt,
  FaTruck, FaInfoCircle, FaFileContract,
  FaHeadset, FaSignOutAlt, FaUserEdit, FaPlus
} from "react-icons/fa";
import LogoutConfirmModal from "../components/LogoutConfirmModal";

import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/More.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { MoreMenuSection, MoreMenuRow } from "../components/MoreMenuSection";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

function getInitials(name) {
  return (name || "U")
    .trim()
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function More() {
  const navigate = useNavigate();
  const { darkMode, toggleDark } = useTheme();
  const { user, logout } = useAuth();

  /* settings toggles */
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [supportOpen, setSupportOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    logout();
    navigate("/login");
  };

  return (
    <>
      <Sidebar />
      <div className="more-page with-sidebar">

        {/* page content — blurs when modal is open */}
        <div className="more-page-content">
          <TopBar />

      {/* ── PROFILE CARD ── */}
      <div className="more-profile-card">
        <div className="more-avatar">{getInitials(user?.full_name)}</div>
        <div className="more-profile-info">
          <p className="more-profile-name">{user?.full_name || "—"}</p>
          <p className="more-profile-email">{user?.email || "—"}</p>
          <button
            className="more-edit-btn"
            onClick={() => navigate("/edit-profile")}
          >
            <FaUserEdit /> Edit Profile
          </button>
        </div>
      </div>

      {/* ── SETTINGS ── */}
      <p className="more-section-label">Settings</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaBell />}
          iconClass="more-icon-blue"
          title="Notifications"
          sub="Manage notification preferences"
          onClick={() => navigate("/notifications")}
        />
        <MoreMenuRow
          icon={<FaMoon />}
          iconClass="more-icon-purple"
          title="Dark Mode"
          sub="Reduce eye strain in low light"
          toggle={{
            checked: darkMode,
            onChange: toggleDark,
          }}
        />
        <MoreMenuRow
          icon={<FaExclamationTriangle />}
          iconClass="more-icon-orange"
          title="Low Stock Alerts"
          sub="Get notified when stock is low"
          toggle={{
            checked: lowStockAlerts,
            onChange: () => setLowStockAlerts((v) => !v),
          }}
        />
      </MoreMenuSection>

      {/* ── ACCOUNT ── */}
      <p className="more-section-label">Account</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaStar />}
          iconClass="more-icon-teal"
          title="My Plan"
          sub="View your plan & trial status"
          onClick={() => navigate("/my-plan")}
        />
      </MoreMenuSection>

      {/* ── REPORTS & ANALYTICS ── */}
      <p className="more-section-label">Reports &amp; Analytics</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaCashRegister />}
          iconClass="more-icon-green"
          title="Sales"
          sub="View sales history"
          onClick={() => navigate("/reports")}
        />
        <MoreMenuRow
          icon={<FaCalendarAlt />}
          iconClass="more-icon-blue"
          title="View Reports"
          sub="Sales, profit &amp; stock analytics"
          onClick={() => navigate("/reports")}
        />
      </MoreMenuSection>

      {/* ── SUPPLIERS ── */}
      <p className="more-section-label">Suppliers</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaTruck />}
          iconClass="more-icon-slate"
          title="Suppliers"
          sub="Manage suppliers"
          onClick={() => navigate("/supplier")}
        />
      </MoreMenuSection>

      {/* ── ABOUT ── */}
      <p className="more-section-label">About</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaInfoCircle />}
          iconClass="more-icon-blue"
          title="About"
          sub="Learn more about Smart Inven"
          onClick={() => navigate("/about")}
        />
      </MoreMenuSection>

      {/* ── TERMS & CONDITIONS ── */}
      <p className="more-section-label">Terms &amp; Condition</p>
      <MoreMenuSection>
        <MoreMenuRow
          icon={<FaFileContract />}
          iconClass="more-icon-slate"
          title="Terms &amp; Conditions"
          sub="Read our policies and guidelines"
          onClick={() => navigate("/terms")}
        />

        {/* SUPPORT — expandable */}
        <MoreMenuRow
          icon={<FaHeadset />}
          iconClass="more-icon-teal"
          title="Support"
          sub="Get help and contact support"
          onClick={() => setSupportOpen((v) => !v)}
          expanded={supportOpen}
        />
        {supportOpen && (
          <div className="more-support-expand">
            <p>
              Need help? Reach out to our support team and we'll get back to
              you as soon as possible.
            </p>
            <button
              className="more-support-link"
              onClick={() => alert("Support email: support@smartinven.com")}
            >
              <FaHeadset /> Contact Support
            </button>
          </div>
        )}
      </MoreMenuSection>

      {/* ── LOGOUT ── */}
      <div className="more-logout-row" onClick={() => setShowLogoutModal(true)}>
        <div className="more-logout-icon"><FaSignOutAlt /></div>
        <p className="more-logout-text">Log Out</p>
      </div>

      <p className="more-version">Smart Inven v1.0.0</p>

      <button className="fab" onClick={() => navigate("/products")} title="Add new item">
        <FaPlus />
      </button>

        </div>{/* end more-page-content */}

        <LogoutConfirmModal
          open={showLogoutModal}
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={handleLogoutConfirm}
        />

    </div>
    </>
  );
}

export default More;
