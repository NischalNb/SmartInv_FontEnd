import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaCalendarAlt, FaChartBar,
  FaMoneyBill, FaExchangeAlt, FaChartLine,
  FaChartPie, FaPlus
} from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/ProfitLoss.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

const today     = new Date();
const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

const fmt = (d) => d.toISOString().split("T")[0];

function ProfitLoss() {
  const navigate = useNavigate();
  const [dateFrom,     setDateFrom]     = useState(fmt(firstOfMonth));
  const [dateTo,       setDateTo]       = useState(fmt(today));
  const [showChange,   setShowChange]   = useState(false);
  const [tempFrom,     setTempFrom]     = useState(fmt(firstOfMonth));
  const [tempTo,       setTempTo]       = useState(fmt(today));
  const [fabSpinning,  setFabSpinning]  = useState(false);

  const applyDateChange = () => {
    setDateFrom(tempFrom);
    setDateTo(tempTo);
    setShowChange(false);
  };

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  /* In a real app these come from API — zero for now */
  const data = { sales: 0, cost: 0, paid: 0, remaining: 0 };

  return (
    <>
      <Sidebar />

      <div className="pl-page with-sidebar">
        <TopBar userName="Nischal Baral" />

      {/* HEADER */}
      <div className="pl-header">
        <button className="pl-back-btn" onClick={() => navigate("/reports")}>
          <FaArrowLeft />
        </button>
        <h1 className="pl-title">Profit &amp; Loss Report</h1>
      </div>

      {/* DATE RANGE ROW */}
      <div className="pl-date-card" onClick={() => setShowChange(!showChange)}>
        <div className="pl-date-icon">
          <FaCalendarAlt />
        </div>
        <div className="pl-date-range">
          <span>{dateFrom}</span>
          <span className="pl-arrow">→</span>
          <span>{dateTo}</span>
        </div>
        <button
          className="pl-change-btn"
          type="button"
          onClick={(e) => { e.stopPropagation(); setShowChange(!showChange); }}
        >
          Change
        </button>
      </div>

      {/* DATE CHANGE PICKER */}
      {showChange && (
        <div className="pl-date-picker-card">
          <div className="pl-date-picker-row">
            <label>From</label>
            <input
              type="date"
              value={tempFrom}
              onChange={(e) => setTempFrom(e.target.value)}
              className="pl-date-input"
            />
          </div>
          <div className="pl-date-picker-row">
            <label>To</label>
            <input
              type="date"
              value={tempTo}
              onChange={(e) => setTempTo(e.target.value)}
              className="pl-date-input"
            />
          </div>
          <button className="pl-apply-btn" onClick={applyDateChange}>
            Apply
          </button>
        </div>
      )}

      {/* PROFIT OVERVIEW */}
      <div className="pl-section-title">Profit Overview</div>
      <p className="pl-section-sub">
        Track sales, cost, collections and profit performance for the selected date range.
      </p>

      <div className="pl-cards-grid">
        <div className="pl-card">
          <div className="pl-card-icon green"><FaChartBar /></div>
          <span className="pl-card-label">Sales</span>
          <span className="pl-card-val green">Rs. {data.sales}</span>
          <p className="pl-card-desc">Total revenue</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon red"><FaMoneyBill /></div>
          <span className="pl-card-label">Cost</span>
          <span className="pl-card-val red">Rs. {data.cost}</span>
          <p className="pl-card-desc">Total business cost</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon blue"><FaExchangeAlt /></div>
          <span className="pl-card-label">Paid</span>
          <span className="pl-card-val blue">Rs. {data.paid}</span>
          <p className="pl-card-desc">Collected amount</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon orange"><FaChartLine /></div>
          <span className="pl-card-label">Remaining</span>
          <span className="pl-card-val orange">Rs. {data.remaining}</span>
          <p className="pl-card-desc">Amount not yet received</p>
        </div>
      </div>

      {/* SALES COST PAID COMPARISON */}
      <div className="pl-chart-section">
        <div className="pl-chart-section-header">
          <div className="pl-chart-icon orange"><FaChartBar /></div>
          <div>
            <p className="pl-chart-section-title">Sales, Cost &amp; Paid Comparison</p>
            <p className="pl-chart-section-sub">
              Compare total sales, total cost and collected amount in one view.
            </p>
          </div>
        </div>

        <div className="pl-chart-card">
          <p className="pl-chart-card-title">Sales vs Cost vs Paid</p>
          <p className="pl-chart-card-sub">No data available for selected date range</p>
          <div className="pl-empty-chart">
            <FaChartBar className="pl-empty-icon" />
            <p>No transactions found</p>
            <span className="pl-no-activity-badge">⊖ No Activity</span>
          </div>
        </div>
      </div>

      {/* COST VS PROFIT SPLIT */}
      <div className="pl-chart-section">
        <div className="pl-chart-section-header">
          <div className="pl-chart-icon teal"><FaChartPie /></div>
          <div>
            <p className="pl-chart-section-title">Cost vs Profit Split</p>
            <p className="pl-chart-section-sub">
              Understand how much of the business amount is consumed by cost and how much remains as profit.
            </p>
          </div>
        </div>

        <div className="pl-chart-card">
          <p className="pl-chart-card-title">Cost vs Profit / Loss</p>
          <p className="pl-chart-card-sub">No data available for selected date range</p>
          <div className="pl-empty-chart">
            <FaChartPie className="pl-empty-icon" />
            <p>No transactions found</p>
            <span className="pl-no-activity-badge">⊖ No Activity</span>
          </div>
        </div>
      </div>

      <button
        className={`fab${fabSpinning ? " spinning" : ""}`}
        onClick={handleFabClick}
        title="Add new item"
      >
        <FaPlus />
      </button>

      </div>
    </>
  );
}

export default ProfitLoss;
