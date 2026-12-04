import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/i18n/useLanguage.js";

function Login({ onLogin, error }) {
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pendingSubmissions, setPendingSubmissions] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPendingSubmissions((count) => count + 1);
    try {
      await onLogin(username, password);
    } finally {
      setPendingSubmissions((count) => count - 1);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h2 id="login-title" className="text-xl font-semibold">{t("auth.login.title")}</h2>
        <p id="login-description" className="text-sm text-muted-foreground">
          {t("auth.login.description")}
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        aria-labelledby="login-title"
        aria-describedby="login-description"
        className="space-y-2.5"
      >
        <div className="space-y-1">
          <Label htmlFor="login-username">{t("auth.fields.username")}</Label>
          <Input
            id="login-username"
            type="text"
            autoComplete="username"
            placeholder={t("auth.fields.usernamePlaceholder")}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="login-password">{t("auth.fields.password")}</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder={t("auth.fields.passwordPlaceholder")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit">
          <span aria-live="polite">
            {t(pendingSubmissions > 0 ? "auth.login.submitting" : "auth.login.submit")}
          </span>
        </Button>
      </form>
      {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
    </div>
  );
}

export default Login;
