import { useEffect, useState } from "react";
import WeatherAnimation from "./WeatherAnimation";
import { getWeather } from "../services/api";

function User({ onBack }) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getWeather()
      .then(setData)
      .catch((err) => {
        console.error(err);
        setError("Could not load weather data. Is the backend running?");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredData = search.trim()
    ? data.filter((w) => w.city && w.city.toLowerCase().includes(search.trim().toLowerCase()))
    : data;

  return (
    <div className="container">
      <div className="top-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img src="/cloudy.png" alt="cloudy" width="40" />
          <h2>Today's Weather</h2>
        </div>
        <button className="secondary" onClick={onBack}>
          Logout
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by city…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <br />
      <br />

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <div className="weather-cards">
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="skeleton-card" key={i}>
              <span className="skeleton-bar" style={{ width: "50%", height: 18 }} />
              <span className="skeleton-bar" style={{ width: "70%" }} />
              <span className="skeleton-bar" style={{ width: "60%" }} />
              <span className="skeleton-bar" style={{ width: "65%" }} />
              <span className="skeleton-bar" style={{ width: "40%" }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="weather-cards">
          {filteredData.length === 0 ? (
            <p className="no-data">
              {search.trim() ? "No matching city found" : "No weather records available"}
            </p>
          ) : (
            filteredData.map((w, i) => (
              <div className="weather-card" key={w.id} style={{ "--i": i }}>
                <div className="weather-left">
                  <h3>{w.city}</h3>
                  <p>🌡 Temp: {w.temperature ?? "-"} °C</p>
                  <p>💧 Humidity: {w.humidity ?? "-"}%</p>
                  <p>🌧 Rainfall: {w.rainfall ?? "-"} mm</p>
                  <p>📅 Date: {w.date}</p>
                  <p>☀ Type: {w.weatherType}</p>
                </div>
                <div className="weather-right">
                  <WeatherAnimation type={w.weatherType} />
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default User;
