import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaFileContract, FaPlus } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/TermsConditions.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";

const TERMS = [
  {
    title: "Acceptance of Terms",
    body: "By registering and using SmartInven, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use the application.",
  },
  {
    title: "Use of the Application",
    body: "SmartInven is an inventory management tool designed for business use. You agree to use it only for lawful purposes and in accordance with these terms.",
  },
  {
    title: "Account Registration",
    body: "You must provide accurate and complete information when creating an account. You are responsible for all activities that occur under your account.",
  },
  {
    title: "Subscription & Payment",
    body: "SmartInven offers a 7-day free trial. After the trial period, a subscription is required. Payments are processed manually via QR code. Subscriptions are non-refundable once activated.",
  },
  {
    title: "Data & Privacy",
    body: "We collect and store data necessary to provide the service. We do not sell your personal data to third parties.",
  },
  {
    title: "Data Security",
    body: "We implement industry-standard security measures. However, no method of transmission over the internet is 100% secure.",
  },
  {
    title: "Intellectual Property",
    body: "All content and functionality of SmartInven are owned by Elevate Tech and protected by intellectual property laws.",
  },
  {
    title: "Termination",
    body: "We reserve the right to suspend or terminate your account at any time if you violate these terms.",
  },
  {
    title: "Changes to Terms",
    body: "We may update these Terms from time to time. Continued use of the app constitutes acceptance of the revised terms.",
  },
  {
    title: "Contact",
    body: null, // rendered separately for the mailto link
  },
];

function TermsConditions() {
  const navigate = useNavigate();
  const [fabSpinning, setFabSpinning] = useState(false);

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  return (
    <div className="terms-page">
      <TopBar userName="Nischal Baral" />

      {/* ── HEADER ── */}
      <div className="terms-page-header">
        <button className="terms-page-back-btn" onClick={() => navigate("/more")}>
          <FaArrowLeft />
        </button>
        <h1 className="terms-page-title">Terms &amp; Conditions</h1>
      </div>

      {/* ── HERO ── */}
      <div className="terms-hero">
        <div className="terms-hero-icon"><FaFileContract /></div>
        <div className="terms-hero-text">
          <h3>Terms &amp; Privacy Policy</h3>
          <p>Please read these terms carefully before using Smart Inven.</p>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="terms-content-card">
        {TERMS.map(({ title, body }, i) => (
          <div className="terms-item" key={title}>
            <div className="terms-item-header">
              <span className="terms-item-num">{i + 1}</span>
              <p className="terms-item-title">{title}</p>
            </div>
            <p className="terms-item-body">
              {body ?? (
                <>
                  For questions or concerns, contact us at{" "}
                  <a href="mailto:elevatetch@gmail.com">elevatetch@gmail.com</a>.
                </>
              )}
            </p>
          </div>
        ))}
      </div>

      <p className="terms-updated">Last updated: June 2025</p>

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

export default TermsConditions;
