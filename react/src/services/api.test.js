import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { MemoryStorage, fakeJwt, secondsFromNow, stubFetch, jsonResponse } from "../testSupport.js";
import {
  ApiError,
  getToken,
  clearToken,
  loginApi,
  getWeather,
  addWeather,
  updateWeather,
  deleteWeather,
} from "./api.js";

beforeEach(() => {
  globalThis.sessionStorage = new MemoryStorage();
});

const record = { city: "Chennai", temperature: 30, humidity: 50, rainfall: 0, date: "2026-01-01", weatherType: "SUNNY" };

describe("reading weather", () => {
  test("GET /weather is public: it sends no Authorization header", async () => {
    sessionStorage.setItem("weather_token", "abc");
    const calls = stubFetch(() => jsonResponse(200, [record]));

    const result = await getWeather();

    assert.deepEqual(result, [record]);
    assert.equal(calls[0].method, "GET");
    assert.match(calls[0].url, /\/weather$/);
    assert.equal(calls[0].headers.Authorization, undefined);
  });
});

describe("changing weather (admin only)", () => {
  test("add sends the Bearer token and a JSON body", async () => {
    sessionStorage.setItem("weather_token", "my-token");
    const calls = stubFetch(() => jsonResponse(201, { id: 1, ...record }));

    await addWeather(record);

    assert.equal(calls[0].method, "POST");
    assert.equal(calls[0].headers.Authorization, "Bearer my-token");
    assert.equal(calls[0].headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(calls[0].body), record);
  });

  test("update uses PUT on /weather/{id}", async () => {
    sessionStorage.setItem("weather_token", "t");
    const calls = stubFetch(() => jsonResponse(200, { id: 7, ...record }));

    await updateWeather(7, record);

    assert.equal(calls[0].method, "PUT");
    assert.match(calls[0].url, /\/weather\/7$/);
  });

  test("delete uses DELETE and a 204 response gives null", async () => {
    sessionStorage.setItem("weather_token", "t");
    const calls = stubFetch(() => new Response(null, { status: 204 }));

    const result = await deleteWeather(3);

    assert.equal(result, null);
    assert.equal(calls[0].method, "DELETE");
    assert.match(calls[0].url, /\/weather\/3$/);
    assert.equal(calls[0].headers.Authorization, "Bearer t");
  });
});

describe("errors", () => {
  test("a validation error keeps the status, message and field errors", async () => {
    stubFetch(() =>
      jsonResponse(400, { message: "Validation failed", errors: { humidity: "Humidity must be between 0 and 100" } })
    );

    await assert.rejects(addWeather(record), (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 400);
      assert.equal(err.message, "Validation failed");
      assert.equal(err.errors.humidity, "Humidity must be between 0 and 100");
      return true;
    });
  });

  test("a 409 duplicate error carries the server message", async () => {
    stubFetch(() => jsonResponse(409, { message: "A record for that city and date already exists" }));

    await assert.rejects(addWeather(record), (err) => err.status === 409 && /already exists/.test(err.message));
  });

  test("a failure without a JSON body still gives a useful error", async () => {
    stubFetch(() => new Response("<html>Bad gateway</html>", { status: 502 }));

    await assert.rejects(getWeather(), (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 502);
      assert.equal(err.message, "Request failed (502)");
      assert.equal(err.errors, null);
      return true;
    });
  });

  test("a network failure is not an ApiError (so the UI can say the backend is unreachable)", async () => {
    stubFetch(() => {
      throw new TypeError("fetch failed");
    });

    await assert.rejects(getWeather(), (err) => !(err instanceof ApiError));
  });
});

describe("login", () => {
  test("a successful login stores the token", async () => {
    const token = fakeJwt({ sub: "admin123", exp: secondsFromNow(3600) });
    const calls = stubFetch(() => jsonResponse(200, { token, username: "admin123" }));

    const data = await loginApi("admin123", "secret");

    assert.equal(data.username, "admin123");
    assert.equal(getToken(), token);
    assert.equal(calls[0].method, "POST");
    assert.match(calls[0].url, /\/auth\/login$/);
    assert.deepEqual(JSON.parse(calls[0].body), { username: "admin123", password: "secret" });
  });

  test("a rejected login stores nothing and reports 401", async () => {
    stubFetch(() => jsonResponse(401, { message: "Invalid username or password" }));

    await assert.rejects(loginApi("admin123", "wrong"), (err) => err.status === 401);
    assert.equal(getToken(), null);
  });

  test("a locked-out login reports 429 with the server's message", async () => {
    stubFetch(() => jsonResponse(429, { message: "Too many failed attempts. Try again in 15 minutes." }));

    await assert.rejects(loginApi("admin123", "x"), (err) => err.status === 429 && /15 minutes/.test(err.message));
  });
});

describe("token storage", () => {
  test("clearToken removes the token", () => {
    sessionStorage.setItem("weather_token", "abc");
    clearToken();
    assert.equal(getToken(), null);
  });

  test("storage that throws (private mode) does not crash the app", () => {
    globalThis.sessionStorage = {
      getItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    assert.equal(getToken(), null);
    assert.doesNotThrow(() => clearToken());
  });
});
