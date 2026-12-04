import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { showToast, subscribeToast } from "./toastBus.js";

describe("toastBus", () => {
  test("a subscriber receives the message and type", () => {
    const seen = [];
    const unsubscribe = subscribeToast((t) => seen.push(t));

    showToast("Saved", "success");
    unsubscribe();

    assert.equal(seen.length, 1);
    assert.equal(seen[0].message, "Saved");
    assert.equal(seen[0].type, "success");
  });

  test("the type defaults to info", () => {
    const seen = [];
    const unsubscribe = subscribeToast((t) => seen.push(t));

    showToast("Hello");
    unsubscribe();

    assert.equal(seen[0].type, "info");
  });

  test("every toast gets its own id", () => {
    const seen = [];
    const unsubscribe = subscribeToast((t) => seen.push(t));

    showToast("one");
    showToast("two");
    unsubscribe();

    assert.notEqual(seen[0].id, seen[1].id);
  });

  test("after unsubscribing, nothing is delivered", () => {
    const seen = [];
    const unsubscribe = subscribeToast((t) => seen.push(t));
    unsubscribe();

    showToast("ignored");

    assert.equal(seen.length, 0);
  });

  test("every subscriber gets the toast", () => {
    let a = 0;
    let b = 0;
    const offA = subscribeToast(() => a++);
    const offB = subscribeToast(() => b++);

    showToast("both");
    offA();
    offB();

    assert.equal(a, 1);
    assert.equal(b, 1);
  });
});
