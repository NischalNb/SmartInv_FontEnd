import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaTrash } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/Notifications.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";
import { useNotifications } from "../context/NotificationContext";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../services/api";

/** Turns an ISO timestamp into a short relative label like "5m ago". */
function timeAgo(isoString) {
  if (!isoString) return "";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString();
}

function Notifications() {
  const navigate = useNavigate();
  const { clearUnread, decrementUnread } = useNotifications();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchNotifications();
      setNotifications(res?.data || []);
    } catch (e) {
      setError(e.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    const previous = notifications;
    setNotifications((list) =>
      list.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
    );
    clearUnread();
    try {
      await markAllNotificationsRead();
    } catch (e) {
      setNotifications(previous);
      setError(e.message || "Failed to mark all as read");
    }
  };

  const handleItemClick = async (n) => {
    if (n.read_at) return;
    setNotifications((list) =>
      list.map((item) =>
        item.notification_id === n.notification_id
          ? { ...item, read_at: new Date().toISOString() }
          : item
      )
    );
    decrementUnread();
    try {
      await markNotificationRead(n.notification_id);
    } catch (e) {
      setError(e.message || "Failed to mark as read");
      load();
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    const previous = notifications;
    setNotifications((list) => list.filter((n) => n.notification_id !== id));
    try {
      await deleteNotification(id);
    } catch (e2) {
      setNotifications(previous);
      setError(e2.message || "Failed to delete notification");
    }
  };

  return (
    <>
      <Sidebar />
      <div className="notif-page with-sidebar">

        {/* HEADER */}
        <div className="notif-header">
        <button className="notif-back" onClick={() => navigate(-1)} aria-label="Go back">
          <FaArrowLeft />
        </button>
        <h1 className="notif-header-title">Notifications</h1>
        <div className="notif-header-spacer" />
      </div>

      {/* SUBHEADER */}
      <div className="notif-subheader">
        <span className="notif-unread">{unreadCount} Unread</span>
        <button className="notif-mark-all" onClick={markAllRead} disabled={unreadCount === 0}>
          Mark all as read
        </button>
      </div>

      {error && (
        <div className="notif-empty" style={{ color: "#b91c1c", padding: "0 20px 12px" }}>
          {error}
        </div>
      )}

      {/* CONTENT */}
      {loading ? (
        <div className="notif-empty">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="notif-empty">No notifications</div>
      ) : (
        <div style={{ padding: "0 0 100px" }}>
          {notifications.map((n) => (
            <div
              className="notif-item"
              key={n.notification_id}
              onClick={() => handleItemClick(n)}
              style={{ cursor: n.read_at ? "default" : "pointer" }}
            >
              <div className={`notif-dot${n.read_at ? " read" : ""}`} />
              <div className="notif-item-text">
                <p>{n.title ? `${n.title} — ${n.message}` : n.message}</p>
                <span>{timeAgo(n.created_at)}</span>
              </div>
              <button
                className="notif-delete"
                onClick={(e) => handleDelete(e, n.notification_id)}
                aria-label="Delete notification"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>
      )}

      </div>
    </>
  );
}

export default Notifications;