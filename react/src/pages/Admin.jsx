import { useEffect, useMemo, useState } from "react";
import {
  getWeather,
  addWeather,
  updateWeather,
  deleteWeather,
  clearToken,
  ApiError,
} from "../services/api";
import { showToast } from "../utils/toastBus";
import { filterAndSort, paginate } from "../utils/weatherTable";
import ConfirmModal from "../components/ConfirmModal";

const emptyForm = {
  city: "",
  temperature: "",
  humidity: "",
  rainfall: "",
  date: "",
  weatherType: "",
};

const PAGE_SIZE = 5;

const columns = [
  { key: "city", label: "City" },
  { key: "temperature", label: "Temp" },
  { key: "humidity", label: "Humidity" },
  { key: "rainfall", label: "Rainfall" },
  { key: "date", label: "Date" },
  { key: "weatherType", label: "Type" },
];

function Admin({ onLogout }) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getWeather();
      setData(result);
    } catch (err) {
      console.error(err);
      setError("Could not load weather records. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleRows = useMemo(
    () => filterAndSort(data, { search, typeFilter, sort }),
    [data, search, typeFilter, sort]
  );
  const { pageRows, currentPage, totalPages } = paginate(visibleRows, page, PAGE_SIZE);
  const filtersActive = search.trim() !== "" || typeFilter !== "";

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("");
    setPage(1);
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (record) => {
    setForm({
      city: record.city ?? "",
      temperature: record.temperature ?? "",
      humidity: record.humidity ?? "",
      rainfall: record.rainfall ?? "",
      date: record.date ?? "",
      weatherType: record.weatherType ?? "",
    });
    setEditingId(record.id);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const isFormValid =
    form.city.trim() &&
    form.weatherType &&
    form.date &&
    form.temperature !== "" &&
    form.humidity !== "" &&
    form.rainfall !== "";

  const handleSave = async () => {
    if (!isFormValid) {
      setError("All fields are required");
      return;
    }
    setError("");

    const payload = {
      city: form.city.trim(),
      temperature: Number(form.temperature),
      humidity: Number(form.humidity),
      rainfall: Number(form.rainfall),
      date: form.date,
      weatherType: form.weatherType,
    };

    try {
      if (editingId) {
        await updateWeather(editingId, payload);
        showToast("Weather record updated", "success");
      } else {
        await addWeather(payload);
        showToast("Weather record added", "success");
      }
      closeForm();
      loadData();
    } catch (err) {
      handleApiError(err, "Save failed. Please try again.");
    }
  };

  const confirmDelete = async () => {
    const record = deleteTarget;
    setDeleteTarget(null);
    try {
      await deleteWeather(record.id);
      showToast(`Deleted weather record for ${record.city}`, "success");
      loadData();
    } catch (err) {
      handleApiError(err, "Delete failed. Please try again.");
    }
  };

  const logout = () => {
    clearToken();
    onLogout();
  };

  const handleApiError = (err, fallback) => {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      showToast("Session expired. Please log in again.", "error");
      logout();
      return;
    }
    if (err instanceof ApiError && err.errors) {
      setError(Object.values(err.errors).join(" · "));
      return;
    }
    showToast(err instanceof ApiError ? err.message : fallback, "error");
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <div className="actions">
          <button onClick={openAddForm}>+ Add Weather</button>
          <button className="secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {showForm && (
        <div className="form-panel">
          <h3>{editingId ? "Edit Weather Record" : "Add Weather Record"}</h3>
          <div className="form-grid">
            <input
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <input
              placeholder="Temperature (°C)"
              type="number"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
            />
            <input
              placeholder="Humidity (%)"
              type="number"
              value={form.humidity}
              onChange={(e) => setForm({ ...form, humidity: e.target.value })}
            />
            <input
              placeholder="Rainfall (mm)"
              type="number"
              value={form.rainfall}
              onChange={(e) => setForm({ ...form, rainfall: e.target.value })}
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <select
              value={form.weatherType}
              onChange={(e) => setForm({ ...form, weatherType: e.target.value })}
            >
              <option value="">Select weather type</option>
              <option value="SUNNY">Sunny</option>
              <option value="RAINY">Rainy</option>
              <option value="CLOUDY">Cloudy</option>
              <option value="WINDY">Windy</option>
            </select>
          </div>
          <div className="form-actions">
            <button onClick={handleSave}>{editingId ? "Update" : "Add"}</button>
            <button className="secondary" onClick={closeForm}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <h3 style={{ marginTop: 24 }}>Weather Records</h3>

      {loading ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>City</th>
                <th>Temp</th>
                <th>Humidity</th>
                <th>Rainfall</th>
                <th>Date</th>
                <th>Type</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <td key={j}>
                      <span className="skeleton-bar" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : data.length === 0 ? (
        <p className="no-data">No weather records yet. Add one to get started.</p>
      ) : (
        <>
          <div className="table-toolbar">
            <input
              type="search"
              placeholder="Search by city…"
              aria-label="Search by city"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              aria-label="Filter by weather type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All types</option>
              <option value="SUNNY">Sunny</option>
              <option value="RAINY">Rainy</option>
              <option value="CLOUDY">Cloudy</option>
              <option value="WINDY">Windy</option>
            </select>
            {filtersActive && (
              <button className="secondary" onClick={clearFilters}>
                Clear
              </button>
            )}
            <span className="table-count">
              {filtersActive
                ? `${visibleRows.length} of ${data.length} records`
                : `${data.length} records`}
            </span>
          </div>

          {visibleRows.length === 0 ? (
            <p className="no-data">No records match your filters.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {columns.map((c) => {
                      const active = sort.key === c.key;
                      return (
                        <th
                          key={c.key}
                          aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                        >
                          <button className="sort-btn" onClick={() => toggleSort(c.key)}>
                            {c.label}
                            <span className="sort-arrow" aria-hidden="true">
                              {active ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}
                            </span>
                          </button>
                        </th>
                      );
                    })}
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((w, i) => (
                    <tr key={w.id} style={{ "--i": i }}>
                      <td>{w.city}</td>
                      <td>{w.temperature ?? "-"}°C</td>
                      <td>{w.humidity ?? "-"}%</td>
                      <td>{w.rainfall ?? "-"} mm</td>
                      <td>{w.date}</td>
                      <td>
                        <span className="badge">{w.weatherType}</span>
                      </td>
                      <td>
                        <button className="icon-btn secondary" onClick={() => openEditForm(w)}>
                          Edit
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(w)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="secondary"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                ← Prev
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="secondary"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete weather record?"
        message={
          deleteTarget ? `This will permanently remove the record for ${deleteTarget.city}.` : ""
        }
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Admin;
