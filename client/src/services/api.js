import axios from "axios";

// Locally this talks to your own backend. When deployed, set VITE_API_URL
// (for example https://your-api.onrender.com/api) in the hosting dashboard.
const baseURL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

const api = axios.create({ baseURL });

// Attach the login token to every request automatically,
// so pages never need to pass headers themselves.
api.interceptors.request.use((config) => {
  try {
    const stored = JSON.parse(localStorage.getItem("skilldna_user"));
    if (stored?.token) {
      config.headers.Authorization = `Bearer ${stored.token}`;
    }
  } catch {
    /* ignore a corrupted value, the request just goes without a token */
  }
  return config;
});

// If the token is rejected (expired or invalid), clear it and go to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("skilldna_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;