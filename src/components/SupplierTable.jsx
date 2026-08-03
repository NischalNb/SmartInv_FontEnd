import { useEffect, useState } from "react";
import {
  FaAddressCard, FaCalendarAlt, FaTimes,
  FaPhone, FaEnvelope, FaMapMarkerAlt,
  FaEdit, FaCheck, FaTruck
} from "react-icons/fa";
import { useActivity } from "../context/ActivityContext";
import { getSuppliers, addSupplier, updateSupplier, deleteSupplier } from "../services/supplierService";

function SupplierTable() {
  const { addActivity } = useActivity();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [saving, setSaving]       = useState(false);

  const [editingId,      setEditingId]      = useState(null);
  const [editForm,       setEditForm]       = useState({});

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  useEffect(() => {
    getSuppliers()
      .then((res) => setSuppliers(res?.data || []))
      .catch((err) => setError(err.message || "Failed to load suppliers"))
      .finally(() => setLoading(false));
  }, []);

  /* ── FORM HANDLERS ── */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim()) {
      setError("Supplier name and phone are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await addSupplier({
        supplier_name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        address: form.address.trim() || undefined,
      });
      const created = res?.data;
      setSuppliers((prev) => [created, ...prev]);
      addActivity({
        type:   "supplier",
        icon:   "🚚",
        label:  "Supplier added",
        detail: created.supplier_name,
      });
      setForm({ name: "", phone: "", email: "", address: "" });
    } catch (err) {
      setError(err.message || "Failed to add supplier");
    } finally {
      setSaving(false);
    }
  };

  /* ── DELETE ── */
  const handleDelete = async (supplier_id) => {
    const target = suppliers.find((s) => s.supplier_id === supplier_id);
    try {
      await deleteSupplier(supplier_id);
      setSuppliers((prev) => prev.filter((s) => s.supplier_id !== supplier_id));
      if (target) {
        addActivity({
          type:   "supplier",
          icon:   "🗑️",
          label:  "Supplier removed",
          detail: target.supplier_name,
        });
      }
    } catch (err) {
      setError(err.message || "Cannot delete supplier — it may still be linked to stock records.");
    }
  };

  /* ── EDIT ── */
  const startEdit = (s) => {
    setEditingId(s.supplier_id);
    setEditForm({
      supplier_name: s.supplier_name,
      phone: s.phone || "",
      email: s.email || "",
      address: s.address || "",
    });
  };

  const saveEdit = async (supplier_id) => {
    if (!editForm.supplier_name.trim()) return;
    try {
      const res = await updateSupplier(supplier_id, editForm);
      const updated = res?.data;
      setSuppliers((prev) => prev.map((s) => (s.supplier_id === supplier_id ? updated : s)));
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Failed to update supplier");
    }
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  return (
    <>
      {/* ── ADD FORM ── */}
      <form className="supplier-form-card" onSubmit={handleSave}>

        {error && (
          <p style={{ color: "#ef4444", fontSize: 13, margin: "0 0 8px" }}>{error}</p>
        )}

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

        <button type="submit" className="supplier-save-btn" disabled={saving}>
          {saving ? "Saving…" : "Save Supplier"}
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

        {loading ? (
          <p className="supplier-empty">Loading suppliers…</p>
        ) : suppliers.length === 0 ? (
          <p className="supplier-empty">No suppliers added yet.</p>
        ) : (
          <div className="supplier-list">
            {suppliers.map((s) => {
              const isEditing = editingId === s.supplier_id;
              return (
                <div className="supplier-card" key={s.supplier_id}>

                  {/* AVATAR */}
                  <div className="supplier-avatar">
                    {s.supplier_name.charAt(0).toUpperCase()}
                  </div>

                  {/* INFO / EDIT FORM */}
                  <div className="supplier-info">
                    {isEditing ? (
                      <>
                        <input
                          className="supplier-input"
                          style={{ marginBottom: "6px", padding: "8px 12px" }}
                          name="supplier_name"
                          value={editForm.supplier_name}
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
                          style={{ padding: "8px 12px" }}
                          name="address"
                          value={editForm.address}
                          onChange={handleEditChange}
                          placeholder="Address"
                        />
                      </>
                    ) : (
                      <>
                        <p className="supplier-info-name">{s.supplier_name}</p>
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
                        {s.created_at && (
                          <div className="supplier-date-badge">
                            <FaCalendarAlt />
                            Joined: {new Date(s.created_at).toLocaleDateString()}
                          </div>
                        )}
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
                        onClick={() => saveEdit(s.supplier_id)}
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
                      onClick={() => handleDelete(s.supplier_id)}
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
