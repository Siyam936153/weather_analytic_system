import { useEffect, useState } from "react";
import WeatherAnimation from "./WeatherAnimation";

function User({ onBack }) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8081/weather")
      .then(res => res.json())
      .then(d => setData(d))
      .catch(err => console.error(err));
  }, []);

  const filteredData = data.filter(w =>
    search &&
    w.city &&
    w.city.trim().toLowerCase() === search.trim().toLowerCase()
  );

  return (
  <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div className="top-bar">
  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
    <img src="/cloudy.png" alt="cloudy" width="40" />
    <h2>TODAY WEATHER</h2>
  </div>
  <button onClick={onBack}>Back</button>
</div>
      </div>
      <br />
      <input
        type="text"
        placeholder="Enter city name"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <br /><br />

      <center>WEATHER RECORDS</center>
      <div className="weather-cards">
  {filteredData.length === 0 ? (
    <p className="no-data">No data found</p>
  ) : (
     filteredData.map(w => (
  <div className="weather-card" key={w.id}>

    <div className="weather-left">
      <h3>{w.city}</h3>
      <p>🌡 Temp: {w.temperature} °C</p>
      <p>💧 Humidity: {w.humidity}%</p>
      <p>🌧 Rainfall: {w.rainfall} mm</p>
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

    </div>
  );
}

export default User;
