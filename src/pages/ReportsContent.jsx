import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCalendarAlt, FaChartBar, FaArrowDown, FaArrowUp,
  FaMoneyBill, FaChartLine, FaExchangeAlt, FaChevronRight,
  FaFilePdf, FaChevronLeft
} from "react-icons/fa";
import TopBar from "../components/TopBar";
import "../css/Reports.css";

const PERIODS     = ["Daily", "Weekly", "Monthly", "Yearly"];
const MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];
const DAY_NAMES   = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function Calendar({ selectedDate, onChange, onClose }) {
  const [viewYear,  setViewYear]  = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const firstDay    = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells       = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const isSelected = (d) => d && selectedDate.getFullYear() === viewYear &&
    selectedDate.getMonth() === viewMonth && selectedDate.getDate() === d;
  const isToday = (d) => {
    const t = new Date();
    return d && t.getDate() === d && t.getMonth() === viewMonth && t.getFullYear() === viewYear;
  };

  return (
    <div className="cal-overlay" onClick={onClose}>
      <div className="cal-box" onClick={(e) => e.stopPropagation()}>
        <div className="cal-header">
          <button className="cal-nav-btn" onClick={prevMonth}><FaChevronLeft /></button>
          <span className="cal-month-label">{MONTH_NAMES[viewMonth]} {viewYear}</span>
          <button className="cal-nav-btn" onClick={nextMonth}><FaChevronRight /></button>
        </div>
        <div className="cal-day-names">
          {DAY_NAMES.map(d => <span key={d} className="cal-day-name">{d}</span>)}
        </div>
        <div className="cal-grid">
          {cells.map((d, i) => (
            <button
              key={i}
              className={`cal-cell${!d ? " empty" : ""}${isSelected(d) ? " selected" : ""}${isToday(d) && !isSelected(d) ? " today" : ""}`}
              onClick={() => { if (d) { onChange(new Date(viewYear, viewMonth, d)); onClose(); } }}
              disabled={!d}
            >
              {d || ""}
            </button>
          ))}
        </div>
        <div className="cal-footer">
          <button className="cal-today-btn" onClick={() => { const t = new Date(); setViewYear(t.getFullYear()); setViewMonth(t.getMonth()); }}>Today</button>
          <button className="cal-close-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function ReportsContent() {
  const navigate = useNavigate();
  const [activeTab,    setActiveTab]    = useState("Overview");
  const [activePeriod, setActivePeriod] = useState("Monthly");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  const displayDate = selectedDate.toLocaleString("default", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="reports-page">
      <TopBar userName="Nischal Baral" />

      <div className="reports-header">
        <h1 className="reports-title">Reports</h1>
        <button className="pdf-btn" onClick={() => alert("PDF export coming soon")}>
          <FaFilePdf /> PDF
        </button>
      </div>

      <div className="reports-tabs">
        {["Overview", "Stock", "More"].map((tab) => (
          <div key={tab} className={`tab-item${activeTab === tab ? " active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </div>
        ))}
      </div>

      <div className="date-row" onClick={() => setShowCalendar(true)} style={{ cursor: "pointer" }}>
        <div className="date-row-left">
          <FaCalendarAlt />
          <span>{displayDate}</span>
        </div>
        <span className="date-row-right">{activePeriod.toUpperCase()}</span>
      </div>

      <div className="period-btns">
        {PERIODS.map((p) => (
          <button key={p} className={`period-btn${activePeriod === p ? " active" : ""}`} onClick={() => setActivePeriod(p)}>
            {activePeriod === p ? "✓ " : ""}{p}
          </button>
        ))}
      </div>

      {activeTab === "Overview" && (
        <>
          <div className="report-alert">
            <FaChartLine />
            <p>Profit and loss are balanced. Sales: Rs. 0 | Collected: Rs. 0.</p>
          </div>
          <div className="overview-section">
            <p className="overview-section-title">Hardware Business Overview</p>
            <p className="overview-section-sub">Stock movement, sales and profitability for the selected period.</p>
            <div className="overview-cards-grid">
              <div className="overview-card"><div className="overview-card-icon green"><FaChartBar /></div><span className="overview-card-label">Sales</span><span className="overview-card-val green">Rs. 0</span><p className="overview-card-desc">Total sales</p></div>
              <div className="overview-card"><div className="overview-card-icon blue"><FaMoneyBill /></div><span className="overview-card-label">Collected</span><span className="overview-card-val blue">Rs. 0</span><p className="overview-card-desc">Received</p></div>
              <div className="overview-card"><div className="overview-card-icon orange"><FaExchangeAlt /></div><span className="overview-card-label">Due</span><span className="overview-card-val orange">Rs. 0</span><p className="overview-card-desc">Collectible</p></div>
              <div className="overview-card"><div className="overview-card-icon teal"><FaChartLine /></div><span className="overview-card-label">Profit</span><span className="overview-card-val teal">Rs. 0</span><p className="overview-card-desc">Net profit</p></div>
            </div>
          </div>
          <div className="trend-card">
            <div className="trend-icon"><FaChartLine /></div>
            <div className="trend-info"><h4>Sales Trend</h4><p>0.0% vs previous period.</p></div>
            <span className="trend-val">Rs. 0</span>
          </div>
          <div className="movement-card">
            <h3>Stock Movement</h3>
            <div className="movement-row"><span className="movement-label">In</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: "0%" }} /></div><span className="movement-val">0</span></div>
            <div className="movement-row"><span className="movement-label">Out</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: "0%" }} /></div><span className="movement-val">0</span></div>
          </div>
        </>
      )}

      {activeTab === "Stock" && (
        <>
          <div className="report-alert"><FaChartBar /><p>No stock activity for this period.</p></div>
          <div className="stock-status-card">
            <div className="stock-status-header"><h3>Current Stock Status</h3><div className="no-activity-badge"><span>⊖</span> No Activity</div></div>
            <div className="stock-grid">
              <div className="stock-grid-item green-bg"><div className="stock-icon-wrap green"><FaArrowDown /></div><span>Stock In</span><span className="stock-val green">0</span></div>
              <div className="stock-grid-item red-bg"><div className="stock-icon-wrap red"><FaArrowUp /></div><span>Stock Out</span><span className="stock-val red">0</span></div>
              <div className="stock-grid-item blue-bg"><div className="stock-icon-wrap blue"><FaMoneyBill /></div><span>Paid</span><span className="stock-val blue">Rs. 0</span></div>
              <div className="stock-grid-item teal-bg"><div className="stock-icon-wrap teal"><FaChartLine /></div><span>Profit</span><span className="stock-val teal">Rs. 0</span></div>
            </div>
          </div>
          <div className="movement-card">
            <h3>Movement</h3>
            <div className="movement-row"><span className="movement-label">In</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: "0%" }} /></div><span className="movement-val">0</span></div>
            <div className="movement-row"><span className="movement-label">Out</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: "0%" }} /></div><span className="movement-val">0</span></div>
          </div>
        </>
      )}

      {activeTab === "More" && (
        <div className="more-section">
          <p className="more-section-title">Other Reports</p>
          <p className="more-section-sub">Detailed report screens for product performance and profit.</p>
          <div className="more-report-card" onClick={() => alert("Top Selling Products coming soon")}>
            <div className="more-report-icon orange"><FaChartBar /></div>
            <div className="more-report-info"><h4>Top Selling Products</h4><p>See which items sold the most.</p></div>
            <FaChevronRight className="more-report-arrow" />
          </div>
          <div className="more-report-card" onClick={() => navigate("/profit-loss")}>
            <div className="more-report-icon green"><FaChartLine /></div>
            <div className="more-report-info"><h4>Profit &amp; Loss Report</h4><p>Analyze business income and margin.</p></div>
            <FaChevronRight className="more-report-arrow" />
          </div>
        </div>
      )}

      {showCalendar && (
        <Calendar selectedDate={selectedDate} onChange={setSelectedDate} onClose={() => setShowCalendar(false)} />
      )}
    </div>
  );
}

export default ReportsContent;
