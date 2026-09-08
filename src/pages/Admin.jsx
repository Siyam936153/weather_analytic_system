import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8081";

function Admin({ onLogout }) {

  const [mode, setMode] = useState("VIEW");
  const [data, setData] = useState([]);
  const [form, setForm] = useState({
    id: null,
    city: "",
    temperature: "",
    humidity: "",
    rainfall: "",
    date: "",
    weatherType: "select weather-type"
  });

  const loadData = () => {
    fetch(`${BASE_URL}/weather`)
      .then(res => res.json())
      .then(setData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm({
      id: null,
      city: "",
      temperature: "",
      humidity: "",
      rainfall: "",
      date: "",
      weatherType: "select weather-type"
    });
  };
  const addWeather = async () => {
  const payload = {
    city: form.city,
    temperature: Number(form.temperature),
    humidity: Number(form.humidity),
    rainfall: Number(form.rainfall),
    date: form.date,                 
    weatherType: form.weatherType    
  };

  console.log("SENDING:", payload);

  const res = await fetch("http://localhost:8081/weather", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    alert("Add failed");
    return;
  }

  await res.json();
  alert("Added successfully");
  loadData();
};


  const updateWeather = async () => {
    await fetch(`${BASE_URL}/weather/${form.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    resetForm();
    loadData();
    setMode("VIEW");
  };

  const deleteWeather = async (id) => {
    await fetch(`${BASE_URL}/weather/${id}`, { method: "DELETE" });
    loadData();
  };

  return (
  <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Admin Dashboard</h2>
        <div>
          <button onClick={() => setMode("ADD")}>Add</button>
          <button onClick={() => setMode("UPDATE")}>Update</button>
          <button onClick={() => setMode("DELETE")}>Delete</button>
          <button onClick={onLogout}>Back</button>
        </div>
      </div>

      <hr />

      {mode === "VIEW" && (
        <>
          <h3>Weather Records</h3>
          <table border="1">
            <thead>
              <tr>
                <th>ID</th><th>City</th><th>Temp</th>
                <th>Humidity</th><th>Rainfall</th>
                <th>Date</th><th>Type</th>
              </tr>
            </thead>
            <tbody>
              {data.map(w => (
                <tr key={w.id}>
                  <td>{w.id}</td>
                  <td>{w.city}</td>
                  <td>{w.temperature}</td>
                  <td>{w.humidity}</td>
                  <td>{w.rainfall}</td>
                  <td>{w.date}</td>
                  <td>{w.weatherType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {mode === "ADD" && (
        <>
          <h3>Add Weather Condition</h3>
          <WeatherForm form={form} setForm={setForm} />
          <button onClick={addWeather}>Add</button>
        </>
      )}

      {mode === "UPDATE" && (
        <>
          <h3>Update Weather</h3>
          <table border="1">
            {data.map(w => (
              <tr key={w.id}>
                <td>{w.city}</td>
                <td>
                  <button onClick={() => {
                    setForm(w);
                    setMode("UPDATE_FORM");
                  }}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </table>
        </>
      )}

      {mode === "UPDATE_FORM" && (
        <>
          <h3>Edit Weather</h3>
          <WeatherForm form={form} setForm={setForm} />
          <button onClick={updateWeather}>Update</button>
        </>
      )}

      {mode === "DELETE" && (
        <>
          <h3>Delete Weather</h3>
          <table border="1">
            {data.map(w => (
              <tr key={w.id}>
                <td>{w.city}</td>
                <td>
                  <button onClick={() => deleteWeather(w.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </table>
        </>
      )}

    </div>
  );
}

function WeatherForm({ form, setForm }) {
  return (
    <>
      <input placeholder="City" value={form.city}
        onChange={e => setForm({ ...form, city: e.target.value })} />

      <input placeholder="Temp" value={form.temperature}
        onChange={e => setForm({ ...form, temperature: e.target.value })} />

      <input placeholder="Humidity" value={form.humidity}
        onChange={e => setForm({ ...form, humidity: e.target.value })} />

      <input placeholder="Rainfall" value={form.rainfall}
        onChange={e => setForm({ ...form, rainfall: e.target.value })} />

      <input type="date" value={form.date}
        onChange={e => setForm({ ...form, date: e.target.value })} />

      <select value={form.weatherType}
        onChange={e => setForm({ ...form, weatherType: e.target.value })}>
        <option>select weather-type</option>
        <option>SUNNY</option>
        <option>RAINY</option>
        <option>CLOUDY</option>
        <option>WINDY</option>
      </select>
    </>
  );
}

export default Admin;
