import { useCallback, useEffect, useState } from "react";
import { loginErrorKey, registrationErrorKey } from "../i18n/errorKeys.js";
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
      setLoginError(loginErrorKey(err));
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
        setRegistrationError("auth.errors.automaticLoginFailed");
      }
    } catch (err) {
      setRegistrationError(registrationErrorKey(err));
    }
  };

  const handleLogout = useCallback(() => {
    setSession(replaceAuthSession(null));
    setUserName(null);
  }, []);

  useEffect(() => {
    return setSessionExpiredHandler(() => {
      handleLogout();
      setLoginError("auth.errors.sessionExpired");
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
