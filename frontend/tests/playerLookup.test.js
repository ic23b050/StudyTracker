import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import { playerLookupErrorKey } from "../src/i18n/errorKeys.js";
import { createTranslator } from "../src/i18n/translate.js";
import API, { setSessionExpiredHandler } from "../src/services/api.js";
import { searchPlayer } from "../src/services/cocService.js";

const en = createTranslator("en");
const de = createTranslator("de-AT");
const unavailableKey = "clash.errors.unavailable";
const unavailable =
  "Player lookup is temporarily unavailable. Please try again.";
const unavailableDe =
  "Die Spielersuche ist vorübergehend nicht verfügbar. Versuch es noch einmal.";
const cases = [
  [
    400,
    { code: "INVALID_REQUEST" },
    "clash.errors.invalidTag",
    "Enter a valid player tag.",
    "Gib einen gültigen Spieler-Tag ein.",
  ],
  [
    404,
    { code: "PLAYER_NOT_FOUND" },
    "clash.errors.notFound",
    "No player found for that tag.",
    "Zu diesem Tag wurde kein Spieler gefunden.",
  ],
  [
    429,
    { code: "RATE_LIMIT_EXCEEDED" },
    "clash.errors.rateLimited",
    "Too many player lookups. Please try again later.",
    "Zu viele Suchanfragen. Versuch es später noch einmal.",
  ],
  [502, { code: "CLASH_API_UNAVAILABLE" }, unavailableKey, unavailable, unavailableDe],
  [
    503,
    { code: "CLASH_API_RATE_LIMITED" },
    "clash.errors.upstreamRateLimited",
    "Player lookup is busy. Please try again later.",
    "Die Spielersuche ist gerade ausgelastet. Versuch es später noch einmal.",
  ],
  [
    504,
    { code: "CLASH_API_TIMEOUT" },
    "clash.errors.timeout",
    "Player lookup timed out. Please try again.",
    "Die Spielersuche hat zu lange gedauert. Versuch es noch einmal.",
  ],
  [502, { code: "CLASH_API_INVALID_RESPONSE" }, unavailableKey, unavailable, unavailableDe],
  [500, { message: "private-message-sentinel" }, unavailableKey, unavailable, unavailableDe],
  [502, "<html>proxy failure</html>", unavailableKey, unavailable, unavailableDe],
  [429, { code: "FUTURE_ERROR" }, unavailableKey, unavailable, unavailableDe],
  [null, null, unavailableKey, unavailable, unavailableDe],
];

for (const [status, data, expectedKey, expectedEnglish, expectedGerman] of cases) {
  test(`player lookup presents a safe message and keeps the session for ${data?.code ?? status ?? "network failure"}`, async (context) => {
    const adapter = API.defaults.adapter;
    const storageDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "localStorage",
    );
    const token = "dummy-trackhub-session";
    const cards = JSON.stringify([{ tag: "#SAVED" }]);
    const storage = new Map([
      ["token", token],
      ["cocPlayers", cards],
    ]);
    const sessionExpired = context.mock.fn(() => storage.delete("token"));
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: { getItem: (key) => storage.get(key) },
    });
    setSessionExpiredHandler(sessionExpired);
    API.defaults.adapter = async (config) => {
      assert.equal(config.url, "/players/%23ABC123");
      assert.equal(config.headers.Authorization, `Bearer ${token}`);
      throw new AxiosError(
        "private-error-sentinel",
        undefined,
        config,
        undefined,
        status === null ? undefined : { status, data, config },
      );
    };

    try {
      await assert.rejects(searchPlayer("#ABC123"), (error) => {
        assert.ok(error instanceof AxiosError);
        const key = playerLookupErrorKey(error);
        assert.equal(key, expectedKey);
        assert.equal(en(key), expectedEnglish);
        assert.equal(de(key), expectedGerman);
        return true;
      });
      assert.equal(sessionExpired.mock.callCount(), 0);
      assert.equal(storage.get("token"), token);
      assert.equal(storage.get("cocPlayers"), cards);
    } finally {
      API.defaults.adapter = adapter;
      setSessionExpiredHandler(null);
      if (storageDescriptor) {
        Object.defineProperty(globalThis, "localStorage", storageDescriptor);
      } else {
        delete globalThis.localStorage;
      }
    }
  });
}
