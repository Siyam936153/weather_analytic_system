import { getToken, clearToken } from "../services/api.js";

const USER_KEY = "weather_user_session";

function tokenIsExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function setUserSession() {
  try {
    sessionStorage.setItem(USER_KEY, "1");
  } catch {
    // storage unavailable: the user will need to log in again after a refresh
  }
}

export function clearSession() {
  clearToken();
  try {
    sessionStorage.removeItem(USER_KEY);
  } catch {
    // nothing to clear
  }
}

// Returns "ADMIN", "USER" or null. An expired admin token counts as logged out.
export function getRole() {
  const token = getToken();
  if (token) {
    if (!tokenIsExpired(token)) return "ADMIN";
    clearToken();
  }
  try {
    return sessionStorage.getItem(USER_KEY) ? "USER" : null;
  } catch {
    return null;
  }
}
