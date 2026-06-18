import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell } from "react-icons/fa";

/* Returns { text, emoji } based on current hour */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5  && hour < 12) return { text: "Good Morning",   emoji: "🌤" };
  if (hour >= 12 && hour < 17) return { text: "Good Afternoon", emoji: "☀️" };
  if (hour >= 17 && hour < 21) return { text: "Good Evening",   emoji: "🌆" };
  return                               { text: "Good Night",     emoji: "🌙" };
}

function TopBar({ userName = "User", onBellClick }) {
  const navigate = useNavigate();

  /* Update greeting if the hour changes while the app is open */
  const [greeting, setGreeting] = useState(getGreeting);

  useEffect(() => {
    /* check every minute */
    const id = setInterval(() => setGreeting(getGreeting()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="db-topbar">
      <div>
        <p className="greeting">
          {greeting.text}, {greeting.emoji}
        </p>
        <h1 className="db-username">{userName}</h1>
      </div>

      <button
        className="db-bell-btn"
        onClick={onBellClick || (() => navigate("/notifications"))}
        aria-label="Notifications"
      >
        <FaBell />
      </button>
    </div>
  );
}

export default TopBar;
