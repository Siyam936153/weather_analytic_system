// Pure helpers behind the admin table. No React in here so they are easy to test.

export function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return 1; // empty values always go last
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { sensitivity: "base" });
}

/** Filters by city text and weather type, then sorts by `sort.key` in `sort.dir` ("asc" | "desc"). */
export function filterAndSort(data, { search = "", typeFilter = "", sort }) {
  const term = search.trim().toLowerCase();
  const rows = data.filter(
    (w) =>
      (!term || (w.city ?? "").toLowerCase().includes(term)) &&
      (!typeFilter || w.weatherType === typeFilter)
  );
  const factor = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => factor * compareValues(a[sort.key], b[sort.key]));
}

/** Returns one page of rows. The page number is clamped, so deleting the last row of a page is safe. */
export function paginate(rows, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  return {
    pageRows: rows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    currentPage,
    totalPages,
  };
}
