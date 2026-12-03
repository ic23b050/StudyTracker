import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import { playerLookupErrorMessage } from "../src/hooks/usePlayerSearch.js";
import API, { setSessionExpiredHandler } from "../src/services/api.js";
import { searchPlayer } from "../src/services/cocService.js";

const unavailable =
  "Player lookup is temporarily unavailable. Please try again.";
const cases = [
  [400, { code: "INVALID_REQUEST" }, "Enter a valid player tag."],
  [404, { code: "PLAYER_NOT_FOUND" }, "No player found for that tag."],
  [
    429,
    { code: "RATE_LIMIT_EXCEEDED" },
    "Too many player lookups. Please try again later.",
  ],
  [502, { code: "CLASH_API_UNAVAILABLE" }, unavailable],
  [
    503,
    { code: "CLASH_API_RATE_LIMITED" },
    "Player lookup is busy. Please try again later.",
  ],
  [
    504,
    { code: "CLASH_API_TIMEOUT" },
    "Player lookup timed out. Please try again.",
  ],
  [502, { code: "CLASH_API_INVALID_RESPONSE" }, unavailable],
  [500, { message: "private-message-sentinel" }, unavailable],
  [502, "<html>proxy failure</html>", unavailable],
  [null, null, unavailable],
];

for (const [status, data, expected] of cases) {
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
        assert.equal(playerLookupErrorMessage(error), expected);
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
