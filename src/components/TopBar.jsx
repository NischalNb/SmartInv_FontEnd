import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

/* Returns { text, emoji } based on current hour */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5  && hour < 12) return { text: "Good Morning",   emoji: "🌤" };
  if (hour >= 12 && hour < 17) return { text: "Good Afternoon", emoji: "☀️" };
  if (hour >= 17 && hour < 21) return { text: "Good Evening",   emoji: "🌆" };
  return                               { text: "Good Night",     emoji: "🌙" };
}

function TopBar({ userName, onBellClick }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  const displayName = user?.full_name || userName || "User";

  const [greeting, setGreeting] = useState(getGreeting);

  useEffect(() => {
    const id = setInterval(() => setGreeting(getGreeting()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="db-topbar">
      <div>
        <p className="greeting">
          {greeting.text}, {greeting.emoji}
        </p>
        <h1 className="db-username">{displayName}</h1>
      </div>

      <button
        className="db-bell-btn"
        onClick={onBellClick || (() => navigate("/notifications"))}
        aria-label={`Notifications${unreadCount > 0 ? ` — ${unreadCount} unread` : ""}`}
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="db-bell-badge" aria-hidden="true">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default TopBar;
