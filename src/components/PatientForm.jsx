import { useState } from "react";
import { STATUSES } from "../utils.js";

const EMPTY = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  sex: "",
  phone: "",
  email: "",
  status: "Active",
  primaryPhysician: "",
  conditions: "",
  allergies: "",
  lastVisit: "",
  nextAppointment: "",
};

export default function PatientForm({ title, initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      // eslint-disable-next-line no-unused-vars
      const { id, notes, ...data } = form;
      await onSubmit(data);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{title}</h2>
      {error && <div className="alert">{error}</div>}

      <fieldset>
        <legend>Demographics</legend>
        <div className="grid">
          <Field label="First name *">
            <input className="input" value={form.firstName} onChange={set("firstName")} />
          </Field>
          <Field label="Last name *">
            <input className="input" value={form.lastName} onChange={set("lastName")} />
          </Field>
          <Field label="Date of birth">
            <input className="input" type="date" value={form.dateOfBirth} onChange={set("dateOfBirth")} />
          </Field>
          <Field label="Sex">
            <select className="input" value={form.sex} onChange={set("sex")}>
              <option value="">—</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Phone">
            <input className="input" type="tel" value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="Email">
            <input className="input" type="email" value={form.email} onChange={set("email")} />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>Care</legend>
        <div className="grid">
          <Field label="Status">
            <select className="input" value={form.status} onChange={set("status")}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Primary physician">
            <input className="input" value={form.primaryPhysician} onChange={set("primaryPhysician")} />
          </Field>
          <Field label="Last visit">
            <input className="input" type="date" value={form.lastVisit} onChange={set("lastVisit")} />
          </Field>
          <Field label="Next appointment">
            <input className="input" type="date" value={form.nextAppointment} onChange={set("nextAppointment")} />
          </Field>
          <Field label="Conditions" wide>
            <textarea className="input" rows={2} value={form.conditions} onChange={set("conditions")} />
          </Field>
          <Field label="Allergies" wide>
            <textarea className="input" rows={2} value={form.allergies} onChange={set("allergies")} />
          </Field>
        </div>
      </fieldset>

      <div className="actions">
        <button type="button" className="btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, wide, children }) {
  return (
    <label className={`field ${wide ? "field-wide" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}
