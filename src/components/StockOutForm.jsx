import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown, FaPlus, FaMinusCircle } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import "../css/StockForm.css";

const DEFAULT_PRODUCTS = ["New product", "Steel Pipe 1 inch", "Paint Brush", "Measuring Tape"];

const emptyProduct = () => ({ id: Date.now() + Math.random(), product: "", hasStock: true });

function StockOutForm({ onSuccess }) {
  const navigate   = useNavigate();
  const { addActivity } = useActivity();

  const [products]     = useState(DEFAULT_PRODUCTS);
  const [customerName, setCustomerName]   = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddr, setCustomerAddr]   = useState("");
  const [items, setItems]     = useState([emptyProduct()]);
  const [paidAmount, setPaid] = useState("");
  const [note, setNote]       = useState("");
  const [errors, setErrors]   = useState({});
  const [submitted, setSubmitted] = useState(false);

  /* ── item helpers ── */
  const setItemProduct = (id, val) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, product: val, hasStock: val !== "New product" }
          : it
      )
    );
  };

  const addItem = () => setItems((prev) => [...prev, emptyProduct()]);

  const removeItem = (id) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!customerName.trim()) e.customerName = "Customer name is required.";
    const emptyItems = items.filter((it) => !it.product);
    if (emptyItems.length) e.items = "Please select a product for each row.";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    items.forEach((it) => {
      addActivity({
        type:   "stock_out",
        icon:   "📤",
        label:  "Stock Out",
        detail: `${it.product} → ${customerName}`,
      });
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setCustomerName(""); setCustomerPhone(""); setCustomerAddr("");
      setItems([emptyProduct()]);
      setPaid(""); setNote("");
      if (onSuccess) onSuccess();
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>

      {/* CUSTOMER INFO */}
      <div className="so-bottom-card" style={{ margin: "0 16px 16px" }}>
        <input
          className="so-bottom-input"
          placeholder="Customer Name"
          value={customerName}
          onChange={(e) => { setCustomerName(e.target.value); setErrors((er) => ({ ...er, customerName: "" })); }}
        />
        {errors.customerName && (
          <span className="sf-error" style={{ padding: "0 16px 8px", display: "block" }}>
            {errors.customerName}
          </span>
        )}
        <input
          className="so-bottom-input"
          placeholder="Customer Phone Number"
          type="tel"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
        />
        <input
          className="so-bottom-input"
          placeholder="Customer Address"
          value={customerAddr}
          onChange={(e) => setCustomerAddr(e.target.value)}
          style={{ borderBottom: "none" }}
        />
      </div>

      {/* PRODUCT ROWS */}
      {items.map((it, idx) => (
        <div className="so-product-card" key={it.id}>
          <div className="so-product-header">
            <span className="so-product-num">Product {idx + 1}</span>
            <button
              type="button"
              className="so-remove-btn"
              onClick={() => removeItem(it.id)}
              aria-label="Remove product"
            >
              <FaMinusCircle />
            </button>
          </div>

          {/* Product select with floating label */}
          <div className="sf-select-wrap">
            <span className="sf-float-label">Product</span>
            <select
              className="sf-select"
              value={it.product}
              onChange={(e) => setItemProduct(it.id, e.target.value)}
            >
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>

          {/* No stock / shortcut */}
          {it.product && !it.hasStock && (
            <div className="so-no-stock-row">
              <span className="so-no-stock-text">No stock available.</span>
              <button
                type="button"
                className="so-stockin-link"
                onClick={() => navigate("/stock-in")}
              >
                <FaPlus size={11} /> Stock In
              </button>
            </div>
          )}
        </div>
      ))}

      {errors.items && (
        <span className="sf-error" style={{ padding: "0 16px 8px", display: "block" }}>
          {errors.items}
        </span>
      )}

      {/* ADD ANOTHER PRODUCT */}
      <button type="button" className="so-add-product-btn" onClick={addItem}>
        <FaPlus size={13} /> Add Another Product
      </button>

      {/* PAID AMOUNT + NOTE */}
      <div className="so-bottom-card">
        <input
          className="so-bottom-input"
          placeholder="Paid Amount"
          type="number"
          min="0"
          step="0.01"
          value={paidAmount}
          onChange={(e) => setPaid(e.target.value)}
        />
        <span className="so-bottom-hint">Leave 0 for full credit, or enter partial amount</span>
        <input
          className="so-bottom-input"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{ borderBottom: "none" }}
        />
      </div>

      {/* SUBMIT */}
      <div className="sf-submit-wrap">
        <button
          type="submit"
          className={`sf-submit${submitted ? " sf-submit--done" : ""}`}
        >
          {submitted ? "✓ Saved!" : "Submit"}
        </button>
      </div>

    </form>
  );
}

export default StockOutForm;
