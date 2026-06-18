import { apiFetch } from "./api";

export const getStockOut = () => apiFetch("/stock-out");
export const addStockOut = (data) => apiFetch("/stock-out", { method: "POST", body: JSON.stringify(data) });
