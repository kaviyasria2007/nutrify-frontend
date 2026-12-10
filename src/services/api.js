import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 12000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nutrify_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const rawData = error?.response?.data;
    const msg = typeof rawData === "string" ? rawData : rawData?.message || "";
    const reqUrl = error?.config?.url || "";

    // Clear expired/invalid JWT sessions on protected endpoints (exclude /login and admin-only role denials)
    const isAuthEndpoint = reqUrl.includes("/login") || reqUrl.includes("/register");
    const isAdminOnlyMessage = msg.toLowerCase().includes("only admins");
    if (status === 401 && !isAuthEndpoint && !isAdminOnlyMessage) {
      localStorage.removeItem("nutrify_token");
      localStorage.removeItem("nutrify_user");
      window.dispatchEvent(new CustomEvent("nutrify:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please check your connection and try again.";
  }
  if (!error.response && (error.code === "ERR_NETWORK" || error.message === "Network Error")) {
    return `Unable to reach the NutriFy server (${API_BASE_URL}). Please make sure the backend is running.`;
  }
  const data = error.response?.data;
  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }
  if (data && typeof data === "object" && data.message) {
    return data.message;
  }
  return error.message || "Something went wrong. Please try again.";
}

export default api;
