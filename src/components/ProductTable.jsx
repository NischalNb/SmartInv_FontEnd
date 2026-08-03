import { useEffect, useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import { getProducts, addProduct, deleteProduct } from "../services/productService";
import { getCategories, addCategory } from "../services/categoryService";

function ProductTable({ showModalInitially = false, onModalClose }) {
  const { addActivity } = useActivity();

  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  const [showModal, setShowModal] = useState(showModalInitially);
  const [form, setForm]           = useState({ name: "", category_id: "" });
  const [newCategory, setNewCategory] = useState("");
  const [saving, setSaving]       = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [prodRes, catRes] = await Promise.all([getProducts(), getCategories()]);
      setProducts(prodRes?.data || []);
      setCategories(catRes?.data || []);
    } catch (err) {
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openModal = () => setShowModal(true);

  const closeModal = () => {
    setShowModal(false);
    setForm({ name: "", category_id: "" });
    setNewCategory("");
    setFormError("");
    if (onModalClose) onModalClose();
  };

  const handleAddCategory = async () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.category_name.toLowerCase() === trimmed.toLowerCase())) {
      setNewCategory("");
      return;
    }
    try {
      const res = await addCategory(trimmed);
      const created = res?.data;
      setCategories((prev) => [...prev, created]);
      setForm((f) => ({ ...f, category_id: created.category_id }));
    } catch (err) {
      setFormError(err.message || "Failed to add category");
    }
    setNewCategory("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.category_id) {
      setFormError("Product name and category are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await addProduct({
        product_name: form.name.trim(),
        category_id: form.category_id,
      });
      const created = res?.data;
      const category = categories.find((c) => c.category_id === form.category_id);

      setProducts((prev) => [
        ...prev,
        { ...created, category: { category_name: category?.category_name } },
      ]);

      addActivity({
        type:   "product",
        icon:   "📦",
        label:  "Product added",
        detail: `${created.product_name} · ${category?.category_name || ""}`,
      });
      closeModal();
    } catch (err) {
      setFormError(err.message || "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product_id) => {
    const target = products.find((p) => p.product_id === product_id);
    setDeletingId(product_id);
    try {
      await deleteProduct(product_id);
      setProducts((prev) => prev.filter((p) => p.product_id !== product_id));
      if (target) {
        addActivity({
          type:   "product",
          icon:   "🗑️",
          label:  "Product removed",
          detail: target.product_name,
        });
      }
    } catch (err) {
      setError(err.message || "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {/* page content — blurs when modal is open */}
      <div className={`page-content-wrap${showModal ? " page-content-wrap--blurred" : ""}`}>
        {/* PRODUCT TABLE */}
        <div className="product-table-wrap">
        <div className="product-table-header">
          <h3>📦 Products</h3>
          <button className="add-product-btn" onClick={openModal}>
            <FaPlus /> Add Product
          </button>
        </div>

        {error && (
          <p className="empty-table" style={{ color: "#ef4444" }}>{error}</p>
        )}

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Added On</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="empty-table">Loading products…</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-table">
                  No products yet. Click "Add Product" to get started.
                </td>
              </tr>
            ) : (
              products.map((p, i) => (
                <tr key={p.product_id}>
                  <td>{i + 1}</td>
                  <td>{p.product_name}</td>
                  <td>
                    <span className="category-badge">{p.category?.category_name || "—"}</span>
                  </td>
                  <td>{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</td>
                  <td>
                    <FaTimes
                      style={{
                        color: "#ef4444",
                        cursor: deletingId === p.product_id ? "wait" : "pointer",
                        fontSize: "16px",
                        opacity: deletingId === p.product_id ? 0.5 : 1,
                      }}
                      onClick={() => deletingId === null && handleDelete(p.product_id)}
                      title="Remove product"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </div>{/* end page-content-wrap */}

      {/* ADD PRODUCT MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>

            <div className="modal-header">
              <h2>Add New Product</h2>
              <button className="modal-close" onClick={closeModal} aria-label="Close">
                ✕
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">

                {formError && (
                  <p style={{ color: "#ef4444", fontSize: 13, margin: 0 }}>{formError}</p>
                )}

                {/* PRODUCT NAME */}
                <div>
                  <label>Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Steel Pipe 1 inch"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    autoFocus
                  />
                </div>

                {/* CATEGORY SELECT */}
                <div>
                  <label>Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ADD NEW CATEGORY */}
                <div>
                  <label>Add New Category</label>
                  <div className="add-category-row">
                    <input
                      type="text"
                      placeholder="e.g. Fasteners"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="add-cat-btn"
                      onClick={handleAddCategory}
                    >
                      + Add
                    </button>
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? "Saving…" : "Save Product"}
                </button>
                <button type="button" className="cancel-btn" onClick={closeModal}>
                  Cancel
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}

export default ProductTable;
