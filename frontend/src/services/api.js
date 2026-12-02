import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let onSessionExpired = null;

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const path = error.config?.url?.split(/[?#]/, 1)[0];
    const isCredentialRequest = path === "/auth/login" || path === "/auth/register";
    if (error.response?.status === 401 && !isCredentialRequest) {
      if (onSessionExpired) {
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  },
);

export default API;
