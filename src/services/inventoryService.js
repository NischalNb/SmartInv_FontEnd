import { apiFetch } from "./api";

export const getInventory = () => apiFetch("/inventory");
