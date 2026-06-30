import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSearch, FaCheckCircle, FaTimes, FaCreditCard } from "react-icons/fa";
import "../css/Credit.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

/* ── helpers ── */
function initials(name) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/* ── sample data — replace with real API data ── */
const SAMPLE_CREDITS = [
  {
    id: 1,
    customer: "Ram Sharma",
    phone: "9841000001",
    sales: 3,
    totalDue: 4500,
    paid: 1500,
    type: "partial",   // "partial" | "full"
  },
  {
    id: 2,
    customer: "Sita Thapa",
    phone: "9841000002",
    sales: 1,
    totalDue: 2200,
    paid: 0,
    type: "full",
  },
  {
    id: 3,
    customer: "Hari Bista",
    phone: "9841000003",
    sales: 2,
    totalDue: 800,
    paid: 400,
    type: "partial",
  },
];

function Credit() {
  const navigate = useNavigate();

  const [credits]       = useState(SAMPLE_CREDITS);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);   // item being collected
  const [collectAmt, setCollectAmt] = useState("");
  const [collected, setCollected]   = useState({});  // id → totalPaid

  /* total pending across all customers */
  const totalDue = credits.reduce((sum, c) => {
    const alreadyPaid = collected[c.id] ?? c.paid;
    return sum + Math.max(0, c.totalDue - alreadyPaid);
  }, 0);

  const totalSales = credits.length;

  /* filtered list */
  const filtered = useMemo(() =>
    credits.filter((c) =>
      c.customer.toLowerCase().includes(search.toLowerCase())
    ),
    [credits, search]
  );

  /* only show customers who still have something due */
  const pending = filtered.filter((c) => {
    const paid = collected[c.id] ?? c.paid;
    return paid < c.totalDue;
  });

  /* open collect modal */
  const openCollect = (item) => {
    setSelected(item);
    setCollectAmt("");
  };

  /* submit collection */
  const handleCollect = () => {
    if (!selected) return;
    const amt = parseFloat(collectAmt);
    if (!amt || amt <= 0) return;

    const prevPaid = collected[selected.id] ?? selected.paid;
    const newPaid  = Math.min(prevPaid + amt, selected.totalDue);
    setCollected((prev) => ({ ...prev, [selected.id]: newPaid }));
    setSelected(null);
  };

  return (
    <>
      <Sidebar />
      <div className="credit-page with-sidebar">
        <TopBar userName="Nischal Baral" />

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

        {/* ── CREDIT LIST / EMPTY STATE ── */}
        {pending.length === 0 ? (
          <div className="credit-empty-card">
            <FaCheckCircle className="credit-empty-icon" />
            <p className="credit-empty-title">No pending or partial credits</p>
            <p className="credit-empty-sub">All sales are cleared.</p>
          </div>
        ) : (
          <div className="credit-list">
            {pending.map((item) => {
              const paidSoFar = collected[item.id] ?? item.paid;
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
                    <p className="credit-item-meta">
                      {item.sales} sale{item.sales !== 1 ? "s" : ""} &bull; {item.phone}
                    </p>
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
                    selected.totalDue - (collected[selected.id] ?? selected.paid)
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
