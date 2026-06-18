import { apiFetch } from "./api";

export const getCategories = () => apiFetch("/categories");
export const addCategory = (data) => apiFetch("/categories", { method: "POST", body: JSON.stringify(data) });
export const deleteCategory = (id) => apiFetch(`/categories/${id}`, { method: "DELETE" });
