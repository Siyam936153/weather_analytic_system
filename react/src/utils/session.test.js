import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { MemoryStorage, fakeJwt, secondsFromNow } from "../testSupport.js";
import { getRole, setUserSession, clearSession } from "./session.js";

beforeEach(() => {
  globalThis.sessionStorage = new MemoryStorage();
});

describe("getRole", () => {
  test("nobody logged in gives null", () => {
    assert.equal(getRole(), null);
  });

  test("a valid admin token gives ADMIN", () => {
    sessionStorage.setItem("weather_token", fakeJwt({ sub: "admin123", exp: secondsFromNow(600) }));
    assert.equal(getRole(), "ADMIN");
  });

  test("an expired admin token counts as logged out and is removed", () => {
    sessionStorage.setItem("weather_token", fakeJwt({ sub: "admin123", exp: secondsFromNow(-10) }));
    assert.equal(getRole(), null);
    assert.equal(sessionStorage.getItem("weather_token"), null);
  });

  test("a garbage token counts as logged out and is removed", () => {
    sessionStorage.setItem("weather_token", "not-a-jwt");
    assert.equal(getRole(), null);
    assert.equal(sessionStorage.getItem("weather_token"), null);
  });

  test("the user flag gives USER", () => {
    setUserSession();
    assert.equal(getRole(), "USER");
  });

  test("an admin token wins over the user flag", () => {
    setUserSession();
    sessionStorage.setItem("weather_token", fakeJwt({ exp: secondsFromNow(600) }));
    assert.equal(getRole(), "ADMIN");
  });

  test("an expired admin token falls back to the user flag", () => {
    setUserSession();
    sessionStorage.setItem("weather_token", fakeJwt({ exp: secondsFromNow(-10) }));
    assert.equal(getRole(), "USER");
  });
});

describe("clearSession", () => {
  test("logs out both an admin and a user", () => {
    setUserSession();
    sessionStorage.setItem("weather_token", fakeJwt({ exp: secondsFromNow(600) }));

    clearSession();

    assert.equal(getRole(), null);
  });

  test("works when storage is blocked", () => {
    globalThis.sessionStorage = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    assert.doesNotThrow(() => setUserSession());
    assert.doesNotThrow(() => clearSession());
    assert.equal(getRole(), null);
  });
});
