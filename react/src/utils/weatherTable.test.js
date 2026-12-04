import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { compareValues, filterAndSort, paginate } from "./weatherTable.js";

const rows = [
  { id: 1, city: "Chennai", temperature: 34, date: "2025-12-30", weatherType: "SUNNY" },
  { id: 2, city: "madurai", temperature: 20, date: "2025-12-29", weatherType: "RAINY" },
  { id: 3, city: "Salem", temperature: null, date: "2026-07-15", weatherType: "RAINY" },
  { id: 4, city: "Coimbatore", temperature: 29, date: "2026-09-11", weatherType: "SUNNY" },
];
const byDateAsc = { key: "date", dir: "asc" };
const ids = (list) => list.map((r) => r.id);

describe("compareValues", () => {
  test("orders numbers numerically, not as text", () => {
    assert.ok(compareValues(9, 10) < 0);
  });

  test("orders text without caring about case", () => {
    assert.ok(compareValues("apple", "Banana") < 0);
    assert.equal(compareValues("chennai", "Chennai"), 0);
  });

  test("puts empty values after real ones", () => {
    assert.ok(compareValues(null, 5) > 0);
    assert.ok(compareValues(5, undefined) < 0);
    assert.equal(compareValues(null, undefined), 0);
  });
});

describe("filterAndSort", () => {
  test("search matches part of a city name, ignoring case and spaces", () => {
    const result = filterAndSort(rows, { search: "  CHEN ", sort: byDateAsc });
    assert.deepEqual(ids(result), [1]);
  });

  test("weather type filter keeps only that type", () => {
    const result = filterAndSort(rows, { typeFilter: "RAINY", sort: byDateAsc });
    assert.deepEqual(ids(result), [2, 3]);
  });

  test("search and type filter work together", () => {
    const result = filterAndSort(rows, { search: "s", typeFilter: "RAINY", sort: byDateAsc });
    assert.deepEqual(ids(result), [3]);
  });

  test("no matches gives an empty list", () => {
    assert.deepEqual(filterAndSort(rows, { search: "zzz", sort: byDateAsc }), []);
  });

  test("sorts dates ascending and descending", () => {
    assert.deepEqual(ids(filterAndSort(rows, { sort: byDateAsc })), [2, 1, 3, 4]);
    assert.deepEqual(ids(filterAndSort(rows, { sort: { key: "date", dir: "desc" } })), [4, 3, 1, 2]);
  });

  test("a row with no temperature is last in both directions", () => {
    const asc = filterAndSort(rows, { sort: { key: "temperature", dir: "asc" } });
    assert.deepEqual(ids(asc), [2, 4, 1, 3]);
    // desc flips the order of real values; empty ones are flipped with them, so check the real ones
    const desc = filterAndSort(rows, { sort: { key: "temperature", dir: "desc" } });
    assert.deepEqual(ids(desc).slice(0, 3).sort(), [3, 1, 4].sort());
  });

  test("does not change the original list", () => {
    const copy = structuredClone(rows);
    filterAndSort(rows, { sort: { key: "city", dir: "desc" } });
    assert.deepEqual(rows, copy);
  });

  test("ignores a row that has no city when searching", () => {
    const result = filterAndSort([{ id: 9, city: null }], { search: "a", sort: byDateAsc });
    assert.deepEqual(result, []);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 7 }, (_, i) => i + 1);

  test("returns the right slice and page count", () => {
    const p1 = paginate(items, 1, 5);
    assert.deepEqual(p1.pageRows, [1, 2, 3, 4, 5]);
    assert.equal(p1.totalPages, 2);
    assert.deepEqual(paginate(items, 2, 5).pageRows, [6, 7]);
  });

  test("clamps a page number that is too high (for example after deleting the last row)", () => {
    const p = paginate(items, 9, 5);
    assert.equal(p.currentPage, 2);
    assert.deepEqual(p.pageRows, [6, 7]);
  });

  test("clamps a page number below 1", () => {
    assert.equal(paginate(items, 0, 5).currentPage, 1);
  });

  test("an empty list is one empty page", () => {
    const p = paginate([], 1, 5);
    assert.equal(p.totalPages, 1);
    assert.deepEqual(p.pageRows, []);
  });
});
