import { apiFetch } from "./api";

/* ─── HARDWARE INVENTORY ─────────────────────────────────── */

export const getInventory = () => apiFetch("/hardware/inventory");

export const getInventoryDetail = (product_id, supplier_id) =>
  apiFetch(
    `/hardware/inventory/${product_id}${supplier_id ? `?supplier_id=${supplier_id}` : ""}`
  );

export const getLowStock = (threshold) =>
  apiFetch(`/hardware/inventory/low-stock${threshold ? `?threshold=${threshold}` : ""}`);

export const getAverageCost = () => apiFetch("/hardware/inventory/average-cost");

export const updateInventoryProduct = (product_id, data) =>
  apiFetch(`/hardware/inventory/product/${product_id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const updateInventoryLot = (lot_id, data) =>
  apiFetch(`/hardware/inventory/lot/${lot_id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteInventoryProduct = (product_id) =>
  apiFetch(`/hardware/inventory/product/${product_id}`, { method: "DELETE" });
