import { createContext, useContext, useEffect, useState } from "react";
import { getToken, getStoredOwner, clearSession, setSession } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore session on first load (e.g. page refresh) if a token + owner
  // were previously saved by the login/register flow.
  useEffect(() => {
    const token = getToken();
    const owner = getStoredOwner();
    if (token && owner) setUser(owner);
    setReady(true);
  }, []);

  const login = (owner) => setUser(owner);

  const logout = () => {
    clearSession();
    setUser(null);
  };

  // Called after a successful profile edit — merges the updated fields into
  // the persisted session and refreshes the token if a new one was issued.
  const updateUser = (owner, token) => {
    // Always persist the updated owner. Only update the token if one was
    // returned (some backends re-issue a token, some don't).
    setSession({ owner, ...(token ? { token } : {}) });
    setUser((prev) => ({ ...prev, ...owner }));
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, isAuthenticated: !!user, ready }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
