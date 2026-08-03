import { apiFetch } from "./api";

/* ─── HARDWARE SUPPLIERS ─────────────────────────────────── */

export const getSuppliers = () => apiFetch("/hardware/suppliers");

export const getSupplier = (supplier_id) =>
  apiFetch(`/hardware/suppliers/${supplier_id}`);

export const addSupplier = ({ supplier_name, phone, email, address }) =>
  apiFetch("/hardware/suppliers", {
    method: "POST",
    body: JSON.stringify({ supplier_name, phone, email, address }),
  });

export const updateSupplier = (supplier_id, data) =>
  apiFetch(`/hardware/suppliers/${supplier_id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteSupplier = (supplier_id) =>
  apiFetch(`/hardware/suppliers/${supplier_id}`, { method: "DELETE" });
