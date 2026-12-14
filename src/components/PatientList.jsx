import { useMemo, useState } from "react";
import { STATUSES, age, formatDate } from "../utils.js";
import StatusBadge from "./StatusBadge.jsx";


export default function PatientList({ patients, loading, onSelect }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState("lastName");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients
      .filter((p) => status === "All" || p.status === status)
      .filter(
        (p) =>
          !q ||
          `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
          (p.conditions || "").toLowerCase().includes(q) ||
          (p.primaryPhysician || "").toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const av = a[sortBy] || "￿"; // empty values sort last
        const bv = b[sortBy] || "￿";
        return av.localeCompare(bv);
      });
  }, [patients, query, status, sortBy]);

  const counts = useMemo(() => {
    const c = { All: patients.length };
    STATUSES.forEach((s) => (c[s] = patients.filter((p) => p.status === s).length));
    return c;
  }, [patients]);

  return (
    <section>
      <div className="stats">
        {["All", ...STATUSES].map((s) => (
          <button
            key={s}
            className={`stat ${status === s ? "stat-active" : ""}`}
            onClick={() => setStatus(s)}
          >
            <span className="stat-value">{counts[s] ?? 0}</span>
            <span className="stat-label">{s === "All" ? "All patients" : s}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Search name, condition, physician…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="lastName">Sort: Last name</option>
          <option value="nextAppointment">Sort: Next appointment</option>
          <option value="lastVisit">Sort: Last visit</option>
        </select>
      </div>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="muted">No patients match.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Age</th>
              <th>Status</th>
              <th>Condition(s)</th>
              <th>Physician</th>
              <th>Last visit</th>
              <th>Next appt.</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} onClick={() => onSelect(p.id)} className="row-link">
                <td>
                  {p.lastName}, {p.firstName}
                </td>
                <td>{age(p.dateOfBirth)}</td>
                <td>
                  <StatusBadge status={p.status} />
                </td>
                <td>{p.conditions || "—"}</td>
                <td>{p.primaryPhysician || "—"}</td>
                <td>{formatDate(p.lastVisit)}</td>
                <td>{formatDate(p.nextAppointment)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
