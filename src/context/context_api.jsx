import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // ✅ Load user from localStorage (if not expired)
  useEffect(() => {
    const stored = localStorage.getItem("auth_user");
    if (stored) {
      const parsed = JSON.parse(stored);
      const now = new Date().getTime();

      if (parsed.expiry > now) {
        setUser(parsed.data);
      } else {
        // expired → clear
        logout();
      }
    }
  }, []);

  // ✅ Login function
  const login = (userData) => {
    const expiry = new Date().getTime() + 7 * 24 * 60 * 60 * 1000; // 7 days
    const record = { data: userData, expiry };

    localStorage.setItem("auth_user", JSON.stringify(record));
    setUser(userData);
  };

  // ✅ Logout function
  const logout = () => {
    localStorage.removeItem("auth_user");
    setUser(null);
  };

  // ✅ Auto logout when expired (active timer)
  useEffect(() => {
    if (!user) return;

    const stored = JSON.parse(localStorage.getItem("auth_user"));
    const remaining = stored.expiry - new Date().getTime();

    const timer = setTimeout(() => {
      logout();
      console.log("User auto logged out (expired).");
    }, remaining);

    return () => clearTimeout(timer);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => React.useContext(AuthContext);