import { apiFetch } from "./api";

/* ─── HARDWARE CATEGORIES ────────────────────────────────── */

export const getCategories = () => apiFetch("/hardware/categories");

export const addCategory = (category_name) =>
  apiFetch("/hardware/categories", {
    method: "POST",
    body: JSON.stringify({ category_name }),
  });

export const updateCategory = (category_id, category_name) =>
  apiFetch(`/hardware/categories/${category_id}`, {
    method: "PUT",
    body: JSON.stringify({ category_name }),
  });

export const deleteCategory = (category_id) =>
  apiFetch(`/hardware/categories/${category_id}`, { method: "DELETE" });
