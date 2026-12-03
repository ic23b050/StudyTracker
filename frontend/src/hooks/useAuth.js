import { useState } from "react";
import API from "../services/api.js";
import { useEffect } from "react";
import { setSessionExpiredHandler as setOnSessionExpiredHandler } from "../services/api.js";

export default function useAuth() {
  const [loginError, setLoginError] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userName, setUserName] = useState(null);

  const clearError = () => {
    setLoginError("");
    setRegistrationError("");
  };

  const handleLogin = async (username, password) => {
    try {
      const res = await API.post("/auth/login", {
        username,
        password,
      });

      localStorage.setItem("token", res.data);
      setToken(res.data);
      setLoginError("");
      return true;
    } catch (err) {
      if (err.response?.status === 429) {
        setLoginError("Too many login attempts. Please try again later.");
      } else if (err.response?.status === 401) {
        setLoginError("Login failed - Invalid username or password.");
      } else {
        setLoginError(
          "Login is temporarily unavailable. Please try again later.",
        );
      }
      return false;
    }
  };

  const handleRegistration = async (username, password) => {
    try {
      await API.post("/auth/register", {
        username,
        password,
      });

      setRegistrationError("");

      const loggedIn = await handleLogin(username, password);

      if (!loggedIn) {
        setRegistrationError(
          "Account created successfully. Automatic login failed. Please switch to Login and try again later.",
        );
      }
    } catch (err) {
      if (err.response?.status === 429) {
        setRegistrationError(
          "Too many registration attempts. Please try again later.",
        );
      } else if (err.response?.status === 409) {
        setRegistrationError("Username already exists");
      } else {
        setRegistrationError("Registration failed");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUserName(null);
  };

  const fetchUserName = async () => {
    try {
      const res = await API.get("/auth/me");
      setUserName(res.data);
    } catch {
      // The API interceptor handles an unauthorized session.
    }
  };

  useEffect(() => {
    if (!token) return;

    fetchUserName();
  }, [token]);

  const handleSessionExpired = () => {
    handleLogout();
    setLoginError("Session expired. Please log in again.");
  };

  useEffect(() => {
    setOnSessionExpiredHandler(handleSessionExpired);
  }, []);

  return {
    handleLogin,
    handleLogout,
    loginError,
    registrationError,
    token,
    userName,
    fetchUserName,
    handleRegistration,
    clearError,
  };
}
