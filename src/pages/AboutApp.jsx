import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaBoxOpen, FaEnvelope,
  FaGlobe, FaPhone, FaChevronRight, FaPlus
} from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/AboutApp.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";

const CONTACT = [
  {
    icon: <FaEnvelope />,
    iconClass: "blue",
    label: "Email Us",
    value: "elevatetch@gmail.com",
    action: () => window.location.href = "mailto:elevatetch@gmail.com",
  },
  {
    icon: <FaPhone />,
    iconClass: "green",
    label: "Call Support",
    value: "+977 98XXXXXXXX",
    action: () => alert("Phone support coming soon"),
  },
  {
    icon: <FaGlobe />,
    iconClass: "orange",
    label: "Website",
    value: "www.smartinven.com",
    action: () => alert("Website coming soon"),
  },
];

function AboutApp() {
  const navigate = useNavigate();
  const [fabSpinning, setFabSpinning] = useState(false);

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  return (
    <div className="about-page">
      <TopBar userName="Nischal Baral" />

      {/* ── HEADER ── */}
      <div className="about-header">
        <button className="about-back-btn" onClick={() => navigate("/more")}>
          <FaArrowLeft />
        </button>
        <h1 className="about-header-title">About</h1>
      </div>

      {/* ── HERO ── */}
      <div className="about-hero">
        <div className="about-app-icon"><FaBoxOpen /></div>
        <h2 className="about-app-name">Smart Inven</h2>
        <p className="about-app-tagline">
          Inventory management built for hardware stores
        </p>
        <span className="about-version-badge">Version 1.0.0</span>
      </div>

      {/* ── ABOUT ── */}
      <p className="about-section-label">About the App</p>
      <div className="about-card">
        <p>
          Smart Inven is a mobile-first inventory management platform designed
          specifically for hardware stores. Easily track your stock, manage
          suppliers, record sales, and gain real-time insights into your
          business — all from one place.
        </p>
      </div>

      {/* ── STATS ── */}
      <p className="about-section-label">At a Glance</p>
      <div className="about-stats-row">
        <div className="about-stat-item">
          <p className="about-stat-val">1.0</p>
          <p className="about-stat-label">Version</p>
        </div>
        <div className="about-stat-item">
          <p className="about-stat-val">10+</p>
          <p className="about-stat-label">Features</p>
        </div>
        <div className="about-stat-item">
          <p className="about-stat-val">24/7</p>
          <p className="about-stat-label">Support</p>
        </div>
      </div>

      {/* ── DEVELOPER ── */}
      <p className="about-section-label">Developer</p>
      <div className="about-card">
        <p>
          Built by <strong style={{ color: "#2563eb" }}>Elevate Tech</strong> — a software
          company focused on building practical tools for small and
          medium-sized businesses across Nepal.
        </p>
      </div>

      {/* ── CONTACT ── */}
      <p className="about-section-label">Contact Us</p>
      {CONTACT.map(({ icon, iconClass, label, value, action }) => (
        <div className="about-contact-row" key={label} onClick={action}>
          <div className={`about-contact-icon ${iconClass}`}>{icon}</div>
          <div className="about-contact-text">
            <p>{label}</p>
            <span>{value}</span>
          </div>
          <FaChevronRight className="about-contact-arrow" />
        </div>
      ))}

      {/* FAB */}
      <button
        className={`fab${fabSpinning ? " spinning" : ""}`}
        onClick={handleFabClick}
        title="Add new item"
      >
        <FaPlus />
      </button>

      <Navbar />
    </div>
  );
}

export default AboutApp;
