import React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/i18n/useLanguage.js";

function Register({ onRegister, error }) {
  const { t } = useLanguage();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [validationError, setValidationError] = React.useState(null);
  const [pendingSubmissions, setPendingSubmissions] = React.useState(0);

  function clearFieldError(id) {
    setValidationError((current) => current?.field === id ? null : current);
  }

  function handleInvalid(e) {
    e.preventDefault();
    const firstInvalid = e.currentTarget.querySelector("input:invalid");
    if (e.target !== firstInvalid) return;

    setValidationError({ field: firstInvalid.id, key: "auth.validation.requiredField" });
    firstInvalid.focus();
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setValidationError({ field: "confirmPassword", key: "auth.validation.passwordMismatch" });
      return;
    }

    setValidationError(null);
    setPendingSubmissions((count) => count + 1);
    try {
      await onRegister(username, password);
    } finally {
      setPendingSubmissions((count) => count - 1);
    }
  };

  const invalidField = validationError?.field;

  return (
    <div className="w-full">
      <Card className="w-full max-w-sm mx-auto gap-3 py-4">
        <CardHeader className="px-5 py-0">
          <CardTitle className="text-xl">
            <h2 id="register-title">{t("auth.register.title")}</h2>
          </CardTitle>
          <CardDescription id="register-description" className="text-xs">
            {t("auth.register.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-5 py-0">
          <form
            onSubmit={handleSubmit}
            onInvalid={handleInvalid}
            aria-labelledby="register-title"
            aria-describedby="register-description"
            className="space-y-2.5"
          >
            <div className="space-y-1">
              <Label htmlFor="username">{t("auth.fields.username")}</Label>
              <Input
                id="username"
                type="text"
                autoComplete="username"
                placeholder={t("auth.fields.usernamePlaceholder")}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldError(e.target.id);
                }}
                aria-invalid={invalidField === "username" || undefined}
                aria-describedby={invalidField === "username" ? "registration-validation" : undefined}
                className="h-8"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="password">{t("auth.fields.password")}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder={t("auth.fields.passwordPlaceholder")}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError(e.target.id);
                }}
                aria-invalid={invalidField === "password" || undefined}
                aria-describedby={invalidField === "password" ? "registration-validation" : undefined}
                className="h-8"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword">{t("auth.fields.confirmPassword")}</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder={t("auth.fields.confirmPasswordPlaceholder")}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError(e.target.id);
                }}
                aria-invalid={invalidField === "confirmPassword" || undefined}
                aria-describedby={invalidField === "confirmPassword" ? "registration-validation" : undefined}
                className="h-8"
                required
              />
            </div>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription>{t(error)}</AlertDescription>
              </Alert>
            )}

            {validationError && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription id="registration-validation">
                  {t(validationError.key)}
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="h-8 w-full">
              <span aria-live="polite">
                {t(pendingSubmissions > 0 ? "auth.register.submitting" : "auth.register.submit")}
              </span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Register;
