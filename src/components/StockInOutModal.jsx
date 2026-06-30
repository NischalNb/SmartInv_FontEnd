import { useState } from "react";
import { FaTimes, FaArrowDown, FaArrowUp } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import "../css/StockModal.css";

const DEFAULT_CATEGORIES = [
  "Bag",
  "Bag Fastener",
  "General",
  "Hand Tools",
  "Measuring Tools",
  "Paint",
  "Pin",
  "Power Tools",
];

function StockInOutModal({ type = "in", onClose }) {
  const { addActivity } = useActivity();
  const [form, setForm] = useState({
    productName: "",
    category: "",
    quantity: "",
    unitPrice: "",
    supplier: "",
    notes: "",
  });

  const isStockIn = type === "in";
  const title = isStockIn ? "Stock In" : "Stock Out";
  const icon = isStockIn ? <FaArrowDown /> : <FaArrowUp />;
  const iconColor = isStockIn ? "#16a34a" : "#e11d48";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.productName.trim() || !form.category || !form.quantity) return;

    const transaction = {
      id: Date.now(),
      ...form,
      type: isStockIn ? "stock_in" : "stock_out",
      date: new Date().toLocaleDateString(),
      totalValue: parseFloat(form.quantity) * parseFloat(form.unitPrice || 0),
    };

    // Add to activity feed
    addActivity({
      type: transaction.type,
      icon: isStockIn ? "📥" : "📤",
      label: isStockIn ? "Stock added" : "Stock removed",
      detail: `${form.productName} (${form.quantity} units) · ${form.category}`,
    });

    console.log("Transaction saved:", transaction);
    onClose();
  };

  return (
    <div className="stock-modal-overlay" onClick={onClose}>
      <div className="stock-modal-box" onClick={(e) => e.stopPropagation()}>
        
        <div className="stock-modal-header">
          <div className="stock-modal-title">
            <span className="stock-modal-icon" style={{ color: iconColor }}>
              {icon}
            </span>
            <h2>{title}</h2>
          </div>
          <button className="stock-modal-close" onClick={onClose} aria-label="Close">
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="stock-modal-body">
            
            {/* PRODUCT NAME */}
            <div className="stock-form-group">
              <label>Product Name *</label>
              <input
                type="text"
                placeholder="e.g. Steel Pipe 1 inch"
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                required
                autoFocus
              />
            </div>

            {/* CATEGORY */}
            <div className="stock-form-group">
              <label>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                <option value="">Select a category</option>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* QUANTITY & UNIT PRICE */}
            <div className="stock-form-row">
              <div className="stock-form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  placeholder="0"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </div>
              <div className="stock-form-group">
                <label>Unit Price (Rs.)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                />
              </div>
            </div>

            {/* SUPPLIER (Stock In only) */}
            {isStockIn && (
              <div className="stock-form-group">
                <label>Supplier</label>
                <input
                  type="text"
                  placeholder="Supplier name (optional)"
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                />
              </div>
            )}

            {/* NOTES */}
            <div className="stock-form-group">
              <label>Notes</label>
              <textarea
                placeholder="Additional notes (optional)"
                rows="3"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            {/* TOTAL VALUE PREVIEW */}
            {form.quantity && form.unitPrice && (
              <div className="stock-total-preview">
                <span>Total Value:</span>
                <strong>
                  Rs. {(parseFloat(form.quantity) * parseFloat(form.unitPrice)).toFixed(2)}
                </strong>
              </div>
            )}

          </div>

          <div className="stock-modal-footer">
            <button type="submit" className="stock-save-btn" style={{ background: iconColor }}>
              {isStockIn ? "Add to Stock" : "Remove from Stock"}
            </button>
            <button type="button" className="stock-cancel-btn" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default StockInOutModal;
