import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import API, {
  getAuthSession,
  replaceAuthSession,
  setSessionExpiredHandler,
} from "../src/services/api.js";

function mockSession(context) {
  const adapter = API.defaults.adapter;
  const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const storage = new Map([["cocPlayers", "saved-cards"]]);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });

  const pending = [];
  API.defaults.adapter = (config) => new Promise((resolve, reject) => {
    pending.push({
      hasBearer: (session) => config.headers.Authorization === `Bearer ${session.token}`,
      unauthorized: () => reject(new AxiosError(
        "Mock unauthorized", undefined, config, undefined, { status: 401, config },
      )),
    });
  });

  const expire = context.mock.fn(() => replaceAuthSession(null));
  setSessionExpiredHandler(expire);
  context.after(() => {
    API.defaults.adapter = adapter;
    setSessionExpiredHandler(null);
    if (storageDescriptor) {
      Object.defineProperty(globalThis, "localStorage", storageDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  });

  return { expire, pending, storage };
}

async function rejectUnauthorized(request, response) {
  const rejected = assert.rejects(request, { status: 401 });
  response.unauthorized();
  await rejected;
}

test("the current session expires on a protected 401 and leaves saved cards intact", async (context) => {
  const { expire, pending, storage } = mockSession(context);
  const session = replaceAuthSession("test-session");
  const request = API.get("/tasks");
  assert.ok(pending[0].hasBearer(session));
  await rejectUnauthorized(request, pending[0]);
  assert.equal(expire.mock.callCount(), 1);
  assert.equal(getAuthSession().token, null);
  assert.equal(storage.get("cocPlayers"), "saved-cards");
});

test("401s from superseded sessions cannot expire a newer login, even with the same JWT", async (context) => {
  const { expire, pending } = mockSession(context);
  const first = replaceAuthSession("test-first");
  const oldRequest = API.get("/tasks");
  const second = replaceAuthSession("test-second");
  const otherRequest = API.get("/tasks");
  replaceAuthSession(null);
  const current = replaceAuthSession(second.token);

  assert.ok(pending[0].hasBearer(first));
  assert.ok(pending[1].hasBearer(second));
  await rejectUnauthorized(oldRequest, pending[0]);
  await rejectUnauthorized(otherRequest, pending[1]);
  assert.equal(expire.mock.callCount(), 0);
  assert.ok(getAuthSession() === current);
});

test("credential endpoint 401s and requests sent anonymously do not expire a login", async (context) => {
  const { expire, pending } = mockSession(context);
  replaceAuthSession(null);
  const anonymousRequest = API.get("/tasks");
  const current = replaceAuthSession("test-current");
  await rejectUnauthorized(anonymousRequest, pending[0]);
  await rejectUnauthorized(API.post("/auth/login?source=test"), pending[1]);
  await rejectUnauthorized(API.post("/auth/register"), pending[2]);
  assert.equal(expire.mock.callCount(), 0);
  assert.ok(getAuthSession() === current);
});

test("subscription cleanup clears its own handler and leaves a replacement registered", async (context) => {
  const { pending } = mockSession(context);
  replaceAuthSession("test-session");
  const oldHandler = context.mock.fn();
  const currentHandler = context.mock.fn();
  const removeOld = setSessionExpiredHandler(oldHandler);
  const removeCurrent = setSessionExpiredHandler(currentHandler);
  removeOld();
  await rejectUnauthorized(API.get("/tasks"), pending[0]);
  removeCurrent();
  await rejectUnauthorized(API.get("/tasks"), pending[1]);
  assert.equal(oldHandler.mock.callCount(), 0);
  assert.equal(currentHandler.mock.callCount(), 1);
});
