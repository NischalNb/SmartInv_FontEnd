import { apiFetch } from "./api";

/* ─── HARDWARE PRODUCTS ──────────────────────────────────── */

export const getProducts = () => apiFetch("/hardware/products");

export const getProduct = (product_id) =>
  apiFetch(`/hardware/products/${product_id}`);

export const addProduct = ({ product_name, category_id }) =>
  apiFetch("/hardware/products", {
    method: "POST",
    body: JSON.stringify({ product_name, category_id }),
  });

export const updateProduct = (product_id, data) =>
  apiFetch(`/hardware/products/${product_id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteProduct = (product_id) =>
  apiFetch(`/hardware/products/${product_id}`, { method: "DELETE" });
