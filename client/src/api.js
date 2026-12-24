import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });

// Send the JWT with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("agritech_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, log out and go to the login page
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/auth/login")) {
      localStorage.removeItem("agritech_token");
      localStorage.removeItem("agritech_user");
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

/** Readable error message from an axios error. */
export const errMsg = (err) => err.response?.data?.message || err.message || "Something went wrong";

export default api;
