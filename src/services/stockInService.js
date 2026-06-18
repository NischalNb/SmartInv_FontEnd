import { apiFetch } from "./api";

export const getStockIn = () => apiFetch("/stock-in");
export const addStockIn = (data) => apiFetch("/stock-in", { method: "POST", body: JSON.stringify(data) });
