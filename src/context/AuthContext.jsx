import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

function getSavedUser() {
  const savedUser = localStorage.getItem("user");
  if (!savedUser) return null;
  try {
    return JSON.parse(savedUser);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("access_token"),
  );
  const [user, setUser] = useState(getSavedUser);

  function clearSession() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  // Memeriksa validitas token ke GET /api/user setiap kali token berubah / saat reload
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    apiRequest("/user")
      .then((me) => {
        if (cancelled) return;
        localStorage.setItem("user", JSON.stringify(me));
        setUser(me);
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) {
          clearSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Sesi dihapus otomatis apabila backend membalas 401 Unauthenticated
  useEffect(() => {
    window.addEventListener("auth:expired", clearSession);
    return () => window.removeEventListener("auth:expired", clearSession);
  }, []);

  function login(accessToken, userData) {
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  }

  async function logout() {
    try {
      // Menghapus token Sanctum di database melalui POST /api/logout
      await apiRequest("/logout", { method: "POST" });
    } catch {
      // Sesi lokal tetap dihapus walaupun request logout gagal
    } finally {
      clearSession();
    }
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
