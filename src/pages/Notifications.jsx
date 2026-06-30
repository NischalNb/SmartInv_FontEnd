import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "../css/Dashboard.css";
import "../css/layout.css";
import "../css/Notifications.css";
import "../css/Sidebar.css";
import Sidebar from "../components/Sidebar";

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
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
        <button className="notif-mark-all" onClick={markAllRead}>
          Mark all as read
        </button>
      </div>

      {/* CONTENT */}
      {notifications.length === 0 ? (
        <div className="notif-empty">No notifications</div>
      ) : (
        <div style={{ padding: "0 0 100px" }}>
          {notifications.map((n) => (
            <div className="notif-item" key={n.id}>
              <div className={`notif-dot${n.read ? " read" : ""}`} />
              <div className="notif-item-text">
                <p>{n.message}</p>
                <span>{n.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      </div>
    </>
  );
}

export default Notifications;
