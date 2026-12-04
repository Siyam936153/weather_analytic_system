import { useEffect, useState } from "react";

const NAVIGATE_EVENT = "app:navigate";

const normalize = (path) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

const currentPath = () => normalize(window.location.pathname);

export function navigate(path, { replace = false } = {}) {
  if (normalize(path) === currentPath()) return;
  window.history[replace ? "replaceState" : "pushState"](null, "", path);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

export function usePath() {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener("popstate", update);
    window.addEventListener(NAVIGATE_EVENT, update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener(NAVIGATE_EVENT, update);
    };
  }, []);

  return path;
}
