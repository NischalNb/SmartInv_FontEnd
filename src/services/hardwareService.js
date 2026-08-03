import { apiFetch } from "./api";

/* ─── HARDWARE DASHBOARD ─────────────────────────────────── */

/** Lifetime totals: { total_items, total_stock_in, total_stock_out } */
export const getDashboardSummary = () => apiFetch("/hardware/dashboard/summary");

/**
 * Profit & loss for a date range (YYYY-MM-DD).
 * Returns: { total_sales_amount, total_discount_amount, effective_sales_amount,
 *            total_cost_amount, total_paid_amount, profit_or_loss_amount, status }
 */
export const getProfitLoss = (start_date, end_date) =>
  apiFetch(`/hardware/profit-loss?start_date=${start_date}&end_date=${end_date}`);

/** Recent activity feed: { activities: [{ type, created_at, title, message, ref }] } */
export const getRecentActivities = (limit = 6) =>
  apiFetch(`/hardware/activities?limit=${limit}`);

export const getTopSellingProducts = (date) =>
  apiFetch(`/hardware/top-selling-products?start_date=${date}`);

/**
 * Stock-outs with pending/partial credit remaining.
 * Returns: [{ stockout_id, customer_name, customer_phn_number, customer_address,
 *             total_amount, discount, effective_total, total_paid_amount,
 *             amount_to_pay, payment_status, created_at, items: [...] }]
 */
export const getCredits = () => apiFetch("/stock-out/credit");