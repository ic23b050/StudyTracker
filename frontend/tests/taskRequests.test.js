import assert from "node:assert/strict";
import { test } from "node:test";
import API, { replaceAuthSession } from "../src/services/api.js";
import { createTaskRequestScope } from "../src/services/taskRequests.js";

function mockBackend(context) {
  const adapter = API.defaults.adapter;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const storage = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  const requests = [];
  API.defaults.adapter = (config) => new Promise((resolve) => {
    requests.push({
      path: `${config.method} ${config.url}`,
      signal: config.signal,
      reply: (data) => resolve({ status: 200, config, data }),
    });
  });
  context.after(() => {
    API.defaults.adapter = adapter;
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
  return requests;
}

test("disposing a load cancels its response even if the adapter returns data later", async (context) => {
  const requests = mockBackend(context);
  const session = replaceAuthSession("task-fixture-session");
  const first = createTaskRequestScope(session);
  const obsolete = first.load();
  const cancelled = assert.rejects(obsolete, { code: "ERR_CANCELED" });
  first.dispose();
  assert.ok(requests[0].signal.aborted);

  const current = createTaskRequestScope(session);
  const fresh = current.load();
  requests[1].reply(["fresh"]);
  assert.deepEqual((await fresh).data, ["fresh"]);
  requests[0].reply(["obsolete"]);
  await cancelled;
  current.dispose();
});

test("same-task writes run in order while a different task can finish first", async (context) => {
  const requests = mockBackend(context);
  const scope = createTaskRequestScope(replaceAuthSession("task-fixture-session"));
  const priority = scope.enqueue(1, () => API.put("/tasks/1/priority"));
  const deletion = scope.enqueue(1, () => API.delete("/tasks/1"));
  const other = scope.enqueue(2, () => API.put("/tasks/2/completion"));
  await Promise.resolve();
  assert.deepEqual(requests.map(({ path }) => path), ["put /tasks/1/priority", "put /tasks/2/completion"]);
  requests[1].reply();
  await other;
  assert.equal(requests.length, 2);
  requests[0].reply();
  await priority;
  await Promise.resolve();
  assert.equal(requests[2].path, "delete /tasks/1");
  requests[2].reply();
  await deletion;
  scope.dispose();
});

test("on a return visit the load waits for the same session's accepted writes", async (context) => {
  const requests = mockBackend(context);
  const session = replaceAuthSession("task-fixture-session");
  const old = createTaskRequestScope(session);
  const completion = old.enqueue(1, () => API.put("/tasks/1/completion"));
  const deletion = old.enqueue(1, () => API.delete("/tasks/1"));
  await Promise.resolve();
  old.dispose();
  assert.equal(requests[0].signal, undefined);

  const current = createTaskRequestScope(session);
  const load = current.load();
  assert.equal(requests.length, 1);
  requests[0].reply();
  await completion;
  await Promise.resolve();
  assert.equal(requests[1].path, "delete /tasks/1");
  requests[1].reply();
  await deletion;
  await Promise.resolve();
  assert.equal(requests[2].path, "get /tasks");
  requests[2].reply([]);
  assert.deepEqual((await load).data, []);
  current.dispose();
});

test("a replacement session with the same token neither starts old queued work nor waits for old writes", async (context) => {
  const requests = mockBackend(context);
  const firstSession = replaceAuthSession("task-fixture-session");
  const old = createTaskRequestScope(firstSession);
  const sent = old.enqueue(1, () => API.delete("/tasks/1"));
  const skipped = context.mock.fn();
  const queued = old.enqueue(1, skipped);
  await Promise.resolve();

  const current = createTaskRequestScope(replaceAuthSession(firstSession.token));
  assert.equal(old.isCurrent(), false);
  const load = current.load();
  assert.equal(requests[1].path, "get /tasks");
  requests[1].reply(["current"]);
  assert.deepEqual((await load).data, ["current"]);
  requests[0].reply();
  await sent;
  await queued;
  assert.equal(skipped.mock.callCount(), 0);
  current.dispose();
  old.dispose();
});
