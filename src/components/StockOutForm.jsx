import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown, FaPlus, FaMinusCircle } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import { getInventory, getInventoryDetail } from "../services/inventoryService";
import { addStockOut } from "../services/stockOutService";
import "../css/StockForm.css";

const emptyItem = () => ({
  id: Date.now() + Math.random(),
  product_id: "",
  lot_id: "",
  qty: "",
  sp: "",
  lots: [],       // available stock lots for the chosen product
  hasStock: true,
});

function StockOutForm({ onSuccess }) {
  const navigate   = useNavigate();
  const { addActivity } = useActivity();

  const [products, setProducts]   = useState([]); // { product_id, product_name, total_stock }
  const [loadError, setLoadError] = useState("");

  const [customerName, setCustomerName]   = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddr, setCustomerAddr]   = useState("");
  const [items, setItems]     = useState([emptyItem()]);
  const [paidAmount, setPaid] = useState("");
  const [note, setNote]       = useState("");
  const [errors, setErrors]   = useState({});
  const [submitted, setSubmitted]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    getInventory()
      .then((res) => setProducts(res?.data || []))
      .catch((err) => setLoadError(err.message || "Failed to load inventory"));
  }, []);

  /* ── item helpers ── */
  const setItemProduct = async (id, product_id) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, product_id, lot_id: "", sp: "" } : it))
    );

    if (!product_id) return;

    try {
      const detail = await getInventoryDetail(product_id);
      const lots = (detail?.data?.lots || []).filter((l) => l.qty_remaining > 0);
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? {
                ...it,
                lots,
                hasStock: lots.length > 0,
                lot_id: lots[0]?.lot_id || "",
                sp: lots[0]?.sp ?? "",
              }
            : it
        )
      );
    } catch {
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, lots: [], hasStock: false } : it)));
    }
  };

  const setItemLot = (id, lot_id) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const lot = it.lots.find((l) => l.lot_id === lot_id);
        return { ...it, lot_id, sp: lot?.sp ?? it.sp };
      })
    );
  };

  const setItemField = (id, key, val) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [key]: val } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (id) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!customerName.trim()) e.customerName = "Customer name is required.";
    const bad = items.some(
      (it) => !it.product_id || !it.lot_id || !it.qty || Number(it.qty) <= 0 || !it.sp
    );
    if (bad) e.items = "Please select a product, lot and quantity for each row.";
    const overStock = items.some((it) => {
      const lot = it.lots.find((l) => l.lot_id === it.lot_id);
      return lot && Number(it.qty) > lot.qty_remaining;
    });
    if (overStock) e.items = "One or more rows exceed the available stock in the selected lot.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setSubmitError("");
    setSubmitting(true);

    try {
      const payloadItems = items.map((it) => ({
        product_id: it.product_id,
        lot_id: it.lot_id,
        qty: Number(it.qty),
        sp: Number(it.sp),
      }));

      await addStockOut({
        customer_name: customerName.trim(),
        customer_phn_number: customerPhone.trim() || undefined,
        customer_address: customerAddr.trim() || undefined,
        paid_amount: Number(paidAmount || 0),
        note: note || undefined,
        items: payloadItems,
      });

      items.forEach((it) => {
        const product = products.find((p) => p.product_id === it.product_id);
        addActivity({
          type:   "stock_out",
          icon:   "📤",
          label:  "Stock Out",
          detail: `${product?.product_name || "Item"} → ${customerName}`,
        });
      });

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setCustomerName(""); setCustomerPhone(""); setCustomerAddr("");
        setItems([emptyItem()]);
        setPaid(""); setNote("");
        if (onSuccess) onSuccess();
      }, 1200);
    } catch (err) {
      setSubmitError(err.message || "Failed to record stock out");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>

      {loadError && (
        <p className="sf-error" style={{ margin: "0 16px 8px" }}>{loadError}</p>
      )}
      {submitError && (
        <p className="sf-error" style={{ margin: "0 16px 8px" }}>{submitError}</p>
      )}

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

          {/* Product select */}
          <div className="sf-select-wrap">
            <span className="sf-float-label">Product</span>
            <select
              className="sf-select"
              value={it.product_id}
              onChange={(e) => setItemProduct(it.id, e.target.value)}
            >
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.product_id} value={p.product_id}>
                  {p.product_name} ({p.total_stock} in stock)
                </option>
              ))}
            </select>
            <FaChevronDown className="sf-select-arrow" />
          </div>

          {/* No stock */}
          {it.product_id && !it.hasStock && (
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

          {/* Lot select — only shown once a product with stock is picked */}
          {it.product_id && it.hasStock && (
            <>
              <div className="sf-select-wrap" style={{ marginTop: 10 }}>
                <span className="sf-float-label">Lot / Batch</span>
                <select
                  className="sf-select"
                  value={it.lot_id}
                  onChange={(e) => setItemLot(it.id, e.target.value)}
                >
                  {it.lots.map((l) => (
                    <option key={l.lot_id} value={l.lot_id}>
                      {l.supplier_name} • {l.qty_remaining} left • SP {l.sp}
                    </option>
                  ))}
                </select>
                <FaChevronDown className="sf-select-arrow" />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <input
                  type="number"
                  min="1"
                  className="sf-input"
                  placeholder="Quantity"
                  value={it.qty}
                  onChange={(e) => setItemField(it.id, "qty", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="sf-input"
                  placeholder="Selling Price"
                  value={it.sp}
                  onChange={(e) => setItemField(it.id, "sp", e.target.value)}
                />
              </div>
            </>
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
          disabled={submitting}
        >
          {submitted ? "✓ Saved!" : submitting ? "Saving…" : "Submit"}
        </button>
      </div>

    </form>
  );
}

export default StockOutForm;
