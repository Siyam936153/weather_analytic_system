let idCounter = 0;
const listeners = new Set();

export function showToast(message, type = "info") {
  const toast = { id: ++idCounter, message, type };
  listeners.forEach((fn) => fn(toast));
}

export function subscribeToast(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
