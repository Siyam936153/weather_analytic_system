// `?.` keeps this file importable outside Vite (the tests run it in plain Node).
const BASE_URL = import.meta.env?.VITE_API_URL ?? "http://localhost:8081";
const TOKEN_KEY = "weather_token";

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const getToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const setToken = (token) => {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage unavailable: the user will simply need to log in again
  }
};

export const clearToken = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // nothing to clear
  }
};

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let data = null;
    try {
      data = await res.json();
    } catch {
      // response had no JSON body
    }
    throw new ApiError(res.status, data?.message ?? `Request failed (${res.status})`, data?.errors ?? null);
  }

  return res.status === 204 ? null : res.json();
}

export const loginApi = async (username, password) => {
  const data = await request("/auth/login", { method: "POST", body: { username, password } });
  setToken(data.token);
  return data;
};

export const getWeather = () => request("/weather");

export const addWeather = (payload) => request("/weather", { method: "POST", body: payload, auth: true });

export const updateWeather = (id, payload) =>
  request(`/weather/${id}`, { method: "PUT", body: payload, auth: true });

export const deleteWeather = (id) => request(`/weather/${id}`, { method: "DELETE", auth: true });
