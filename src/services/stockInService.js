import { apiFetch } from "./api";

/* ─── HARDWARE STOCK IN ──────────────────────────────────── */

export const addStockIn = ({ product_id, supplier_id, cp, sp, qty, notes }) =>
  apiFetch("/hardware/stock-in", {
    method: "POST",
    body: JSON.stringify({ product_id, supplier_id, cp, sp, qty, notes }),
  });
