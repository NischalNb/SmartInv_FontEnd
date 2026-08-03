import { createContext, useContext, useState, useCallback } from "react";

const ActivityContext = createContext(null);

const STORAGE_KEY = "smartinven_activities";
const MAX_ITEMS   = 50;

/* Maps the backend's activity `type` (hardwareActivityService.js) to the
   frontend's local type/icon vocabulary used by ActivityFeed's TYPE_COLOR map. */
const SERVER_TYPE_MAP = {
  PRODUCT_CREATED: { type: "product",   icon: "📦" },
  STOCK_IN:        { type: "stock_in",  icon: "📥" },
  STOCK_OUT:       { type: "stock_out", icon: "📤" },
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* quota exceeded — ignore */
  }
}

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(load);

  /**
   * addActivity({ type, label, detail, icon })
   *   type   – "product" | "supplier" | "category" | "stock_in" | "stock_out"
   *   label  – short action name, e.g. "Product added"
   *   detail – subject, e.g. "Steel Pipe 1 inch"
   *   icon   – emoji / symbol shown in the feed
   */
  const addActivity = useCallback((entry) => {
    setActivities((prev) => {
      const next = [
        {
          id:        Date.now(),
          timestamp: new Date().toISOString(),
          ...entry,
        },
        ...prev,
      ].slice(0, MAX_ITEMS);
      save(next);
      return next;
    });
  }, []);

  const clearActivities = useCallback(() => {
    setActivities([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const deleteActivity = useCallback((id) => {
    setActivities((prev) => {
      const next = prev.filter((a) => a.id !== id);
      save(next);
      return next;
    });
  }, []);

  const hydrateFromServer = useCallback((serverActivities = []) => {
    setActivities((prev) => {
      if (prev.length > 0 || serverActivities.length === 0) return prev;
      const mapped = serverActivities.map((a, i) => {
        const meta = SERVER_TYPE_MAP[a.type] || { type: "product", icon: "📦" };
        return {
          id: `srv-${i}-${a.created_at}`,
          timestamp: a.created_at,
          type: meta.type,
          icon: meta.icon,
          label: a.title,
          detail: a.message,
        };
      });
      save(mapped);
      return mapped;
    });
  }, []);

  return (
    <ActivityContext.Provider
      value={{ activities, addActivity, clearActivities, deleteActivity, hydrateFromServer }}
    >
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error("useActivity must be used inside <ActivityProvider>");
  return ctx;
}
