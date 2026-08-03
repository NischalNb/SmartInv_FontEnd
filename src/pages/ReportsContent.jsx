import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCalendarAlt, FaChartBar, FaArrowDown, FaArrowUp,
  FaMoneyBill, FaChartLine, FaExchangeAlt, FaChevronRight,
  FaFilePdf, FaChevronLeft, FaSpinner
} from "react-icons/fa";
import TopBar from "../components/TopBar";
import "../css/Reports.css";
import { getProfitLoss, getTopSellingProducts } from "../services/hardwareService";
import { getInventory, getInventoryDetail } from "../services/inventoryService";
import { getStockOutList } from "../services/stockOutService";
import { exportElementAsPdf } from "../services/exportPdf";

const PERIODS     = ["Daily", "Weekly", "Monthly", "Yearly"];
const MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];
const DAY_NAMES   = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function toISODate(d) {
  return d.toISOString().slice(0, 10);
}
function money(n) {
  return `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;
}

/** Returns { start, end } Date objects for the given period anchored on `date`. */
function getPeriodRange(period, date) {
  const d = new Date(date);
  if (period === "Daily") {
    return { start: new Date(d), end: new Date(d) };
  }
  if (period === "Weekly") {
    const start = new Date(d);
    start.setDate(d.getDate() - d.getDay()); // back to Sunday
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  }
  if (period === "Monthly") {
    return {
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth() + 1, 0),
    };
  }
  // Yearly
  return {
    start: new Date(d.getFullYear(), 0, 1),
    end: new Date(d.getFullYear(), 11, 31),
  };
}

/** The equivalent-length period immediately preceding `range`. */
function getPreviousRange(period, range) {
  const lengthMs = range.end.getTime() - range.start.getTime();
  const end = new Date(range.start.getTime() - 24 * 60 * 60 * 1000);
  const start = new Date(end.getTime() - lengthMs);
  return { start, end };
}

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
  const contentRef = useRef(null);
  const [activeTab,    setActiveTab]    = useState("Overview");
  const [activePeriod, setActivePeriod] = useState("Monthly");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [pl, setPl]           = useState(null);       // current period profit/loss
  const [prevSales, setPrevSales] = useState(0);       // previous period sales (for trend %)
  const [stockIn, setStockIn]   = useState(0);
  const [stockOut, setStockOut] = useState(0);

  const [topLoading, setTopLoading] = useState(false);
  const [topProducts, setTopProducts] = useState(null);
  const [topError, setTopError] = useState("");

  const [exporting, setExporting] = useState(false);

  const handleExportPdf = () => {
    const filename = `reports-${activePeriod.toLowerCase()}-${selectedDate.toISOString().slice(0, 10)}`;
    exportElementAsPdf(contentRef.current, filename, {
      onStart: () => setExporting(true),
      onDone:  () => setExporting(false),
    });
  };

  const displayDate = selectedDate.toLocaleString("default", { day: "numeric", month: "long", year: "numeric" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const range = getPeriodRange(activePeriod, selectedDate);
      const prevRange = getPreviousRange(activePeriod, range);
      const startISO = toISODate(range.start);
      const endISO = toISODate(range.end);

      const [currRes, prevRes, inventoryRes, stockOutRes] = await Promise.all([
        getProfitLoss(startISO, endISO),
        getProfitLoss(toISODate(prevRange.start), toISODate(prevRange.end)),
        getInventory(),
        getStockOutList(),
      ]);

      setPl(currRes?.data || {});
      setPrevSales(Number(prevRes?.data?.effective_sales_amount || 0));

      const rangeStartMs = new Date(range.start).setHours(0, 0, 0, 0);
      const rangeEndMs = new Date(range.end).setHours(23, 59, 59, 999);

      // No single "stock-in history" endpoint exists, so Stock In is derived
      // from the existing per-product inventory-detail endpoint (which
      // already returns each lot's qty_in and created_at).
      const products = inventoryRes?.data || [];
      const detailResults = await Promise.all(
        products.map((p) => getInventoryDetail(p.product_id).catch(() => null))
      );
      const inQty = detailResults.reduce((sum, res) => {
        const lots = res?.data?.lots || [];
        const inRange = lots.filter((l) => {
          const t = new Date(l.created_at).getTime();
          return t >= rangeStartMs && t <= rangeEndMs;
        });
        return sum + inRange.reduce((s, l) => s + Number(l.qty_in || 0), 0);
      }, 0);
      setStockIn(inQty);

      const outQty = (stockOutRes?.data || [])
        .filter((so) => {
          const t = new Date(so.created_at).getTime();
          return t >= rangeStartMs && t <= rangeEndMs;
        })
        .reduce((sum, so) => sum + so.items.reduce((s, it) => s + Number(it.qty || 0), 0), 0);
      setStockOut(outQty);
    } catch (err) {
      setError(err.message || "Failed to load report data");
    } finally {
      setLoading(false);
    }
  }, [activePeriod, selectedDate]);

  useEffect(() => { load(); }, [load]);

  const loadTopSelling = () => {
    if (topProducts !== null || topLoading) return;
    setTopLoading(true);
    setTopError("");
    getTopSellingProducts(toISODate(new Date()))
      .then((res) => setTopProducts(res?.data?.top_products || []))
      .catch((err) => setTopError(err.message || "Failed to load top selling products"))
      .finally(() => setTopLoading(false));
  };

  const sales     = Number(pl?.effective_sales_amount || 0);
  const collected = Number(pl?.total_paid_amount || 0);
  const due       = Math.max(sales - collected, 0);
  const profit    = Number(pl?.profit_or_loss_amount || 0);
  const isLoss    = profit < 0;

  const trendPct = prevSales
    ? ((sales - prevSales) / Math.abs(prevSales)) * 100
    : (sales ? 100 : 0);

  const maxMovement = Math.max(stockIn, stockOut, 1);

  return (
    <div className="reports-page" ref={contentRef}>

      {/* page content — blurs when calendar is open */}
      <div className={`page-content-wrap${showCalendar ? " page-content-wrap--blurred" : ""}`}>
        <TopBar />

      <div className="reports-header">
        <h1 className="reports-title">Reports</h1>
        <button
          className={`pdf-btn${exporting ? " pdf-btn--loading" : ""}`}
          onClick={handleExportPdf}
          disabled={exporting || loading}
          title="Export as PDF"
        >
          {exporting ? <FaSpinner className="pdf-btn-spinner" /> : <FaFilePdf />}
        </button>
      </div>

      <div className="reports-tabs">
        {["Overview", "Stock", "More"].map((tab) => (
          <div
            key={tab}
            className={`tab-item${activeTab === tab ? " active" : ""}`}
            onClick={() => { setActiveTab(tab); if (tab === "More") loadTopSelling(); }}
          >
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

      {error && (
        <div className="report-alert" style={{ color: "#b91c1c" }}>
          <FaChartLine />
          <p>{error}</p>
        </div>
      )}

      {activeTab === "Overview" && (
        <>
          <div className="report-alert">
            <FaChartLine />
            <p>
              {loading
                ? "Loading…"
                : `${isLoss ? "Running at a loss" : "Profit and loss are balanced"}. Sales: ${money(sales)} | Collected: ${money(collected)}.`}
            </p>
          </div>
          <div className="overview-section">
            <p className="overview-section-title">Hardware Business Overview</p>
            <p className="overview-section-sub">Stock movement, sales and profitability for the selected period.</p>
            <div className="overview-cards-grid">
              <div className="overview-card"><div className="overview-card-icon green"><FaChartBar /></div><span className="overview-card-label">Sales</span><span className="overview-card-val green">{loading ? "…" : money(sales)}</span><p className="overview-card-desc">Total sales</p></div>
              <div className="overview-card"><div className="overview-card-icon blue"><FaMoneyBill /></div><span className="overview-card-label">Collected</span><span className="overview-card-val blue">{loading ? "…" : money(collected)}</span><p className="overview-card-desc">Received</p></div>
              <div className="overview-card"><div className="overview-card-icon orange"><FaExchangeAlt /></div><span className="overview-card-label">Due</span><span className="overview-card-val orange">{loading ? "…" : money(due)}</span><p className="overview-card-desc">Collectible</p></div>
              <div className="overview-card"><div className="overview-card-icon teal"><FaChartLine /></div><span className="overview-card-label">Profit</span><span className="overview-card-val teal">{loading ? "…" : money(profit)}</span><p className="overview-card-desc">Net profit</p></div>
            </div>
          </div>
          <div className="trend-card">
            <div className="trend-icon"><FaChartLine /></div>
            <div className="trend-info"><h4>Sales Trend</h4><p>{loading ? "…" : `${trendPct >= 0 ? "+" : ""}${trendPct.toFixed(1)}% vs previous period.`}</p></div>
            <span className="trend-val">{loading ? "…" : money(sales)}</span>
          </div>
          <div className="movement-card">
            <h3>Stock Movement</h3>
            <div className="movement-row"><span className="movement-label">In</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: `${(stockIn / maxMovement) * 100}%` }} /></div><span className="movement-val">{loading ? "…" : stockIn}</span></div>
            <div className="movement-row"><span className="movement-label">Out</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: `${(stockOut / maxMovement) * 100}%` }} /></div><span className="movement-val">{loading ? "…" : stockOut}</span></div>
          </div>
        </>
      )}

      {activeTab === "Stock" && (
        <>
          <div className="report-alert">
            <FaChartBar />
            <p>{loading ? "Loading…" : (stockIn === 0 && stockOut === 0 ? "No stock activity for this period." : `${stockIn} in, ${stockOut} out this period.`)}</p>
          </div>
          <div className="stock-status-card">
            <div className="stock-status-header">
              <h3>Current Stock Status</h3>
              {!loading && stockIn === 0 && stockOut === 0 && (
                <div className="no-activity-badge"><span>⊖</span> No Activity</div>
              )}
            </div>
            <div className="stock-grid">
              <div className="stock-grid-item green-bg"><div className="stock-icon-wrap green"><FaArrowDown /></div><span>Stock In</span><span className="stock-val green">{loading ? "…" : stockIn}</span></div>
              <div className="stock-grid-item red-bg"><div className="stock-icon-wrap red"><FaArrowUp /></div><span>Stock Out</span><span className="stock-val red">{loading ? "…" : stockOut}</span></div>
              <div className="stock-grid-item blue-bg"><div className="stock-icon-wrap blue"><FaMoneyBill /></div><span>Paid</span><span className="stock-val blue">{loading ? "…" : money(collected)}</span></div>
              <div className="stock-grid-item teal-bg"><div className="stock-icon-wrap teal"><FaChartLine /></div><span>Profit</span><span className="stock-val teal">{loading ? "…" : money(profit)}</span></div>
            </div>
          </div>
          <div className="movement-card">
            <h3>Movement</h3>
            <div className="movement-row"><span className="movement-label">In</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: `${(stockIn / maxMovement) * 100}%` }} /></div><span className="movement-val">{loading ? "…" : stockIn}</span></div>
            <div className="movement-row"><span className="movement-label">Out</span><div className="movement-bar-bg"><div className="movement-bar-fill" style={{ width: `${(stockOut / maxMovement) * 100}%` }} /></div><span className="movement-val">{loading ? "…" : stockOut}</span></div>
          </div>
        </>
      )}

      {activeTab === "More" && (
        <div className="more-section">
          <p className="more-section-title">Other Reports</p>
          <p className="more-section-sub">Detailed report screens for product performance and profit.</p>

          <div className="more-report-card" onClick={loadTopSelling} style={{ flexDirection: "column", alignItems: "stretch", cursor: topProducts ? "default" : "pointer" }}>
            <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
              <div className="more-report-icon orange"><FaChartBar /></div>
              <div className="more-report-info"><h4>Top Selling Products</h4><p>Best sellers in the last 30 days.</p></div>
              {!topProducts && !topLoading && <FaChevronRight className="more-report-arrow" />}
            </div>

            {topLoading && <p style={{ padding: "8px 0 0 52px", color: "#64748b", fontSize: 13 }}>Loading…</p>}
            {topError && <p style={{ padding: "8px 0 0 52px", color: "#ef4444", fontSize: 13 }}>{topError}</p>}
            {topProducts && topProducts.length === 0 && (
              <p style={{ padding: "8px 0 0 52px", color: "#64748b", fontSize: 13 }}>No sales in the last 30 days.</p>
            )}
            {topProducts && topProducts.length > 0 && (
              <div style={{ padding: "10px 0 0 52px", display: "flex", flexDirection: "column", gap: 6 }}>
                {topProducts.map((p, i) => (
                  <div key={p.product_id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                    <span>{i + 1}. {p.product_name}</span>
                    <span style={{ color: "#64748b" }}>{p.total_qty_sold} sold</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="more-report-card" onClick={() => navigate("/profit-loss")}>
            <div className="more-report-icon green"><FaChartLine /></div>
            <div className="more-report-info"><h4>Profit &amp; Loss Report</h4><p>Analyze business income and margin.</p></div>
            <FaChevronRight className="more-report-arrow" />
          </div>
        </div>
      )}

      </div>{/* end page-content-wrap */}

      {showCalendar && (
        <Calendar selectedDate={selectedDate} onChange={setSelectedDate} onClose={() => setShowCalendar(false)} />
      )}
    </div>
  );
}

export default ReportsContent;
