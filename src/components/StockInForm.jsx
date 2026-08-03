import { useEffect, useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import { getSuppliers } from "../services/supplierService";
import { getProducts } from "../services/productService";
import { addStockIn } from "../services/stockInService";
import "../css/StockForm.css";

function StockInForm({ onSuccess }) {
  const { addActivity } = useActivity();

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts]   = useState([]);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState({
    supplier_id:  "",
    product_id:   "",
    quantity:     "",
    costPrice:    "",
    sellingPrice: "",
    notes:        "",
  });
  const [errors, setErrors]     = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    Promise.all([getSuppliers(), getProducts()])
      .then(([supRes, prodRes]) => {
        setSuppliers(supRes?.data || []);
        setProducts(prodRes?.data || []);
      })
      .catch((err) => setLoadError(err.message || "Failed to load suppliers/products"));
  }, []);

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.supplier_id) e.supplier_id = "Please select a supplier.";
    if (!form.product_id)  e.product_id  = "Please select an item.";
    if (!form.quantity || isNaN(form.quantity) || Number(form.quantity) <= 0)
      e.quantity = "Enter a valid quantity.";
    if (!form.costPrice || isNaN(form.costPrice) || Number(form.costPrice) <= 0)
      e.costPrice = "Enter a valid cost price.";
    if (form.sellingPrice && Number(form.sellingPrice) < Number(form.costPrice || 0))
      e.sellingPrice = "Selling price can't be below cost price.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setSubmitError("");
    setSubmitting(true);

    try {
      await addStockIn({
        product_id: form.product_id,
        supplier_id: form.supplier_id,
        cp: Number(form.costPrice),
        sp: Number(form.sellingPrice || form.costPrice),
        qty: Number(form.quantity),
        notes: form.notes || undefined,
      });

      const product  = products.find((p) => p.product_id === form.product_id);
      const supplier = suppliers.find((s) => s.supplier_id === form.supplier_id);

      addActivity({
        type:   "stock_in",
        icon:   "📥",
        label:  "Stock In",
        detail: `${product?.product_name || "Item"} × ${form.quantity} from ${supplier?.supplier_name || "supplier"}`,
      });

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setForm({ supplier_id: "", product_id: "", quantity: "", costPrice: "", sellingPrice: "", notes: "" });
        if (onSuccess) onSuccess();
      }, 1200);
    } catch (err) {
      setSubmitError(err.message || "Failed to record stock in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="stock-form-card">

        {loadError && <p className="sf-error" style={{ marginBottom: 12 }}>{loadError}</p>}
        {submitError && <p className="sf-error" style={{ marginBottom: 12 }}>{submitError}</p>}

        {/* SUPPLIER */}
        <div className="sf-field">
          <label className="sf-label">Supplier</label>
          <div className={`sf-select-wrap${errors.supplier_id ? " sf-select-wrap--error" : ""}`}>
            <select
              className="sf-select"
              value={form.supplier_id}
              onChange={(e) => set("supplier_id", e.target.value)}
            >
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.supplier_id} value={s.supplier_id}>{s.supplier_name}</option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>
          {errors.supplier_id && <span className="sf-error">{errors.supplier_id}</span>}
        </div>

        {/* ITEM */}
        <div className="sf-field">
          <label className="sf-label">Item</label>
          <div className={`sf-select-wrap${errors.product_id ? " sf-select-wrap--error" : ""}`}>
            <span className="sf-float-label">Product</span>
            <select
              className="sf-select"
              value={form.product_id}
              onChange={(e) => set("product_id", e.target.value)}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>
          {errors.product_id && <span className="sf-error">{errors.product_id}</span>}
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
            className={`sf-input${errors.sellingPrice ? " sf-input--error" : ""}`}
            placeholder=""
            value={form.sellingPrice}
            onChange={(e) => set("sellingPrice", e.target.value)}
          />
          {errors.sellingPrice && <span className="sf-error">{errors.sellingPrice}</span>}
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
          disabled={submitting}
        >
          {submitted ? "✓ Saved!" : submitting ? "Saving…" : "Submit"}
        </button>
      </div>
    </form>
  );
}

export default StockInForm;
