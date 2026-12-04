const loginCodes = new Map([
  ["INVALID_CREDENTIALS", "auth.errors.invalidCredentials"],
  ["INVALID_REQUEST", "auth.errors.invalidRequest"],
  ["RATE_LIMIT_EXCEEDED", "auth.errors.loginRateLimited"],
]);

const loginStatuses = new Map([
  [401, "auth.errors.invalidCredentials"],
  [429, "auth.errors.loginRateLimited"],
]);

const registrationCodes = new Map([
  ["USERNAME_ALREADY_EXISTS", "auth.errors.usernameExists"],
  ["INVALID_REQUEST", "auth.errors.invalidRequest"],
  ["RATE_LIMIT_EXCEEDED", "auth.errors.registrationRateLimited"],
]);

const registrationStatuses = new Map([
  [409, "auth.errors.usernameExists"],
  [429, "auth.errors.registrationRateLimited"],
]);

const playerLookupUnavailable = "clash.errors.unavailable";
const playerLookupCodes = new Map([
  ["INVALID_REQUEST", "clash.errors.invalidTag"],
  ["PLAYER_NOT_FOUND", "clash.errors.notFound"],
  ["CLASH_API_UNAVAILABLE", playerLookupUnavailable],
  ["CLASH_API_RATE_LIMITED", "clash.errors.upstreamRateLimited"],
  ["CLASH_API_TIMEOUT", "clash.errors.timeout"],
  ["CLASH_API_INVALID_RESPONSE", playerLookupUnavailable],
  ["RATE_LIMIT_EXCEEDED", "clash.errors.rateLimited"],
]);

function requestErrorKey(error, codes, fallback, statuses) {
  const response = error?.response;
  return codes.get(response?.data?.code) ?? statuses?.get(response?.status) ?? fallback;
}

export function loginErrorKey(error) {
  return requestErrorKey(error, loginCodes, "auth.errors.loginUnavailable", loginStatuses);
}

export function registrationErrorKey(error) {
  return requestErrorKey(error, registrationCodes, "auth.errors.registrationFailed", registrationStatuses);
}

export function playerLookupErrorKey(error) {
  return requestErrorKey(error, playerLookupCodes, playerLookupUnavailable);
}
