import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { navigate } from "./router.js";

// A tiny stand-in for the browser's window, location and history.
let fakeWindow;
let history;

beforeEach(() => {
  history = [];
  fakeWindow = new EventTarget();
  fakeWindow.location = { pathname: "/" };
  const move = (kind) => (_state, _title, path) => {
    history.push({ kind, path });
    fakeWindow.location.pathname = path;
  };
  fakeWindow.history = { pushState: move("push"), replaceState: move("replace") };
  globalThis.window = fakeWindow;
});

const navigations = () => {
  let count = 0;
  fakeWindow.addEventListener("app:navigate", () => count++);
  return () => count;
};

describe("navigate", () => {
  test("pushes a new history entry and tells the app", () => {
    const count = navigations();

    navigate("/login");

    assert.deepEqual(history, [{ kind: "push", path: "/login" }]);
    assert.equal(count(), 1);
  });

  test("replace: true replaces the current entry (used for redirects)", () => {
    navigate("/admin", { replace: true });

    assert.deepEqual(history, [{ kind: "replace", path: "/admin" }]);
  });

  test("going to the page you are already on does nothing", () => {
    fakeWindow.location.pathname = "/admin";
    const count = navigations();

    navigate("/admin");

    assert.deepEqual(history, []);
    assert.equal(count(), 0);
  });

  test("a trailing slash counts as the same page", () => {
    fakeWindow.location.pathname = "/admin";

    navigate("/admin/");

    assert.deepEqual(history, []);
  });

  test("the home page is not mistaken for an empty path", () => {
    fakeWindow.location.pathname = "/login";

    navigate("/");

    assert.deepEqual(history, [{ kind: "push", path: "/" }]);
  });
});
