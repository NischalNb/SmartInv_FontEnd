import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSearch, FaCheckCircle, FaTimes, FaCreditCard } from "react-icons/fa";
import "../css/Credit.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getCredits } from "../services/hardwareService";

/* ── helpers ── */
function initials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function Credit() {
  const navigate = useNavigate();

  const [credits, setCredits]   = useState([]);   // raw stock-outs from API
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [search, setSearch]     = useState("");
  const [selected, setSelected] = useState(null);   // item being collected
  const [collectAmt, setCollectAmt] = useState("");
  const [collected, setCollected]   = useState({});  // stockout_id → extra paid locally

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getCredits()
      .then((res) => setCredits(res?.data || []))
      .catch((err) => setError(err.message || "Failed to load credit data"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  /* map backend stock-outs into the shape the UI uses */
  const items = useMemo(
    () =>
      credits.map((c) => ({
        id: c.stockout_id,
        customer: c.customer_name || "Unknown Customer",
        phone: c.customer_phn_number || "—",
        totalDue: Number(c.effective_total || 0),
        paid: Number(c.total_paid_amount || 0),
        status: c.payment_status,
      })),
    [credits]
  );

  /* total pending across all customers (accounts for local collections) */
  const totalDue = items.reduce((sum, c) => {
    const alreadyPaid = c.paid + (collected[c.id] ?? 0);
    return sum + Math.max(0, c.totalDue - alreadyPaid);
  }, 0);

  const totalSales = items.length;

  /* filtered list */
  const filtered = useMemo(() =>
    items.filter((c) =>
      c.customer.toLowerCase().includes(search.toLowerCase())
    ),
    [items, search]
  );

  /* only show entries who still have something due */
  const pending = filtered.filter((c) => {
    const paid = c.paid + (collected[c.id] ?? 0);
    return paid < c.totalDue;
  });

  /* open collect modal */
  const openCollect = (item) => {
    setSelected(item);
    setCollectAmt("");
  };

  /* submit collection — locally reflected only (no payment-collection API yet) */
  const handleCollect = () => {
    if (!selected) return;
    const amt = parseFloat(collectAmt);
    if (!amt || amt <= 0) return;

    setCollected((prev) => ({
      ...prev,
      [selected.id]: Math.min((prev[selected.id] ?? 0) + amt, selected.totalDue - selected.paid),
    }));
    setSelected(null);
  };

  return (
    <>
      <Sidebar />
      <div className="credit-page with-sidebar">

        {/* page content — blurs when modal is open */}
        <div className={`page-content-wrap${selected ? " page-content-wrap--blurred" : ""}`}>
          <TopBar />

        {/* ── HEADER ── */}
        <div className="credit-header">
          <button
            className="credit-back-btn"
            onClick={() => navigate("/dashboard")}
            aria-label="Go back"
          >
            <FaArrowLeft />
          </button>
          <h1 className="credit-title">Credit</h1>
        </div>

        {/* ── PENDING SUMMARY ── */}
        <div className="credit-summary-card">
          <div className="credit-summary-icon">
            <FaCreditCard />
          </div>
          <div className="credit-summary-info">
            <p className="credit-summary-title">Pending Payments</p>
            <p className="credit-summary-sub">
              {totalSales} sale{totalSales !== 1 ? "s" : ""} &bull; Rs. {totalDue.toLocaleString()} due
            </p>
          </div>
        </div>

        {/* ── SEARCH ── */}
        <div className="credit-search-wrap">
          <FaSearch className="credit-search-icon" />
          <input
            className="credit-search-input"
            type="text"
            placeholder="Search by customer name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              style={{ background: "none", border: "none", cursor: "pointer", color: "#a09080", fontSize: 14 }}
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>

        {/* ── LOADING / ERROR / LIST / EMPTY STATE ── */}
        {loading ? (
          <div className="credit-empty-card">
            <p className="credit-empty-title">Loading credits…</p>
          </div>
        ) : error ? (
          <div className="credit-empty-card">
            <p className="credit-empty-title">Couldn't load credits</p>
            <p className="credit-empty-sub">{error}</p>
            <button className="credit-modal-collect-btn" style={{ marginTop: 12 }} onClick={load}>
              Retry
            </button>
          </div>
        ) : pending.length === 0 ? (
          <div className="credit-empty-card">
            <FaCheckCircle className="credit-empty-icon" />
            <p className="credit-empty-title">No pending or partial credits</p>
            <p className="credit-empty-sub">All sales are cleared.</p>
          </div>
        ) : (
          <div className="credit-list">
            {pending.map((item) => {
              const paidSoFar = item.paid + (collected[item.id] ?? 0);
              const remaining = item.totalDue - paidSoFar;
              return (
                <div
                  className="credit-item"
                  key={item.id}
                  onClick={() => openCollect(item)}
                >
                  <div className="credit-item-avatar">{initials(item.customer)}</div>
                  <div className="credit-item-info">
                    <p className="credit-item-name">{item.customer}</p>
                    <p className="credit-item-meta">{item.phone}</p>
                  </div>
                  <div className="credit-item-amount">
                    <span className="credit-item-due">Rs. {remaining.toLocaleString()}</span>
                    <span className={`credit-item-badge ${paidSoFar > 0 ? "partial" : "full"}`}>
                      {paidSoFar > 0 ? "Partial" : "Unpaid"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        </div>{/* end page-content-wrap */}

        {/* ── COLLECT MODAL ── */}
        {selected && (
          <div className="credit-modal-overlay" onClick={() => setSelected(null)}>
            <div className="credit-modal" onClick={(e) => e.stopPropagation()}>
              <div className="credit-modal-handle" />

              <div className="credit-modal-header">
                <h3>Collect Payment</h3>
                <button
                  className="credit-modal-close"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                >
                  <FaTimes />
                </button>
              </div>

              <p className="credit-modal-due">
                {selected.customer} owes{" "}
                <strong>
                  Rs.{" "}
                  {(
                    selected.totalDue - (selected.paid + (collected[selected.id] ?? 0))
                  ).toLocaleString()}
                </strong>
              </p>

              <label className="credit-modal-label">Amount Received (Rs.)</label>
              <input
                className="credit-modal-input"
                type="number"
                min="1"
                placeholder="0"
                value={collectAmt}
                onChange={(e) => setCollectAmt(e.target.value)}
                autoFocus
              />

              <button className="credit-modal-collect-btn" onClick={handleCollect}>
                Confirm Collection
              </button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}

export default Credit;
