import { useState } from "react";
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

/* Icon + color map per category name (used for DEFAULT_CATEGORIES) */
const ICON_MAP = {
  tag:    <FaTag />,
  bag:    <FaShoppingBag />,
  link:   <FaLink />,
  bolt:   <FaBolt />,
  wrench: <FaWrench />,
  ruler:  <FaRulerCombined />,
  paint:  <FaPaintBrush />,
  pin:    <FaThumbtack />,
  plug:   <FaPlug />,
  box:    <FaBox />,
  tools:  <FaTools />,
  cog:    <FaCog />,
  star:   <FaStar />,
  leaf:   <FaLeaf />,
  fire:   <FaFire />,
};

const CATEGORY_META = {
  "Bag":             { iconKey: "bag",    bg: "#eff6ff", color: "#2563eb" },
  "Bag Fastener":    { iconKey: "link",   bg: "#f0fdf4", color: "#16a34a" },
  "General":         { iconKey: "tag",    bg: "#fff7ed", color: "#ea580c" },
  "Hand Tools":      { iconKey: "wrench", bg: "#fdf4ff", color: "#9333ea" },
  "Measuring Tools": { iconKey: "ruler",  bg: "#eff6ff", color: "#0284c7" },
  "Paint":           { iconKey: "paint",  bg: "#fff1f2", color: "#e11d48" },
  "Pin":             { iconKey: "pin",    bg: "#fefce8", color: "#ca8a04" },
  "Power Tools":     { iconKey: "bolt",   bg: "#fff7ed", color: "#f97316" },
};

const DEFAULT_META = { iconKey: "tag", bg: "#f1f5f9", color: "#64748b" };

/* Returns { icon (element), bg, color } ready for rendering */
const getMeta = (cat) => {
  const m = cat.iconKey
    ? { iconKey: cat.iconKey, bg: cat.bg, color: cat.color }
    : (CATEGORY_META[cat.name] || DEFAULT_META);
  return { icon: ICON_MAP[m.iconKey] ?? <FaTag />, bg: m.bg, color: m.color };
};

const DEFAULT_CATEGORIES = [
  "Bag", "Bag Fastener", "General", "Hand Tools",
  "Measuring Tools", "Paint", "Pin", "Power Tools",
].map((name, i) => ({ id: i + 1, name }));

function Categories() {
  const { wrapRef, navigateWithTransition } = usePageTransition();
  const { addActivity } = useActivity();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [editingId,  setEditingId]  = useState(null);
  const [editName,   setEditName]   = useState("");
  const [showForm,   setShowForm]   = useState(false);

  /* ADD — called by AddCategoryForm with { name, description, iconKey, bg, color } */
  const handleAdd = (data) => {
    if (categories.find(c => c.name.toLowerCase() === data.name.toLowerCase())) return;
    setCategories([...categories, { id: Date.now(), ...data }]);
    addActivity({
      type:   "category",
      icon:   "🗂️",
      label:  "Category added",
      detail: data.name,
    });
    /* close the form after a successful add (form flashes "Added!" first) */
    setTimeout(() => setShowForm(false), 900);
  };

  /* DELETE */
  const handleDelete = (id) => {
    const target = categories.find(c => c.id === id);
    setCategories(categories.filter(c => c.id !== id));
    if (target) {
      addActivity({
        type:   "category",
        icon:   "🗑️",
        label:  "Category removed",
        detail: target.name,
      });
    }
  };

  /* START EDIT */
  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  /* SAVE EDIT */
  const saveEdit = (id) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    setCategories(categories.map(c => c.id === id ? { ...c, name: trimmed } : c));
    setEditingId(null);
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

      {/* ADD FORM — slides down when showForm is true */}
      <div className={`cat-form-wrapper${showForm ? " cat-form-wrapper--open" : ""}`}>
        <AddCategoryForm
          onAdd={handleAdd}
          onClose={() => setShowForm(false)}
          existingNames={categories.map(c => c.name)}
        />
      </div>

      {/* LIST */}
      <div className="categories-list">
        {categories.map((cat) => {
          const meta = getMeta(cat);
          const isEditing = editingId === cat.id;

          return (
            <div className="category-row" key={cat.id}>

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
                  onKeyDown={(e) => e.key === "Enter" && saveEdit(cat.id)}
                  autoFocus
                />
              ) : (
                <span className="category-name">{cat.name}</span>
              )}

              {/* ACTIONS */}
              <div className="category-actions">
                {isEditing ? (
                  <button
                    className="cat-save-btn"
                    type="button"
                    onClick={() => saveEdit(cat.id)}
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
                  onClick={() => handleDelete(cat.id)}
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>

            </div>
          );
        })}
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
