import { useState } from "react";
import {
  FaAddressCard, FaCalendarAlt, FaTimes,
  FaPhone, FaEnvelope, FaMapMarkerAlt,
  FaEdit, FaCheck, FaTruck
} from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";

function SupplierTable() {
  const { addActivity } = useActivity();
  const [suppliers,      setSuppliers]      = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editingId,      setEditingId]      = useState(null);
  const [editForm,       setEditForm]       = useState({});

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    joinedDate: new Date().toISOString().split("T")[0],
  });

  /* ── FORM HANDLERS ── */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const newSupplier = { ...form, id: Date.now() };
    setSuppliers([newSupplier, ...suppliers]);
    addActivity({
      type:   "supplier",
      icon:   "🚚",
      label:  "Supplier added",
      detail: form.name.trim(),
    });
    setForm({
      name: "", phone: "", email: "", address: "",
      joinedDate: new Date().toISOString().split("T")[0],
    });
    setShowDatePicker(false);
  };

  /* ── DELETE ── */
  const handleDelete = (id) => {
    const target = suppliers.find((s) => s.id === id);
    setSuppliers(suppliers.filter((s) => s.id !== id));
    if (target) {
      addActivity({
        type:   "supplier",
        icon:   "🗑️",
        label:  "Supplier removed",
        detail: target.name,
      });
    }
  };

  /* ── EDIT ── */
  const startEdit = (s) => {
    setEditingId(s.id);
    setEditForm({ ...s });
  };

  const saveEdit = (id) => {
    if (!editForm.name.trim()) return;
    setSuppliers(suppliers.map((s) => s.id === id ? { ...editForm } : s));
    setEditingId(null);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  return (
    <>
      {/* ── ADD FORM ── */}
      <form className="supplier-form-card" onSubmit={handleSave}>

        <div className="supplier-input-group">
          <input
            className="supplier-input"
            type="text"
            name="name"
            placeholder="Supplier Name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="supplier-input-group">
          <input
            className="supplier-input"
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
          />
          <FaAddressCard className="supplier-input-icon" />
        </div>

        <div className="supplier-input-group">
          <input
            className="supplier-input"
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="supplier-input-group">
          <textarea
            className="supplier-input supplier-textarea"
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
          />
        </div>

        <div
          className="supplier-date-row"
          onClick={() => setShowDatePicker(!showDatePicker)}
        >
          <span className="supplier-date-label">Joined Date</span>
          <div className="supplier-date-value">
            <span>{form.joinedDate}</span>
            <FaCalendarAlt />
          </div>
        </div>

        {showDatePicker && (
          <div className="supplier-input-group">
            <input
              type="date"
              className="supplier-input"
              value={form.joinedDate}
              onChange={(e) => {
                setForm({ ...form, joinedDate: e.target.value });
                setShowDatePicker(false);
              }}
              autoFocus
            />
          </div>
        )}

        <button type="submit" className="supplier-save-btn">
          Save Supplier
        </button>

      </form>

      {/* ── SUPPLIER TABLE ── */}
      <div className="supplier-table-wrap">
        <div className="supplier-table-header">
          <FaTruck style={{ marginRight: "8px" }} />
          Suppliers
          <span className="supplier-count-badge">
            {suppliers.length}
          </span>
        </div>

        {suppliers.length === 0 ? (
          <p className="supplier-empty">No suppliers added yet.</p>
        ) : (
          <div className="supplier-list">
            {suppliers.map((s) => {
              const isEditing = editingId === s.id;
              return (
                <div className="supplier-card" key={s.id}>

                  {/* AVATAR */}
                  <div className="supplier-avatar">
                    {s.name.charAt(0).toUpperCase()}
                  </div>

                  {/* INFO / EDIT FORM */}
                  <div className="supplier-info">
                    {isEditing ? (
                      <>
                        <input
                          className="supplier-input"
                          style={{ marginBottom: "6px", padding: "8px 12px" }}
                          name="name"
                          value={editForm.name}
                          onChange={handleEditChange}
                          placeholder="Name"
                        />
                        <input
                          className="supplier-input"
                          style={{ marginBottom: "6px", padding: "8px 12px" }}
                          name="phone"
                          value={editForm.phone}
                          onChange={handleEditChange}
                          placeholder="Phone"
                        />
                        <input
                          className="supplier-input"
                          style={{ marginBottom: "6px", padding: "8px 12px" }}
                          name="email"
                          value={editForm.email}
                          onChange={handleEditChange}
                          placeholder="Email"
                        />
                        <input
                          className="supplier-input"
                          style={{ marginBottom: "6px", padding: "8px 12px" }}
                          name="address"
                          value={editForm.address}
                          onChange={handleEditChange}
                          placeholder="Address"
                        />
                        <input
                          className="supplier-input"
                          style={{ padding: "8px 12px" }}
                          type="date"
                          name="joinedDate"
                          value={editForm.joinedDate}
                          onChange={handleEditChange}
                        />
                      </>
                    ) : (
                      <>
                        <p className="supplier-info-name">{s.name}</p>
                        {s.phone && (
                          <div className="supplier-detail-row">
                            <FaPhone /><span>{s.phone}</span>
                          </div>
                        )}
                        {s.email && (
                          <div className="supplier-detail-row">
                            <FaEnvelope /><span>{s.email}</span>
                          </div>
                        )}
                        {s.address && (
                          <div className="supplier-detail-row">
                            <FaMapMarkerAlt /><span>{s.address}</span>
                          </div>
                        )}
                        <div className="supplier-date-badge">
                          <FaCalendarAlt />
                          Joined: {s.joinedDate}
                        </div>
                      </>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div style={{ display:"flex", flexDirection:"column", gap:"8px", flexShrink:0 }}>
                    {isEditing ? (
                      <button
                        className="supplier-delete"
                        style={{ color: "#16a34a" }}
                        type="button"
                        onClick={() => saveEdit(s.id)}
                        title="Save changes"
                      >
                        <FaCheck />
                      </button>
                    ) : (
                      <button
                        className="supplier-delete"
                        style={{ color: "#2563eb" }}
                        type="button"
                        onClick={() => startEdit(s)}
                        title="Edit supplier"
                      >
                        <FaEdit />
                      </button>
                    )}
                    <button
                      className="supplier-delete"
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      title="Remove supplier"
                    >
                      <FaTimes />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default SupplierTable;
