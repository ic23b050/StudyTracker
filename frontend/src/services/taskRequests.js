import API, { getAuthSession } from "./api.js";

const inFlightBySession = new WeakMap();

export function createTaskRequestScope(session) {
  const controller = new AbortController();
  const queues = new Map();
  let inFlight = inFlightBySession.get(session);
  if (!inFlight) {
    inFlight = new Set();
    inFlightBySession.set(session, inFlight);
  }
  const isSameSession = () => !!session.token && getAuthSession() === session;
  const isCurrent = () => !controller.signal.aborted && isSameSession();

  async function load() {
    // On a return visit, take the snapshot after writes accepted by this session settle.
    if (inFlight.size) await Promise.allSettled(inFlight);
    if (isCurrent()) return API.get("/tasks", { signal: controller.signal });
  }

  function trackWrite(pending) {
    inFlight.add(pending);
    const clear = () => inFlight.delete(pending);
    pending.then(clear, clear);
    return pending;
  }

  function enqueue(id, operation) {
    const start = () => {
      if (isSameSession()) return operation();
    };
    // Serialize writes to one task, including delete, while other tasks stay independent.
    const previous = queues.get(id) ?? Promise.resolve();
    const pending = previous.then(start, start);
    queues.set(id, pending);

    const clear = () => {
      if (queues.get(id) === pending) queues.delete(id);
    };
    pending.then(clear, clear);
    return trackWrite(pending);
  }

  return { isCurrent, load, trackWrite, enqueue, dispose: () => controller.abort() };
}
