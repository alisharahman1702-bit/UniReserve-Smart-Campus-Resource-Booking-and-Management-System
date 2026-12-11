import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, saveToken, clearToken, getToken } from "../utils/api";

// Simple auth store built on React Context (no Redux, as per the brief).
// It keeps the logged-in user in memory and the JWT in localStorage so the
// session survives a page refresh.
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we restore session

  // On first load, if a token is saved, ask the backend who we are. This
  // both restores the session and silently logs out if the token is stale.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    apiFetch("/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setUser(data.user);
        } else {
          clearToken();
        }
      })
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  // Called by Login / Register after a successful response.
  const login = (token, userData) => {
    saveToken(token);
    setUser(userData);
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
    isAdmin: user?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Small hook so pages can read the auth state with one line.
export const useAuth = () => useContext(AuthContext);

export default AuthProvider;
