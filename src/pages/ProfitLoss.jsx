import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaCalendarAlt, FaChartBar,
  FaMoneyBill, FaExchangeAlt, FaChartLine,
  FaChartPie, FaPlus, FaFilePdf, FaSpinner
} from "react-icons/fa";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/ProfitLoss.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getProfitLoss } from "../services/hardwareService";
import { exportElementAsPdf } from "../services/exportPdf";

const today     = new Date();
const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

const fmt = (d) => d.toISOString().split("T")[0];
const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;

const BAR_COLORS = { sales: "#16a34a", cost: "#ef4444", paid: "#2563eb" };
const PIE_COLORS_PROFIT = ["#ef4444", "#16a34a"]; // Cost, Profit
const PIE_COLORS_LOSS   = ["#ef4444", "#f97316"]; // Cost, Loss

function ProfitLoss() {
  const navigate = useNavigate();
  const contentRef = useRef(null);
  const [dateFrom,     setDateFrom]     = useState(fmt(firstOfMonth));
  const [dateTo,       setDateTo]       = useState(fmt(today));
  const [showChange,   setShowChange]   = useState(false);
  const [tempFrom,     setTempFrom]     = useState(fmt(firstOfMonth));
  const [tempTo,       setTempTo]       = useState(fmt(today));
  const [fabSpinning,  setFabSpinning]  = useState(false);

  const [pl, setPl]           = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [exporting, setExporting] = useState(false);

  const handleExportPdf = () => {
    exportElementAsPdf(contentRef.current, `profit-loss-${dateFrom}-to-${dateTo}`, {
      onStart: () => setExporting(true),
      onDone:  () => setExporting(false),
    });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    getProfitLoss(dateFrom, dateTo)
      .then((res) => { if (!cancelled) setPl(res?.data || null); })
      .catch((err) => { if (!cancelled) setError(err.message || "Failed to load profit & loss data"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [dateFrom, dateTo]);

  const applyDateChange = () => {
    setDateFrom(tempFrom);
    setDateTo(tempTo);
    setShowChange(false);
  };

  const handleFabClick = () => {
    setFabSpinning(true);
    setTimeout(() => { setFabSpinning(false); navigate("/products"); }, 500);
  };

  const sales     = Number(pl?.effective_sales_amount || 0);
  const cost      = Number(pl?.total_cost_amount || 0);
  const paid      = Number(pl?.total_paid_amount || 0);
  const profit    = Number(pl?.profit_or_loss_amount || 0);
  const remaining = Math.max(sales - paid, 0);
  const isLoss    = profit < 0;
  const hasActivity = Number(pl?.total_sales_amount || 0) > 0 || cost > 0 || paid > 0;

  const barData = [
    { name: "Sales", value: sales, fill: BAR_COLORS.sales },
    { name: "Cost",  value: cost,  fill: BAR_COLORS.cost  },
    { name: "Paid",  value: paid,  fill: BAR_COLORS.paid  },
  ];

  const pieData = isLoss
    ? [{ name: "Cost", value: cost }, { name: "Loss", value: Math.abs(profit) }]
    : [{ name: "Cost", value: cost }, { name: "Profit", value: profit }];
  const pieColors = isLoss ? PIE_COLORS_LOSS : PIE_COLORS_PROFIT;

  return (
    <>
      <Sidebar />

      <div className="pl-page with-sidebar" ref={contentRef}>
        <TopBar userName="Nischal Baral" />

      {/* HEADER */}
      <div className="pl-header">
        <button className="pl-back-btn" onClick={() => navigate("/reports")}>
          <FaArrowLeft />
        </button>
        <h1 className="pl-title">Profit &amp; Loss Report</h1>
        <button
          className={`pl-pdf-btn${exporting ? " pl-pdf-btn--loading" : ""}`}
          onClick={handleExportPdf}
          disabled={exporting || loading}
          title="Export as PDF"
        >
          {exporting ? <FaSpinner className="pdf-btn-spinner" /> : <FaFilePdf />}
        </button>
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

      {error && (
        <p style={{ color: "#ef4444", padding: "0 4px 12px", fontSize: 13 }}>{error}</p>
      )}

      <div className="pl-cards-grid">
        <div className="pl-card">
          <div className="pl-card-icon green"><FaChartBar /></div>
          <span className="pl-card-label">Sales</span>
          <span className="pl-card-val green">{loading ? "…" : money(sales)}</span>
          <p className="pl-card-desc">Total revenue</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon red"><FaMoneyBill /></div>
          <span className="pl-card-label">Cost</span>
          <span className="pl-card-val red">{loading ? "…" : money(cost)}</span>
          <p className="pl-card-desc">Total business cost</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon blue"><FaExchangeAlt /></div>
          <span className="pl-card-label">Paid</span>
          <span className="pl-card-val blue">{loading ? "…" : money(paid)}</span>
          <p className="pl-card-desc">Collected amount</p>
        </div>
        <div className="pl-card">
          <div className="pl-card-icon orange"><FaChartLine /></div>
          <span className="pl-card-label">Remaining</span>
          <span className="pl-card-val orange">{loading ? "…" : money(remaining)}</span>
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
          {loading ? (
            <p className="pl-chart-card-sub">Loading…</p>
          ) : !hasActivity ? (
            <>
              <p className="pl-chart-card-sub">No data available for selected date range</p>
              <div className="pl-empty-chart">
                <FaChartBar className="pl-empty-icon" />
                <p>No transactions found</p>
                <span className="pl-no-activity-badge">⊖ No Activity</span>
              </div>
            </>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => money(v)} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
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
          {loading ? (
            <p className="pl-chart-card-sub">Loading…</p>
          ) : !hasActivity ? (
            <>
              <p className="pl-chart-card-sub">No data available for selected date range</p>
              <div className="pl-empty-chart">
                <FaChartPie className="pl-empty-icon" />
                <p>No transactions found</p>
                <span className="pl-no-activity-badge">⊖ No Activity</span>
              </div>
            </>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {pieData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => money(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <p className={`pl-no-activity-badge`} style={{ background: isLoss ? "#fef2f2" : "#f0fdf4", color: isLoss ? "#b91c1c" : "#16a34a", display: "inline-block", marginTop: 4 }}>
                {isLoss ? `⊖ Loss of ${money(Math.abs(profit))}` : `⊕ Profit of ${money(profit)}`}
              </p>
            </>
          )}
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
