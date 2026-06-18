import { useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";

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

function ProductTable({ showModalInitially = false, onModalClose }) {
  const { addActivity } = useActivity();
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(showModalInitially);

  const [form, setForm] = useState({ name: "", category: "" });
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [newCategory, setNewCategory] = useState("");

  const openModal = () => setShowModal(true);

  const closeModal = () => {
    setShowModal(false);
    setForm({ name: "", category: "" });
    setNewCategory("");
    if (onModalClose) onModalClose();
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (trimmed && !categories.includes(trimmed)) {
      setCategories([...categories, trimmed]);
      setForm({ ...form, category: trimmed });
    }
    setNewCategory("");
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category) return;

    const newProduct = {
      id:       Date.now(),
      name:     form.name.trim(),
      category: form.category,
      addedOn:  new Date().toLocaleDateString(),
    };
    setProducts([...products, newProduct]);
    addActivity({
      type:   "product",
      icon:   "📦",
      label:  "Product added",
      detail: `${newProduct.name} · ${newProduct.category}`,
    });
    closeModal();
  };

  const handleDelete = (id) => {
    const target = products.find((p) => p.id === id);
    setProducts(products.filter((p) => p.id !== id));
    if (target) {
      addActivity({
        type:   "product",
        icon:   "🗑️",
        label:  "Product removed",
        detail: target.name,
      });
    }
  };

  return (
    <>
      {/* PRODUCT TABLE */}
      <div className="product-table-wrap">
        <div className="product-table-header">
          <h3>📦 Products</h3>
          <button className="add-product-btn" onClick={openModal}>
            <FaPlus /> Add Product
          </button>
        </div>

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
            {products.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-table">
                  No products yet. Click "Add Product" to get started.
                </td>
              </tr>
            ) : (
              products.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td>{p.name}</td>
                  <td>
                    <span className="category-badge">{p.category}</span>
                  </td>
                  <td>{p.addedOn}</td>
                  <td>
                    <FaTimes
                      style={{ color: "#ef4444", cursor: "pointer", fontSize: "16px" }}
                      onClick={() => handleDelete(p.id)}
                      title="Remove product"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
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
                <button type="submit" className="save-btn">
                  Save Product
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
