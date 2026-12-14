import { useState } from "react";
import StatusBadge from "./StatusBadge.jsx";
import { age, formatDate } from "../utils.js";

export default function PatientDetail({ patient: p, onBack, onEdit, onDelete, onAddNote }) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    setSaving(true);
    try {
      await onAddNote(note.trim());
      setNote("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <button className="btn btn-link" onClick={onBack}>
        ← All patients
      </button>

      <div className="card">
        <div className="detail-header">
          <div>
            <h2>
              {p.firstName} {p.lastName}
            </h2>
            <p className="muted">
              {p.sex || "—"} · Age {age(p.dateOfBirth)} · DOB {formatDate(p.dateOfBirth)}
            </p>
          </div>
          <StatusBadge status={p.status} />
        </div>

        <dl className="details">
          <Item label="Phone" value={p.phone} />
          <Item label="Email" value={p.email} />
          <Item label="Primary physician" value={p.primaryPhysician} />
          <Item label="Last visit" value={formatDate(p.lastVisit)} />
          <Item label="Next appointment" value={formatDate(p.nextAppointment)} />
          <Item label="Conditions" value={p.conditions} />
          <Item label="Allergies" value={p.allergies} />
        </dl>

        <div className="actions">
          <button className="btn btn-danger" onClick={onDelete}>
            Delete
          </button>
          <button className="btn btn-primary" onClick={onEdit}>
            Edit
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Notes</h3>
        <form className="note-form" onSubmit={submitNote}>
          <textarea
            className="input"
            rows={3}
            placeholder="Add a visit note…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button className="btn btn-primary" disabled={saving || !note.trim()}>
            {saving ? "Adding…" : "Add note"}
          </button>
        </form>

        {(p.notes || []).length === 0 ? (
          <p className="muted">No notes yet.</p>
        ) : (
          <ul className="notes">
            {p.notes.map((n) => (
              <li key={n.id}>
                <span className="muted small">{new Date(n.createdAt).toLocaleString()}</span>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Item({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}
