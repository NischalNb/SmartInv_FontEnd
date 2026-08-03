import { useEffect, useState } from "react";
import {
  FaArrowLeft, FaEdit, FaTrash, FaCheck, FaPlus,
  FaShoppingBag, FaLink, FaBolt, FaWrench,
  FaRulerCombined, FaPaintBrush, FaThumbtack,
  FaPlug, FaTag, FaBox, FaTools, FaCog,
  FaStar, FaLeaf, FaFire,
} from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/MainLayout.css";
import "../css/Categories.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import AddCategoryForm from "../components/AddCategoryForm";
import { usePageTransition } from "../hooks/usePageTransition";
import { useActivity } from "../context/ActivityContext";
import { getCategories, addCategory, updateCategory, deleteCategory } from "../services/categoryService";

/* Icon + color map (cosmetic only — the backend only stores category_name,
   so look & feel is derived deterministically from the name/id). */
const ICON_MAP = {
  tag: <FaTag />, bag: <FaShoppingBag />, link: <FaLink />, bolt: <FaBolt />,
  wrench: <FaWrench />, ruler: <FaRulerCombined />, paint: <FaPaintBrush />,
  pin: <FaThumbtack />, plug: <FaPlug />, box: <FaBox />, tools: <FaTools />,
  cog: <FaCog />, star: <FaStar />, leaf: <FaLeaf />, fire: <FaFire />,
};
const ICON_KEYS = Object.keys(ICON_MAP);
const COLOR_PALETTE = [
  { bg: "#eff6ff", color: "#2563eb" },
  { bg: "#f0fdf4", color: "#16a34a" },
  { bg: "#fff7ed", color: "#ea580c" },
  { bg: "#fdf4ff", color: "#9333ea" },
  { bg: "#f0f9ff", color: "#0284c7" },
  { bg: "#fff1f2", color: "#e11d48" },
  { bg: "#fefce8", color: "#ca8a04" },
];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/* Deterministic cosmetic meta so the same category always looks the same,
   without needing extra backend fields. */
function getMeta(cat) {
  const h = hashString(String(cat.category_id ?? cat.category_name));
  const iconKey = ICON_KEYS[h % ICON_KEYS.length];
  const palette = COLOR_PALETTE[h % COLOR_PALETTE.length];
  return { icon: ICON_MAP[iconKey], bg: palette.bg, color: palette.color };
}

function Categories() {
  const { wrapRef, navigateWithTransition } = usePageTransition();
  const { addActivity } = useActivity();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  const [editingId,  setEditingId]  = useState(null);
  const [editName,   setEditName]   = useState("");
  const [showForm,   setShowForm]   = useState(false);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res?.data || []))
      .catch((err) => setError(err.message || "Failed to load categories"))
      .finally(() => setLoading(false));
  }, []);

  /* ADD — called by AddCategoryForm with { name } */
  const handleAdd = async (data) => {
    if (categories.find((c) => c.category_name.toLowerCase() === data.name.toLowerCase())) return;
    try {
      const res = await addCategory(data.name);
      const created = res?.data;
      setCategories((prev) => [...prev, created]);
      addActivity({
        type:   "category",
        icon:   "🗂️",
        label:  "Category added",
        detail: created.category_name,
      });
      setTimeout(() => setShowForm(false), 900);
    } catch (err) {
      setError(err.message || "Failed to add category");
    }
  };

  /* DELETE */
  const handleDelete = async (category_id) => {
    const target = categories.find((c) => c.category_id === category_id);
    try {
      await deleteCategory(category_id);
      setCategories((prev) => prev.filter((c) => c.category_id !== category_id));
      if (target) {
        addActivity({
          type:   "category",
          icon:   "🗑️",
          label:  "Category removed",
          detail: target.category_name,
        });
      }
    } catch (err) {
      setError(err.message || "Cannot delete category — it may still be linked to products.");
    }
  };

  /* START EDIT */
  const startEdit = (cat) => {
    setEditingId(cat.category_id);
    setEditName(cat.category_name);
  };

  /* SAVE EDIT */
  const saveEdit = async (category_id) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    try {
      const res = await updateCategory(category_id, trimmed);
      const updated = res?.data;
      setCategories((prev) => prev.map((c) => (c.category_id === category_id ? updated : c)));
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Failed to update category");
    }
  };

  return (
    <>
      <Sidebar />

      <div className="categories-page with-sidebar" ref={wrapRef}>
      <TopBar userName="Nischal Baral" />

      {/* HEADER */}
      <div className="categories-header">
        <button className="categories-back-btn" onClick={() => navigateWithTransition("/dashboard")}>
          <FaArrowLeft />
        </button>
        <h1 className="categories-title">Categories</h1>
        <button
          className="categories-add-trigger"
          onClick={() => setShowForm((v) => !v)}
          aria-expanded={showForm}
          title={showForm ? "Close form" : "Add category"}
        >
          <FaPlus className={showForm ? "add-trigger-icon rotated" : "add-trigger-icon"} />
        </button>
      </div>

      {error && (
        <p style={{ color: "#ef4444", fontSize: 13, margin: "0 16px 8px" }}>{error}</p>
      )}

      {/* ADD FORM — slides down when showForm is true */}
      <div className={`cat-form-wrapper${showForm ? " cat-form-wrapper--open" : ""}`}>
        <AddCategoryForm
          onAdd={handleAdd}
          onClose={() => setShowForm(false)}
          existingNames={categories.map((c) => c.category_name)}
        />
      </div>

      {/* LIST */}
      <div className="categories-list">
        {loading ? (
          <p style={{ padding: "0 16px", color: "#64748b" }}>Loading categories…</p>
        ) : categories.length === 0 ? (
          <p style={{ padding: "0 16px", color: "#64748b" }}>No categories yet. Add one to get started.</p>
        ) : (
          categories.map((cat) => {
            const meta = getMeta(cat);
            const isEditing = editingId === cat.category_id;

            return (
              <div className="category-row" key={cat.category_id}>

                {/* ICON */}
                <div
                  className="category-icon-wrap"
                  style={{ background: meta.bg, color: meta.color }}
                >
                  {meta.icon}
                </div>

                {/* NAME / EDIT INPUT */}
                {isEditing ? (
                  <input
                    className="category-name-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(cat.category_id)}
                    autoFocus
                  />
                ) : (
                  <span className="category-name">{cat.category_name}</span>
                )}

                {/* ACTIONS */}
                <div className="category-actions">
                  {isEditing ? (
                    <button
                      className="cat-save-btn"
                      type="button"
                      onClick={() => saveEdit(cat.category_id)}
                      title="Save"
                    >
                      <FaCheck />
                    </button>
                  ) : (
                    <button
                      className="cat-edit-btn"
                      type="button"
                      onClick={() => startEdit(cat)}
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                  )}
                  <button
                    className="cat-delete-btn"
                    type="button"
                    onClick={() => handleDelete(cat.category_id)}
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* FAB — matches Dashboard style */}
      <button
        className="snap-fab"
        onClick={() => setShowForm((v) => !v)}
        title="Add category"
      >
        <FaPlus />
      </button>

      </div>
    </>
  );
}

export default Categories;
