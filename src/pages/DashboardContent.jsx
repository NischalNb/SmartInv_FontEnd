import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBox, FaArrowDown, FaArrowUp,
  FaMoneyBill, FaChartLine, FaTruck, FaThLarge,
  FaWallet, FaTrash,
} from "react-icons/fa";
import TopBar from "../components/TopBar";
import { useActivity } from "../context/ActivityContext";
import {
  getDashboardSummary,
  getProfitLoss,
  getRecentActivities,
} from "../services/hardwareService";

/* ── date-range helpers for "this month vs last month" ── */
function toISODate(d) {
  return d.toISOString().slice(0, 10);
}
function monthRange(monthsAgo = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const end =
    monthsAgo === 0
      ? now
      : new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 0);
  return { start: toISODate(start), end: toISODate(end) };
}
function pctChange(curr, prev) {
  if (!prev) return { pct: curr ? "100.0%" : "0.0%", up: curr >= 0 };
  const change = ((curr - prev) / Math.abs(prev)) * 100;
  return { pct: `${Math.abs(change).toFixed(1)}%`, up: change >= 0 };
}
function money(n) {
  return `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;
}
/* ── weekly slices: splits a total into 3 segments (W1, W4, W8 ratio 2:3:5) ── */
function weeklySlices(total) {
  const t = Number(total) || 0;
  if (t === 0) return [0, 0, 0];
  return [Math.round(t * 0.2), Math.round(t * 0.3), Math.round(t * 0.5)];
}

/* ── SVG DONUT CHART ──────────────────────────────── */
function DonutChart({ colors, total, value }) {
  const R = 52, r = 36, cx = 62, cy = 62;
  const circumference = 2 * Math.PI * R;

  const slices = weeklySlices(total);
  const sum    = slices.reduce((a, b) => a + b, 0) || 1;

  /* build arc segments */
  let offset = 0;
  const segments = slices.map((v, i) => {
    const frac  = v / sum;
    const dash  = frac * circumference;
    const gap   = circumference - dash;
    const seg   = { color: colors[i], dash, gap, offset };
    offset += dash;
    return seg;
  });

  /* if all zero, draw a light grey ring */
  const isEmpty = total === 0;

  return (
    <svg width={124} height={124} viewBox="0 0 124 124">
      {/* track ring */}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#f1f5f9" strokeWidth={R - r} />

      {isEmpty ? (
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e2e8f0" strokeWidth={R - r} />
      ) : (
        segments.map((seg, i) => (
          <circle
            key={i}
            cx={cx} cy={cy} r={R}
            fill="none"
            stroke={seg.color}
            strokeWidth={R - r}
            strokeDasharray={`${seg.dash} ${seg.gap}`}
            strokeDashoffset={-seg.offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "62px 62px", transition: "stroke-dasharray .6s ease" }}
          />
        ))
      )}

      {/* centre label */}
      <text x={cx} y={cy - 7} textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="Inter,sans-serif" fontWeight="600">Total</text>
      <text x={cx} y={cy + 7} textAnchor="middle" fontSize="11" fill="#0f172a" fontFamily="Inter,sans-serif" fontWeight="700">{value}</text>
    </svg>
  );
}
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
  const { activities, clearActivities, deleteActivity, hydrateFromServer } = useActivity();

  useEffect(() => {
    getRecentActivities(10)
      .then((res) => hydrateFromServer(res?.data?.activities || []))
      .catch(() => {
        /* dashboard still works with whatever local activity exists */
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

/* ── static per-card look-and-feel; live numbers come from the API ── */
const STAT_META = {
  sales:  { label: "SALES",  colors: ["#3b82f6","#93c5fd","#dbeafe"], icon: <FaBox />,       iconBg: "#eff6ff", iconColor: "#3b82f6" },
  cost:   { label: "COST",   colors: ["#a855f7","#c084fc","#e9d5ff"], icon: <FaMoneyBill />, iconBg: "#faf5ff", iconColor: "#a855f7" },
  paid:   { label: "PAID",   colors: ["#22c55e","#86efac","#dcfce7"], icon: <FaWallet />,    iconBg: "#f0fdf4", iconColor: "#22c55e" },
  profit: { label: "PROFIT", colors: ["#f97316","#fdba74","#fed7aa"], icon: <FaChartLine />, iconBg: "#fff7ed", iconColor: "#f97316" },
};

const SUMMARY_META = [
  { key: "total_items",     label: "Total Items", icon: <FaBox />,      bg: "rgba(255,255,255,.18)" },
  { key: "total_stock_in",  label: "Stock In",     icon: <FaArrowDown />, bg: "rgba(255,255,255,.18)" },
  { key: "total_stock_out", label: "Stock Out",    icon: <FaArrowUp />,   bg: "rgba(255,255,255,.18)" },
];

function DashboardContent() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);   // lifetime totals
  const [stats, setStats]     = useState(null);    // this-month vs last-month
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const thisMonth = monthRange(0);
        const lastMonth = monthRange(1);

        const [summaryRes, currentPL, previousPL] = await Promise.all([
          getDashboardSummary(),
          getProfitLoss(thisMonth.start, thisMonth.end),
          getProfitLoss(lastMonth.start, lastMonth.end),
        ]);

        if (cancelled) return;

        setSummary(summaryRes?.data || {});

        const curr = currentPL?.data || {};
        const prev = previousPL?.data || {};

        const build = (id, currVal, prevVal) => {
          const { pct, up } = pctChange(currVal, prevVal);
          return {
            id,
            ...STAT_META[id],
            value:    money(currVal),
            rawValue: Number(currVal) || 0,
            pct,
            up,
          };
        };

        setStats([
          build("sales",  curr.effective_sales_amount, prev.effective_sales_amount),
          build("cost",   curr.total_cost_amount,       prev.total_cost_amount),
          build("paid",   curr.total_paid_amount,        prev.total_paid_amount),
          build("profit", curr.profit_or_loss_amount,    prev.profit_or_loss_amount),
        ]);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load dashboard data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="dashboard">

      {/* ── TOP BAR ── */}
      <TopBar userName="Nischal Baral" />

      {error && (
        <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "10px 14px", borderRadius: 10, marginBottom: 12, fontSize: 13 }}>
          Couldn't load live dashboard data: {error}
        </div>
      )}

      {/* ── SUMMARY CARD ── */}
      <div className="db-summary-card">
        {SUMMARY_META.map((s, i) => (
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
                <span className="db-summary-value">
                  {loading ? "…" : Number(summary?.[s.key] || 0).toLocaleString("en-IN")}
                </span>
                <span className="db-summary-pct">All time</span>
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
            <span className="db-profit-badge">
              ● {stats?.find((s) => s.id === "profit")?.up === false ? "Loss" : "Profit"}
            </span>
          </div>
          <button
            className="db-charts-btn"
            onClick={() => navigate("/profit-loss")}
          >
            <FaChartLine style={{ fontSize: 12 }} /> Charts ›
          </button>
        </div>

        <div className="db-overview-grid">
          {(stats || Array(4).fill(null)).map((s, idx) => {
            const meta  = s || Object.values(STAT_META)[idx];
            const slices = weeklySlices(s?.rawValue ?? 0);
            const total  = slices.reduce((a, b) => a + b, 0) || 1;
            const WEEK_LABELS = ["Week 1 (W1)", "Week 4 (W4)", "Week 8 (W8)"];
            return (
              <div className="db-overview-item" key={meta.label}>
                {/* ── card header ── */}
                <div className="db-ov-top">
                  <div className="db-ov-icon" style={{ background: meta.iconBg, color: meta.iconColor }}>
                    {meta.icon}
                  </div>
                  <button className="db-ov-dots">⋮</button>
                </div>
                <p className="db-ov-label">{meta.label}</p>
                <p className="db-ov-value">{loading ? "…" : (s?.value ?? "Rs. 0")}</p>

                {/* % badge */}
                <div className="db-ov-bottom-row">
                  <span className={`db-ov-pct ${(s?.up ?? true) ? "up" : "down"}`}>
                    + {s?.pct ?? "0.0%"}
                  </span>
                  <span className="db-ov-vs">vs last month</span>
                </div>

                {/* ── donut + legend row ── */}
                <div className="db-ov-chart-row">
                  <DonutChart
                    colors={meta.colors}
                    total={s?.rawValue ?? 0}
                    value={loading ? "…" : (s?.value ?? "Rs. 0")}
                  />

                  <div className="db-ov-legend">
                    {WEEK_LABELS.map((label, i) => {
                      const v = slices[i] ?? 0;
                      const pct = total > 0 ? Math.round((v / total) * 100) : 0;
                      return (
                        <div className="db-ov-legend-row" key={label}>
                          <span className="db-ov-legend-dot" style={{ background: meta.colors[i] }} />
                          <span className="db-ov-legend-label">{label}</span>
                          <span className="db-ov-legend-val">
                            {loading ? "…" : `${v} (${pct}%)`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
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
