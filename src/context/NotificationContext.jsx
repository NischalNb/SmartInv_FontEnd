import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchNotifications } from "../services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext({ unreadCount: 0, refresh: () => {}, clearUnread: () => {}, decrementUnread: () => {} });

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchNotifications();
      const list = res?.data || [];
      setUnreadCount(list.filter((n) => !n.read_at).length);
    } catch {
      /* silently ignore — badge is best-effort */
    }
  }, [isAuthenticated]);

  /* Poll every 60 seconds while the user is logged in */
  useEffect(() => {
    if (!isAuthenticated) { setUnreadCount(0); return; }
    refresh();
    const id = setInterval(refresh, 60_000);
    return () => clearInterval(id);
  }, [isAuthenticated, refresh]);

  /** Called when all notifications are marked read */
  const clearUnread = () => setUnreadCount(0);

  /** Called when a single notification is marked read */
  const decrementUnread = () => setUnreadCount((n) => Math.max(0, n - 1));

  return (
    <NotificationContext.Provider value={{ unreadCount, refresh, clearUnread, decrementUnread }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
