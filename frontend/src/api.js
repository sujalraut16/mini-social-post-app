import axios from "axios";

// In production, set VITE_API_URL to your Render address followed by /api
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

// Attach the login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired token sends the user back to login
api.interceptors.response.use((res) => res, (error) => {
  if (error.response?.status === 401 && localStorage.getItem("token")) {
    localStorage.clear();
    window.location.assign("/login");
  }
  return Promise.reject(error);
});

export const errorText = (e) => e.response?.data?.message || "Couldn't reach the server. Try again.";
export default api;
