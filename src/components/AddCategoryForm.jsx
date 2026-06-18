import { useState } from "react";
import {
  FaTag, FaShoppingBag, FaLink, FaBolt, FaWrench,
  FaRulerCombined, FaPaintBrush, FaThumbtack, FaPlug,
  FaBox, FaTools, FaCog, FaStar, FaLeaf, FaFire,
  FaTimes, FaCheck,
} from "react-icons/fa";

/* ── available icons ─────────────────────────────── */
const ICONS = [
  { key: "tag",     el: <FaTag /> },
  { key: "bag",     el: <FaShoppingBag /> },
  { key: "link",    el: <FaLink /> },
  { key: "bolt",    el: <FaBolt /> },
  { key: "wrench",  el: <FaWrench /> },
  { key: "ruler",   el: <FaRulerCombined /> },
  { key: "paint",   el: <FaPaintBrush /> },
  { key: "pin",     el: <FaThumbtack /> },
  { key: "plug",    el: <FaPlug /> },
  { key: "box",     el: <FaBox /> },
  { key: "tools",   el: <FaTools /> },
  { key: "cog",     el: <FaCog /> },
  { key: "star",    el: <FaStar /> },
  { key: "leaf",    el: <FaLeaf /> },
  { key: "fire",    el: <FaFire /> },
];

/* ── available accent colours ────────────────────── */
const COLORS = [
  { label: "Blue",   bg: "#eff6ff", color: "#2563eb" },
  { label: "Green",  bg: "#f0fdf4", color: "#16a34a" },
  { label: "Orange", bg: "#fff7ed", color: "#ea580c" },
  { label: "Purple", bg: "#fdf4ff", color: "#9333ea" },
  { label: "Sky",    bg: "#f0f9ff", color: "#0284c7" },
  { label: "Rose",   bg: "#fff1f2", color: "#e11d48" },
  { label: "Yellow", bg: "#fefce8", color: "#ca8a04" },
  { label: "Red",    bg: "#fff1f2", color: "#f97316" },
  { label: "Slate",  bg: "#f1f5f9", color: "#64748b" },
];

/**
 * AddCategoryForm
 *
 * Props:
 *   onAdd(category)  – called with { name, description, iconKey, bg, color }
 *   existingNames    – string[] used for duplicate check
 */
function AddCategoryForm({ onAdd, onClose, existingNames = [] }) {
  const [name,        setName]        = useState("");
  const [description, setDescription] = useState("");
  const [iconKey,     setIconKey]     = useState("tag");
  const [colorIdx,    setColorIdx]    = useState(0);
  const [error,       setError]       = useState("");
  const [submitted,   setSubmitted]   = useState(false);

  const selectedColor = COLORS[colorIdx];
  const selectedIcon  = ICONS.find((i) => i.key === iconKey) ?? ICONS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Category name is required.");
      return;
    }
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      setError("A category with that name already exists.");
      return;
    }

    onAdd({
      name:        trimmed,
      description: description.trim(),
      iconKey,
      bg:          selectedColor.bg,
      color:       selectedColor.color,
    });

    /* flash the tick, then reset */
    setSubmitted(true);
    setTimeout(() => {
      setName("");
      setDescription("");
      setIconKey("tag");
      setColorIdx(0);
      setError("");
      setSubmitted(false);
    }, 800);
  };

  return (
    <form className="cat-form-card" onSubmit={handleSubmit} noValidate>

      {/* ── HEADER ROW ── */}
      <div className="cat-form-header">
        <span className="cat-form-title">New Category</span>
        {onClose && (
          <button type="button" className="cat-form-close" onClick={onClose} aria-label="Close form">
            <FaTimes />
          </button>
        )}
      </div>

      {/* ── PREVIEW PILL ── */}
      <div className="cat-form-preview">
        <div
          className="cat-form-preview-icon"
          style={{ background: selectedColor.bg, color: selectedColor.color }}
        >
          {selectedIcon.el}
        </div>
        <span
          className="cat-form-preview-name"
          style={{ color: selectedColor.color }}
        >
          {name.trim() || "Category name"}
        </span>
        {description.trim() && (
          <span className="cat-form-preview-desc">{description.trim()}</span>
        )}
      </div>

      {/* ── NAME ── */}
      <div className="cat-form-field">
        <label className="cat-form-label">Name <span className="cat-form-required">*</span></label>
        <input
          className={`cat-form-input${error ? " cat-form-input--error" : ""}`}
          type="text"
          placeholder="e.g. Power Tools"
          value={name}
          onChange={(e) => { setName(e.target.value); setError(""); }}
          maxLength={40}
          autoComplete="off"
        />
        {error && <span className="cat-form-error">{error}</span>}
      </div>

      {/* ── DESCRIPTION (optional) ── */}
      <div className="cat-form-field">
        <label className="cat-form-label">Description <span className="cat-form-optional">(optional)</span></label>
        <input
          className="cat-form-input"
          type="text"
          placeholder="Short description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={80}
          autoComplete="off"
        />
      </div>

      {/* ── ICON PICKER ── */}
      <div className="cat-form-field">
        <label className="cat-form-label">Icon</label>
        <div className="cat-form-icon-grid">
          {ICONS.map((ic) => (
            <button
              key={ic.key}
              type="button"
              className={`cat-icon-btn${iconKey === ic.key ? " selected" : ""}`}
              style={
                iconKey === ic.key
                  ? { background: selectedColor.bg, color: selectedColor.color,
                      borderColor: selectedColor.color }
                  : {}
              }
              onClick={() => setIconKey(ic.key)}
              title={ic.key}
            >
              {ic.el}
            </button>
          ))}
        </div>
      </div>

      {/* ── COLOUR PICKER ── */}
      <div className="cat-form-field">
        <label className="cat-form-label">Colour</label>
        <div className="cat-form-color-row">
          {COLORS.map((c, i) => (
            <button
              key={c.label}
              type="button"
              className={`cat-color-dot${colorIdx === i ? " selected" : ""}`}
              style={{ background: c.color }}
              onClick={() => setColorIdx(i)}
              title={c.label}
              aria-label={c.label}
            >
              {colorIdx === i && <FaCheck style={{ fontSize: "9px", color: "white" }} />}
            </button>
          ))}
        </div>
      </div>

      {/* ── SUBMIT ── */}
      <button
        type="submit"
        className={`cat-form-submit${submitted ? " cat-form-submit--done" : ""}`}
      >
        {submitted ? <><FaCheck /> Added!</> : <><span style={{ fontSize: "16px" }}>+</span> Add Category</>}
      </button>

    </form>
  );
}

export default AddCategoryForm;
