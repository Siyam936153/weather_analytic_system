// Small fakes shared by the tests. The tests run in plain Node, so the browser APIs the app
// uses (sessionStorage, fetch, window) are replaced with simple in-memory versions.

export class MemoryStorage {
  #items = new Map();
  getItem(key) {
    return this.#items.has(key) ? this.#items.get(key) : null;
  }
  setItem(key, value) {
    this.#items.set(key, String(value));
  }
  removeItem(key) {
    this.#items.delete(key);
  }
  clear() {
    this.#items.clear();
  }
}

const base64url = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

/** Builds an unsigned JWT-shaped string. The app only reads the payload, never checks the signature. */
export function fakeJwt(payload) {
  return `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url(payload)}.signature`;
}

export const secondsFromNow = (s) => Math.floor(Date.now() / 1000) + s;

/** Replaces globalThis.fetch and records each call. `responder(url, init)` returns a Response. */
export function stubFetch(responder) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, ...init });
    return responder(url, init);
  };
  return calls;
}

export const jsonResponse = (status, body) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
