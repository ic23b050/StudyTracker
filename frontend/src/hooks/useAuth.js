import { useCallback, useEffect, useState } from "react";
import API, {
  getAuthSession,
  replaceAuthSession,
  setSessionExpiredHandler,
} from "../services/api.js";

export default function useAuth({ loadProfile = true } = {}) {
  const [loginError, setLoginError] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [session, setSession] = useState(getAuthSession);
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

      setSession(replaceAuthSession(res.data));
      setUserName(null);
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

  const handleLogout = useCallback(() => {
    setSession(replaceAuthSession(null));
    setUserName(null);
  }, []);

  useEffect(() => {
    return setSessionExpiredHandler(() => {
      handleLogout();
      setLoginError("Session expired. Please log in again.");
    });
  }, [handleLogout]);

  useEffect(() => {
    if (!loadProfile || userName !== null || !session.token || getAuthSession() !== session) return;

    const controller = new AbortController();
    API.get("/auth/me", { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted && getAuthSession() === session) {
          setUserName(data);
        }
      })
      .catch(() => {
        // The API interceptor handles an unauthorized session.
      });

    return () => controller.abort();
  }, [loadProfile, session, userName]);

  return {
    handleLogin,
    handleLogout,
    loginError,
    registrationError,
    session,
    userName,
    handleRegistration,
    clearError,
  };
}
