import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import { loginErrorKey, registrationErrorKey } from "../src/i18n/errorKeys.js";
import { createTranslator } from "../src/i18n/translate.js";

function failure(status, data) {
  const response = status === null ? undefined : { status, data };
  return new AxiosError("private-error-sentinel", undefined, undefined, undefined, response);
}

test("maps login codes and preserves HTTP status fallbacks", () => {
  assert.equal(loginErrorKey(failure(401, { code: "INVALID_CREDENTIALS" })), "auth.errors.invalidCredentials");
  assert.equal(loginErrorKey(failure(401, { code: "FUTURE_CODE" })), "auth.errors.invalidCredentials");
  assert.equal(loginErrorKey(failure(400, { code: "INVALID_REQUEST" })), "auth.errors.invalidRequest");
  assert.equal(loginErrorKey(failure(429, { code: "RATE_LIMIT_EXCEEDED" })), "auth.errors.loginRateLimited");
  assert.equal(loginErrorKey(failure(429, "<html>proxy failure</html>")), "auth.errors.loginRateLimited");
});

test("maps registration codes and preserves HTTP status fallbacks", () => {
  assert.equal(registrationErrorKey(failure(409, { code: "USERNAME_ALREADY_EXISTS" })), "auth.errors.usernameExists");
  assert.equal(registrationErrorKey(failure(409)), "auth.errors.usernameExists");
  assert.equal(registrationErrorKey(failure(400, { code: "INVALID_REQUEST" })), "auth.errors.invalidRequest");
  assert.equal(registrationErrorKey(failure(429, { code: "RATE_LIMIT_EXCEEDED" })), "auth.errors.registrationRateLimited");
  assert.equal(registrationErrorKey(failure(429, { code: "FUTURE_CODE" })), "auth.errors.registrationRateLimited");
});

test("uses action-specific safe fallback keys for unexpected auth failures", () => {
  const cases = [
    failure(502, "<html>private proxy body</html>"),
    failure(500, { detail: "private-backend-message", message: "private-message-sentinel" }),
    failure(400, { code: "auth.errors.sessionExpired" }),
    failure(500, { code: "__proto__" }),
    failure(null),
  ];

  for (const error of cases) {
    assert.equal(loginErrorKey(error), "auth.errors.loginUnavailable");
    assert.equal(registrationErrorKey(error), "auth.errors.registrationFailed");
  }
});

test("auth error keys render in either locale after the failure occurred", () => {
  const en = createTranslator("en");
  const de = createTranslator("de-AT");
  const login = loginErrorKey(failure(401, { code: "INVALID_CREDENTIALS", detail: "private detail" }));
  const registration = registrationErrorKey(failure(409, { code: "USERNAME_ALREADY_EXISTS" }));
  const unavailable = loginErrorKey(failure(null));

  assert.equal(en(login), "Invalid username or password.");
  assert.equal(de(login), "Benutzername oder Passwort ist falsch.");
  assert.equal(en(registration), "Username already exists.");
  assert.equal(de(registration), "Dieser Benutzername ist bereits vergeben.");
  assert.equal(en(unavailable), "Login is temporarily unavailable. Please try again later.");
  assert.equal(de(unavailable), "Die Anmeldung ist vorübergehend nicht verfügbar. Versuch es später noch einmal.");
});
