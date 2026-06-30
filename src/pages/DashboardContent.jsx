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
/* replaced by Chart3D below — kept for reference */

/* ── 3D BAR CHART ────────────────────────────────────
   Renders an isometric-style bar chart with:
   - front face  (main colour, animated height)
   - top face    (lighter tint)
   - side face   (darker tint for depth)
   - animated grow-in on mount
   - glow pulse on the tallest bar
   ─────────────────────────────────────────────────── */
function Chart3D({ color = "#2563eb", points }) {
  const W = 130, H = 68;        /* total SVG canvas — wider and taller */
  const DEPTH_X = 6, DEPTH_Y = 4;   /* isometric offset for top/side */
  const BAR_W   = 9;
  const BOTTOM  = H - 2;        /* y baseline */
  const GAP     = (W - points.length * BAR_W) / (points.length + 1);

  const max   = Math.max(...points) || 1;
  const maxIdx = points.indexOf(Math.max(...points));

  /* lighten / darken the accent colour for faces */
  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return [r,g,b];
  };
  const [r,g,b] = hexToRgb(color);
  const front = color;
  const top   = `rgba(${Math.min(r+60,255)},${Math.min(g+60,255)},${Math.min(b+60,255)},0.95)`;
  const side  = `rgba(${Math.max(r-40,0)},${Math.max(g-40,0)},${Math.max(b-40,0)},0.85)`;

  /* unique id per chart for the clip/gradient */
  const uid = color.replace("#","");

  return (
    <svg
      width="100%" height={H}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ overflow: "visible", display: "block" }}
    >
      <defs>
        {/* shimmer gradient sweeping left→right */}
        <linearGradient id={`shimmer-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="white" stopOpacity="0" />
          <stop offset="50%"  stopColor="white" stopOpacity="0.25" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            from="-1 0" to="2 0"
            dur="2.4s"
            repeatCount="indefinite"
          />
        </linearGradient>

        {/* glow filter for tallest bar */}
        <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {points.map((v, i) => {
        const barH  = Math.max(2, (v / max) * (H - DEPTH_Y - 6));
        const x     = GAP + i * (BAR_W + GAP);
        const yTop  = BOTTOM - barH;
        const isMax = i === maxIdx;

        /* ── face coords ── */
        /* front face: rect from (x, yTop) → (x+BAR_W, BOTTOM) */
        /* top face:   parallelogram above the front */
        /* side face:  right side depth */

        const topFace = [
          `${x},${yTop}`,
          `${x + DEPTH_X},${yTop - DEPTH_Y}`,
          `${x + BAR_W + DEPTH_X},${yTop - DEPTH_Y}`,
          `${x + BAR_W},${yTop}`,
        ].join(" ");

        const sideFace = [
          `${x + BAR_W},${yTop}`,
          `${x + BAR_W + DEPTH_X},${yTop - DEPTH_Y}`,
          `${x + BAR_W + DEPTH_X},${BOTTOM - DEPTH_Y}`,
          `${x + BAR_W},${BOTTOM}`,
        ].join(" ");

        /* animate bar height growing from 0 → barH */
        const animId = `bar-${uid}-${i}`;

        return (
          <g key={i} filter={isMax ? `url(#glow-${uid})` : undefined}>
            {/* FRONT FACE — grows up with animateTransform */}
            <g style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}>
              <rect
                x={x} y={yTop}
                width={BAR_W} height={barH}
                fill={front}
                rx="1.5"
              >
                <animate
                  attributeName="height"
                  from="0" to={barH}
                  dur="0.7s"
                  begin={`${i * 0.07}s`}
                  fill="freeze"
                  calcMode="spline"
                  keySplines="0.34 1.2 0.64 1"
                  keyTimes="0;1"
                />
                <animate
                  attributeName="y"
                  from={BOTTOM} to={yTop}
                  dur="0.7s"
                  begin={`${i * 0.07}s`}
                  fill="freeze"
                  calcMode="spline"
                  keySplines="0.34 1.2 0.64 1"
                  keyTimes="0;1"
                />
              </rect>

              {/* shimmer overlay on front */}
              <rect
                x={x} y={yTop}
                width={BAR_W} height={barH}
                fill={`url(#shimmer-${uid})`}
                rx="1.5"
                style={{ pointerEvents: "none" }}
              />
            </g>

            {/* TOP FACE */}
            <polygon points={topFace} fill={top} opacity="0.9">
              <animate
                attributeName="opacity"
                from="0" to="0.9"
                dur="0.3s"
                begin={`${i * 0.07 + 0.5}s`}
                fill="freeze"
              />
            </polygon>

            {/* SIDE FACE */}
            <polygon points={sideFace} fill={side} opacity="0.85">
              <animate
                attributeName="opacity"
                from="0" to="0.85"
                dur="0.3s"
                begin={`${i * 0.07 + 0.5}s`}
                fill="freeze"
              />
            </polygon>

            {/* pulse ring on tallest bar */}
            {isMax && (
              <circle
                cx={x + BAR_W / 2 + DEPTH_X / 2}
                cy={yTop - DEPTH_Y - 3}
                r="4"
                fill={color}
                opacity="0.9"
              >
                <animate attributeName="r"     values="3;6;3"   dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values=".9;0;.9" dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}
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
                <div className="db-ov-bottom-row">
                  <span className={`db-ov-pct ${s.up ? "up" : "down"}`}>
                    {s.up ? "↑" : "↓"} {s.pct}
                  </span>
                  <span className="db-ov-vs">vs last month</span>
                </div>
                <div className="db-ov-spark">
                  <Chart3D color={s.color} points={s.points} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <h2 className="section-title">Quick Actions</h2>
      <div className="actions-grid">

        <div className="action action--add" onClick={() => navigate("/products")}>
          <div className="action-icon-pill"><FaBox /></div>
          <span>Add Items</span>
        </div>

        <div className="action action--stockin" onClick={() => navigate("/stock-in")}>
          <div className="action-icon-pill"><FaArrowDown /></div>
          <span>Stock In</span>
        </div>

        <div className="action action--stockout" onClick={() => navigate("/stock-out")}>
          <div className="action-icon-pill"><FaArrowUp /></div>
          <span>Stock Out</span>
        </div>

        <div className="action action--credit" onClick={() => navigate("/credit")}>
          <div className="action-icon-pill"><FaMoneyBill /></div>
          <span>Credit</span>
        </div>

        <div className="action action--supplier" onClick={() => navigate("/supplier")}>
          <div className="action-icon-pill"><FaTruck /></div>
          <span>Supplier</span>
        </div>

        <div className="action action--category" onClick={() => navigate("/categories")}>
          <div className="action-icon-pill"><FaThLarge /></div>
          <span>Category</span>
        </div>

      </div>

      <h2 className="section-title">Recent Activity</h2>
      <ActivityFeed />
    </div>
  );
}

export default DashboardContent;
