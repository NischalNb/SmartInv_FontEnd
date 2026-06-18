import { apiFetch } from "./api";

export const getSuppliers = () => apiFetch("/suppliers");
export const addSupplier = (data) => apiFetch("/suppliers", { method: "POST", body: JSON.stringify(data) });
export const updateSupplier = (id, data) => apiFetch(`/suppliers/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteSupplier = (id) => apiFetch(`/suppliers/${id}`, { method: "DELETE" });
