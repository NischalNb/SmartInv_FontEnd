import { useState } from "react";
import { FaChevronDown, FaPlus } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import "../css/StockForm.css";

const DEFAULT_SUPPLIERS = ["Nischal", "Ram Traders", "Shyam Suppliers"];
const DEFAULT_PRODUCTS  = ["New product", "Steel Pipe 1 inch", "Paint Brush", "Measuring Tape"];

function StockInForm({ onSuccess }) {
  const { addActivity } = useActivity();

  const [suppliers]  = useState(DEFAULT_SUPPLIERS);
  const [products]   = useState(DEFAULT_PRODUCTS);
  const [form, setForm] = useState({
    supplier:     "",
    item:         "",
    quantity:     "",
    costPrice:    "",
    sellingPrice: "",
    notes:        "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.supplier)  e.supplier  = "Please select a supplier.";
    if (!form.item)      e.item      = "Please select an item.";
    if (!form.quantity || isNaN(form.quantity) || Number(form.quantity) <= 0)
      e.quantity = "Enter a valid quantity.";
    if (!form.costPrice || isNaN(form.costPrice) || Number(form.costPrice) < 0)
      e.costPrice = "Enter a valid cost price.";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    addActivity({
      type:   "stock_in",
      icon:   "📥",
      label:  "Stock In",
      detail: `${form.item} × ${form.quantity} from ${form.supplier}`,
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ supplier: "", item: "", quantity: "", costPrice: "", sellingPrice: "", notes: "" });
      if (onSuccess) onSuccess();
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="stock-form-card">

        {/* SUPPLIER */}
        <div className="sf-field">
          <label className="sf-label">Supplier</label>
          <div className={`sf-select-wrap${errors.supplier ? " sf-select-wrap--error" : ""}`}>
            <select
              className="sf-select"
              value={form.supplier}
              onChange={(e) => set("supplier", e.target.value)}
            >
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>
          {errors.supplier && <span className="sf-error">{errors.supplier}</span>}
          <button type="button" className="sf-add-link">
            <FaPlus size={11} /> Add Supplier
          </button>
        </div>

        {/* ITEM */}
        <div className="sf-field">
          <label className="sf-label">Item</label>
          <div className={`sf-select-wrap${errors.item ? " sf-select-wrap--error" : ""}`}>
            <span className="sf-float-label">Product</span>
            <select
              className="sf-select"
              value={form.item}
              onChange={(e) => set("item", e.target.value)}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>
          {errors.item && <span className="sf-error">{errors.item}</span>}
          <button type="button" className="sf-add-link">
            <FaPlus size={11} /> Add Item
          </button>
        </div>

        {/* QUANTITY */}
        <div className="sf-field">
          <label className="sf-label">Quantity</label>
          <input
            type="number"
            min="1"
            className={`sf-input${errors.quantity ? " sf-input--error" : ""}`}
            placeholder=""
            value={form.quantity}
            onChange={(e) => set("quantity", e.target.value)}
          />
          {errors.quantity && <span className="sf-error">{errors.quantity}</span>}
        </div>

        {/* COST PRICE */}
        <div className="sf-field">
          <label className="sf-label">Cost Price (CP)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className={`sf-input${errors.costPrice ? " sf-input--error" : ""}`}
            placeholder=""
            value={form.costPrice}
            onChange={(e) => set("costPrice", e.target.value)}
          />
          {errors.costPrice && <span className="sf-error">{errors.costPrice}</span>}
        </div>

        {/* SELLING PRICE */}
        <div className="sf-field">
          <label className="sf-label">Selling Price (SP)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="sf-input"
            placeholder=""
            value={form.sellingPrice}
            onChange={(e) => set("sellingPrice", e.target.value)}
          />
        </div>

        {/* NOTES */}
        <div className="sf-field" style={{ marginBottom: 0 }}>
          <label className="sf-label">Notes</label>
          <textarea
            className="sf-input sf-textarea"
            placeholder=""
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>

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

export default StockInForm;
