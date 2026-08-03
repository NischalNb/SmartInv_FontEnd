import { apiFetch } from "./api";

/* ─── HARDWARE STOCK OUT ─────────────────────────────────── */

export const getStockOutList = () => apiFetch("/hardware/stock-out");

export const getStockOutById = (stockout_id) =>
  apiFetch(`/hardware/stock-out/${stockout_id}`);

/**
 * items: [{ product_id, lot_id, qty, sp, note? }]
 */
export const addStockOut = ({
  customer_name,
  customer_phn_number,
  customer_address,
  payment_status,
  paid_amount,
  discount_amount,
  note,
  items,
}) =>
  apiFetch("/hardware/stock-out", {
    method: "POST",
    body: JSON.stringify({
      customer_name,
      customer_phn_number,
      customer_address,
      payment_status,
      paid_amount,
      discount_amount,
      note,
      items,
    }),
  });

export const addStockOutPayment = (stockout_id, amount) =>
  apiFetch(`/hardware/stock-out/${stockout_id}/payments`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
