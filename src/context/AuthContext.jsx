import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, registerRequest } from "../services/authService";

const AuthContext = createContext(null);

function decodePayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenUsable(token) {
  const payload = decodePayload(token);
  if (!payload || !(payload.id || payload._id)) return false;
  if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
    return false;
  }
  return true;
}

function buildUserFromToken(token, fallbackEmail = "", fallbackName = "") {
  const payload = decodePayload(token);
  if (!payload) return null;
  const email = payload.email || fallbackEmail || "";
  return {
    id: payload.id || payload._id || "",
    email,
    role: payload.role || "user",
    name: fallbackName || (email ? email.split("@")[0] : "Member")
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem("nutrify_token") || "";
    if (!saved || !isTokenUsable(saved)) {
      localStorage.removeItem("nutrify_token");
      localStorage.removeItem("nutrify_user");
      return "";
    }
    return saved;
  });

  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("nutrify_token") || "";
    if (!savedToken || !isTokenUsable(savedToken)) return null;
    try {
      const storedUser = JSON.parse(localStorage.getItem("nutrify_user") || "null");
      const tokenUser = buildUserFromToken(savedToken);
      if (!tokenUser) return null;
      return {
        ...tokenUser,
        ...(storedUser && storedUser.id === tokenUser.id ? storedUser : {}),
        id: tokenUser.id,
        role: tokenUser.role,
        email: tokenUser.email || storedUser?.email || ""
      };
    } catch {
      return buildUserFromToken(savedToken);
    }
  });

  const logout = useCallback(() => {
    localStorage.removeItem("nutrify_token");
    localStorage.removeItem("nutrify_user");
    setToken("");
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("nutrify:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("nutrify:unauthorized", handleUnauthorized);
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const response = await loginRequest(credentials);
    const receivedToken = response?.Token || response?.token;
    if (!receivedToken) {
      throw new Error(response?.message || "Invalid email or password.");
    }
    if (!isTokenUsable(receivedToken)) {
      throw new Error("Received an invalid authentication token from server.");
    }
    const nextUser = buildUserFromToken(receivedToken, credentials.email, response?.name);
    localStorage.setItem("nutrify_token", receivedToken);
    localStorage.setItem("nutrify_user", JSON.stringify(nextUser));

    setToken(receivedToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (details) => registerRequest(details), []);

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const value = useMemo(
    () => ({ token, user, isAdmin, login, register, logout, setUser }),
    [token, user, isAdmin, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
