import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBox, FaArrowDown, FaArrowUp,
  FaMoneyBill, FaChartLine, FaTruck, FaThLarge,
  FaWallet, FaTrash,
} from "react-icons/fa";
import TopBar from "../components/TopBar";
import { useActivity } from "../context/ActivityContext";

/* ── relative time helper ─────────────────────────── */
function timeAgo(isoString) {
  const diff = Math.floor((Date.now() - new Date(isoString)) / 1000);
  if (diff < 60)                    return "just now";
  if (diff < 3600)                  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)                 return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7)             return `${Math.floor(diff / 86400)}d ago`;
  return new Date(isoString).toLocaleDateString();
}

/* ── type → accent colour ─────────────────────────── */
const TYPE_COLOR = {
  product:   { bg: "#eff6ff", color: "#2563eb" },
  supplier:  { bg: "#f0fdf4", color: "#16a34a" },
  category:  { bg: "#fff7ed", color: "#ea580c" },
  stock_in:  { bg: "#f0fdf4", color: "#16a34a" },
  stock_out: { bg: "#fff1f2", color: "#e11d48" },
};
const DEFAULT_COLOR = { bg: "#f1f5f9", color: "#64748b" };

/* ── ActivityFeed ─────────────────────────────────── */
function ActivityFeed() {
  const { activities, clearActivities, deleteActivity } = useActivity();

  if (activities.length === 0) {
    return <p className="activity">No recent activity</p>;
  }

  return (
    <div className="activity-feed">
      {/* header row with count + clear-all */}
      <div className="activity-feed-header">
        <span className="activity-feed-count">{activities.length} {activities.length === 1 ? "entry" : "entries"}</span>
        <button className="activity-clear-btn" onClick={clearActivities}>
          <FaTrash style={{ fontSize: "11px" }} /> Clear all
        </button>
      </div>

      {activities.map((a) => {
        const { bg, color } = TYPE_COLOR[a.type] || DEFAULT_COLOR;
        return (
          <div className="activity-row" key={a.id}>
            <div className="activity-icon" style={{ background: bg, color }}>
              {a.icon}
            </div>
            <div className="activity-info">
              <span className="activity-label">{a.label}</span>
              <span className="activity-detail">{a.detail}</span>
            </div>
            <span className="activity-time">{timeAgo(a.timestamp)}</span>
            <button
              className="activity-delete-btn"
              onClick={() => deleteActivity(a.id)}
              title="Remove this entry"
              aria-label="Delete activity"
            >
              <FaTrash />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ── tiny SVG sparkline ─────────────────────────────── */
function Sparkline({ color = "#2563eb", fill = "rgba(37,99,235,.12)", points }) {
  const w = 80, h = 32;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const xs = points.map((_, i) => (i / (points.length - 1)) * w);
  const ys = points.map((v) => h - ((v - min) / range) * (h - 4) - 2);
  const path = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x},${ys[i]}`).join(" ");
  const area = `${path} L${w},${h} L0,${h} Z`;
  const dot  = { cx: xs[xs.length - 1], cy: ys[ys.length - 1] };
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${color.replace("#","")})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={dot.cx} cy={dot.cy} r="3.5" fill={color} />
    </svg>
  );
}

/* ── stat data ──────────────────────────────────────── */
const STATS = [
  {
    id: "sales",
    label: "SALES",
    value: "Rs. 20,500",
    pct: "+12.4%",
    up: true,
    color: "#2563eb",
    icon: <FaBox />,
    iconBg: "#eff6ff",
    iconColor: "#2563eb",
    points: [4, 6, 5, 8, 7, 10, 9, 13, 12, 15],
  },
  {
    id: "cost",
    label: "COST",
    value: "Rs. 11,300",
    pct: "+4.2%",
    up: false,
    color: "#9333ea",
    icon: <FaMoneyBill />,
    iconBg: "#faf5ff",
    iconColor: "#9333ea",
    points: [3, 5, 4, 6, 5, 7, 6, 8, 9, 11],
  },
  {
    id: "paid",
    label: "PAID",
    value: "Rs. 8,400",
    pct: "+9.8%",
    up: true,
    color: "#16a34a",
    icon: <FaWallet />,
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
    points: [2, 4, 3, 5, 6, 5, 7, 8, 9, 10],
  },
  {
    id: "profit",
    label: "PROFIT",
    value: "Rs. 9,200",
    pct: "+16.7%",
    up: true,
    color: "#ea580c",
    icon: <FaChartLine />,
    iconBg: "#fff7ed",
    iconColor: "#ea580c",
    points: [3, 5, 7, 6, 8, 9, 11, 10, 13, 15],
  },
];

const SUMMARY = [
  { label: "Total Items", value: "1,240", pct: "+8.5%",  up: true,  icon: <FaBox />,      bg: "rgba(255,255,255,.18)" },
  { label: "Stock In",    value: "320",   pct: "+12.6%", up: true,  icon: <FaArrowDown />, bg: "rgba(255,255,255,.18)" },
  { label: "Stock Out",   value: "280",   pct: "-5.3%",  up: false, icon: <FaArrowUp />,   bg: "rgba(255,255,255,.18)" },
];

function DashboardContent() {
  const navigate = useNavigate();

  const [truckActive,  setTruckActive]  = useState(false);
  const [boxActive,    setBoxActive]    = useState(false);
  const [stockInAnim,  setStockInAnim]  = useState(false);
  const [stockOutAnim, setStockOutAnim] = useState(false);
  const [coinAnim,     setCoinAnim]     = useState(false);
  const [gridAnim,     setGridAnim]     = useState(false);

  const trigger = (setter, cb, ms = 1000) => {
    setter(true);
    setTimeout(() => { setter(false); cb(); }, ms);
  };

  return (
    <div className="dashboard">

      {/* ── TOP BAR ── */}
      <TopBar userName="Nischal Baral" />

      {/* ── SUMMARY CARD ── */}
      <div className="db-summary-card">
        {SUMMARY.map((s, i) => (
          <>
            {i > 0 && <div className="db-divider" key={`d${i}`} />}
            <div
              className="db-summary-item"
              key={s.label}
              onClick={() => navigate("/inventory")}
            >
              <div className="db-summary-icon" style={{ background: s.bg }}>
                {s.icon}
              </div>
              <div className="db-summary-text">
                <span className="db-summary-label">{s.label}</span>
                <span className="db-summary-value">{s.value}</span>
                <span className={`db-summary-pct ${s.up ? "up" : "down"}`}>
                  {s.up ? "↑" : "↓"} {s.pct} vs last month
                </span>
              </div>
            </div>
          </>
        ))}
      </div>

      {/* ── OVERVIEW CARD ── */}
      <div className="db-overview-card">
        <div className="db-overview-header">
          <div>
            <h2 className="db-overview-title">This Month Overview</h2>
            <span className="db-profit-badge">● Profit</span>
          </div>
          <button
            className="db-charts-btn"
            onClick={() => navigate("/profit-loss")}
          >
            <FaChartLine style={{ fontSize: 12 }} /> Charts ›
          </button>
        </div>

        <div className="db-overview-grid">
          {STATS.map((s) => (
            <div className="db-overview-item" key={s.id}>
              <div className="db-ov-top">
                <div className="db-ov-icon" style={{ background: s.iconBg, color: s.iconColor }}>
                  {s.icon}
                </div>
                <button className="db-ov-dots">⋮</button>
              </div>
              <p className="db-ov-label">{s.label}</p>
              <p className="db-ov-value">{s.value}</p>
              <div className="db-ov-bottom">
                <span className={`db-ov-pct ${s.up ? "up" : "down"}`}>
                  {s.up ? "↑" : "↓"} {s.pct}
                </span>
                <span className="db-ov-vs">vs last month</span>
                <div className="db-ov-spark">
                  <Sparkline color={s.color} points={s.points} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <h2 className="section-title">Quick Actions</h2>
      <div className="actions-grid">

        <div className="action" onClick={() => trigger(setBoxActive, () => navigate("/products"), 800)}>
          <div className="action-anim-wrap">
            <FaBox className={boxActive ? "anim-box-drop" : ""} />
          </div>
          <span>Add Items</span>
        </div>

        <div className="action" onClick={() => trigger(setStockInAnim, () => navigate("/inventory"), 700)}>
          <div className="action-anim-wrap">
            <FaArrowDown className={stockInAnim ? "anim-bounce-down" : ""} />
          </div>
          <span>Stock In</span>
        </div>

        <div className="action" onClick={() => trigger(setStockOutAnim, () => navigate("/inventory"), 700)}>
          <div className="action-anim-wrap">
            <FaArrowUp className={stockOutAnim ? "anim-shoot-up" : ""} />
          </div>
          <span>Stock Out</span>
        </div>

        <div className="action" onClick={() => trigger(setCoinAnim, () => alert("Credit coming soon"), 900)}>
          <div className="action-anim-wrap">
            <FaMoneyBill className={coinAnim ? "anim-coin-flip" : ""} />
          </div>
          <span>Credit</span>
        </div>

        <div className="action supplier-action" onClick={() => trigger(setTruckActive, () => navigate("/supplier"), 1400)}>
          {truckActive ? (
            <div className="truck-in-card"><FaTruck className="truck-moving" /></div>
          ) : (
            <div className="action-anim-wrap"><FaTruck /></div>
          )}
          <span>Supplier</span>
        </div>

        <div className="action" onClick={() => trigger(setGridAnim, () => navigate("/categories"), 800)}>
          <div className="action-anim-wrap">
            <FaThLarge className={gridAnim ? "anim-grid-shuffle" : ""} />
          </div>
          <span>Category</span>
        </div>

      </div>

      <h2 className="section-title">Recent Activity</h2>
      <ActivityFeed />
    </div>
  );
}

export default DashboardContent;
