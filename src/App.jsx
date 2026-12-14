import { useEffect, useMemo, useState } from "react";
import { patientsApi } from "./api/patients.js";
import PatientList from "./components/PatientList.jsx";
import PatientForm from "./components/PatientForm.jsx";
import PatientDetail from "./components/PatientDetail.jsx";


// view: { name: "list" } | { name: "detail", id } | { name: "new" } | { name: "edit", id }
export default function App() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState({ name: "list" });

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setPatients(await patientsApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const current = useMemo(
    () => patients.find((p) => p.id === view.id),
    [patients, view]
  );

  async function handleCreate(data) {
    const created = await patientsApi.create(data);
    await refresh();
    setView({ name: "detail", id: created.id });
  }

  async function handleUpdate(data) {
    await patientsApi.update(view.id, data);
    await refresh();
    setView({ name: "detail", id: view.id });
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this patient record?")) return;
    await patientsApi.remove(id);
    await refresh();
    setView({ name: "list" });
  }

  async function handleAddNote(id, text) {
    await patientsApi.addNote(id, text);
    await refresh();
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 onClick={() => setView({ name: "list" })}>Patient Tracker</h1>
        {view.name === "list" && (
          <button className="btn btn-primary" onClick={() => setView({ name: "new" })}>
            + New patient
          </button>
        )}
      </header>

      <main className="app-main">
        {error && <div className="alert">{error}</div>}

        {view.name === "list" && (
          <PatientList
            patients={patients}
            loading={loading}
            onSelect={(id) => setView({ name: "detail", id })}
          />
        )}

        {view.name === "new" && (
          <PatientForm
            title="New patient"
            onSubmit={handleCreate}
            onCancel={() => setView({ name: "list" })}
          />
        )}

        {view.name === "edit" && current && (
          <PatientForm
            title="Edit patient"
            initial={current}
            onSubmit={handleUpdate}
            onCancel={() => setView({ name: "detail", id: current.id })}
          />
        )}

        {view.name === "detail" && current && (
          <PatientDetail
            patient={current}
            onBack={() => setView({ name: "list" })}
            onEdit={() => setView({ name: "edit", id: current.id })}
            onDelete={() => handleDelete(current.id)}
            onAddNote={(text) => handleAddNote(current.id, text)}
          />
        )}
      </main>
    </div>
  );
}
