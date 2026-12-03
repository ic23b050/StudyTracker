import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

let lastSessionId = 0;
let currentSession = { token: null, id: lastSessionId };
const requestSessions = new WeakMap();

export function getAuthSession() {
  const token = localStorage.getItem("token") ?? null;
  if (currentSession.token !== token) {
    currentSession = { token, id: ++lastSessionId };
  }
  return currentSession;
}

export function replaceAuthSession(token) {
  if (token === null) {
    localStorage.removeItem("token");
  } else {
    localStorage.setItem("token", token);
  }
  // A new login is a new session even if the server returns the same JWT.
  currentSession = { token, id: ++lastSessionId };
  return currentSession;
}

API.interceptors.request.use(
  (config) => {
    const session = getAuthSession();
    if (session.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
      requestSessions.set(config, session);
    }
    return config;
  },
  undefined,
  // Capture the session before a later login or logout can change storage.
  { synchronous: true },
);

let onSessionExpired = null;

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
  return () => {
    if (onSessionExpired === handler) onSessionExpired = null;
  };
}

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const path = error.config?.url?.split(/[?#]/, 1)[0];
    const isCredentialRequest = path === "/auth/login" || path === "/auth/register";
    if (
      error.response?.status === 401 &&
      !isCredentialRequest &&
      onSessionExpired &&
      requestSessions.get(error.config) === getAuthSession()
    ) {
      onSessionExpired();
    }
    return Promise.reject(error);
  },
);

export default API;
