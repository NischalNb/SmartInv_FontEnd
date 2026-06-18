import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaStore, FaExclamationTriangle, FaCheckCircle,
  FaBox, FaExchangeAlt, FaChartBar, FaTruck,
  FaUndo, FaCreditCard, FaBarcode, FaBell,
  FaTags, FaFileInvoice, FaUsers, FaPlus
} from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/MyPlan.css";
import Navbar from "../components/Navbar";
import TopBar from "../components/TopBar";

/* Trial config — swap these when integrating real auth */
const TRIAL_DAYS_TOTAL  = 7;
const TRIAL_DAYS_USED   = 7;   // 0 = first day, 7 = expired
const TRIAL_ACTIVE      = TRIAL_DAYS_USED < TRIAL_DAYS_TOTAL;
const DAYS_LEFT         = Math.max(0, TRIAL_DAYS_TOTAL - TRIAL_DAYS_USED);
const PROGRESS_PCT      = Math.min(100, (TRIAL_DAYS_USED / TRIAL_DAYS_TOTAL) * 100);

const FEATURES = [
  { icon: <FaBox />,         label: "Inventory Management"          },
  { icon: <FaExchangeAlt />, label: "Stock In & Stock Out"          },
  { icon: <FaChartBar />,    label: "Sales Reports"                 },
  { icon: <FaUsers />,       label: "Supplier Management"           },
  { icon: <FaUndo />,        label: "Customer & Supplier Returns"   },
  { icon: <FaCreditCard />,  label: "Credit Management"             },
  { icon: <FaBarcode />,     label: "Barcode Scanner"               },
  { icon: <FaBell />,        label: "Low Stock Alerts"              },
  { icon: <FaTags />,        label: "Product Categories"            },
  { icon: <FaFileInvoice />, label: "Invoice Generation"            },
];

const PLANS = [
  { id: "monthly", emoji: "📅", name: "Monthly",  price: "Rs. 299",  desc: "Full access · 1 month"  },
  { id: "yearly",  emoji: "🏅", name: "Yearly",   price: "Rs. 1999", desc: "Full access · 1 year"   },
];

function MyPlan() {
  const navigate = useNavigate();
  const [showUpgrade,  setShowUpgrade]  = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [fabSpinning,  setFabSpinning]  = useState(false);

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  const handleConfirmUpgrade = () => {
    setShowUpgrade(false);
    alert(`Upgrade to ${PLANS.find(p => p.id === selectedPlan).name} plan requested!\nOur team will contact you shortly.`);
  };

  return (
    <div className="myplan-page">
      <TopBar userName="Nischal Baral" />

      {/* ── HEADER ── */}
      <div className="myplan-header">
        <button className="myplan-back-btn" onClick={() => navigate("/more")}>
          <FaArrowLeft />
        </button>
        <h1 className="myplan-title">My Plan</h1>
      </div>

      {/* ── STORE BANNER ── */}
      <div className="myplan-banner">
        <div className="myplan-banner-top">
          <div className="myplan-banner-left">
            <div className="myplan-store-icon"><FaStore /></div>
            <p className="myplan-store-name">Store</p>
          </div>
          <span className={`myplan-trial-badge${TRIAL_ACTIVE ? " active" : ""}`}>
            {TRIAL_ACTIVE ? "Trial Active" : "Trial Expired"}
          </span>
        </div>

        <div className="myplan-progress-label">
          <span>Trial Period</span>
          <span>{DAYS_LEFT} days left</span>
        </div>
        <div className="myplan-progress-track">
          <div
            className="myplan-progress-fill"
            style={{ width: `${PROGRESS_PCT}%` }}
          />
        </div>
        <div className="myplan-progress-ends">
          <span>Day 1</span>
          <span>Day {TRIAL_DAYS_TOTAL}</span>
        </div>
      </div>

      {/* ── ALERT / STATUS ── */}
      <div className={`myplan-alert${TRIAL_ACTIVE ? " active-alert" : ""}`}>
        <div className="myplan-alert-top">
          {TRIAL_ACTIVE
            ? <FaCheckCircle />
            : <FaExclamationTriangle />
          }
          <span>{TRIAL_ACTIVE ? "Trial Active" : "Trial Expired"}</span>
        </div>
        <p>
          {TRIAL_ACTIVE
            ? `You have ${DAYS_LEFT} day${DAYS_LEFT !== 1 ? "s" : ""} left in your free trial. Upgrade anytime to keep full access.`
            : "Your free trial has ended. Upgrade to continue using all features."
          }
        </p>
        <button
          className="myplan-upgrade-btn"
          onClick={() => setShowUpgrade(true)}
        >
          Upgrade Plan
        </button>
      </div>

      {/* ── WHAT'S INCLUDED ── */}
      <div className="myplan-included-card">
        <p className="myplan-included-title">What's included</p>
        {FEATURES.map(({ icon, label }) => (
          <div className="myplan-feature-row" key={label}>
            <div className="myplan-feature-icon">{icon}</div>
            <p className="myplan-feature-name">{label}</p>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        className={`fab${fabSpinning ? " spinning" : ""}`}
        onClick={handleFabClick}
        title="Add new item"
      >
        <FaPlus />
      </button>

      <Navbar />

      {/* ── UPGRADE SHEET ── */}
      {showUpgrade && (
        <div className="myplan-overlay" onClick={() => setShowUpgrade(false)}>
          <div className="myplan-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="myplan-sheet-handle" />
            <h3>Choose Your Plan</h3>
            <p className="myplan-sheet-sub">Unlock full access to all features</p>

            <div className="myplan-plan-options">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`myplan-plan-card${selectedPlan === plan.id ? " selected" : ""}`}
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  <span className="myplan-plan-emoji">{plan.emoji}</span>
                  <p className="myplan-plan-name">{plan.name}</p>
                  <p className="myplan-plan-price">{plan.price}</p>
                  <p className="myplan-plan-desc">{plan.desc}</p>
                </div>
              ))}
            </div>

            <button className="myplan-confirm-btn" onClick={handleConfirmUpgrade}>
              Confirm Upgrade
            </button>
            <button
              className="myplan-cancel-sheet-btn"
              onClick={() => setShowUpgrade(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyPlan;
