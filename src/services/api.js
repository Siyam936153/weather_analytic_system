const BASE_URL = "http://localhost:8081";

export const loginApi = async (username, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  return res.text();
};

export const getWeather = async () => {
  const res = await fetch(`${BASE_URL}/weather`);
  return res.json();
};
