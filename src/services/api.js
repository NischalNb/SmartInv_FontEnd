const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

/** Reads the JWT saved at login time. */
export function getToken() {
  return localStorage.getItem("token");
}

/** Persists the JWT + owner profile returned by the backend on login/register. */
export function setSession({ token, owner } = {}) {
  if (token) localStorage.setItem("token", token);
  if (owner) localStorage.setItem("owner", JSON.stringify(owner));
}

/** Reads the owner profile saved at login time. */
export function getStoredOwner() {
  try {
    const raw = localStorage.getItem("owner");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Clears the saved session (used on logout / invalid token). */
export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("owner");
  sessionStorage.clear();
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* no JSON body */
  }

  if (!res.ok) {
    const message = body?.message || `API error: ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.error_code = body?.error_code;

    // Token expired or revoked — wipe session so PrivateRoute redirects to login
    if (res.status === 401) {
      clearSession();
    }

    throw error;
  }

  return body;
}

/* ─── NOTIFICATIONS ─────────────────────────────────────── */

export function fetchNotifications() {
  return apiFetch("/notifications");
}

export function markNotificationRead(id) {
  return apiFetch(`/notifications/${id}/read`, { method: "POST" });
}

export function markAllNotificationsRead() {
  return apiFetch("/notifications/mark-all-read", { method: "POST" });
}

export function deleteNotification(id) {
  return apiFetch(`/notifications/${id}`, { method: "DELETE" });
}