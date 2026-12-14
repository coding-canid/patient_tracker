// Single data-access layer for patients.
// Components only call these functions, so swapping in a real backend
// means changing this file (or setting VITE_API_MODE=http) — nothing else.
//
// Expected REST contract for a backend:
//   GET    /api/patients          -> Patient[]
//   GET    /api/patients/:id      -> Patient
//   POST   /api/patients          -> Patient   (body: Patient without id)
//   PUT    /api/patients/:id      -> Patient   (body: Patient fields)
//   DELETE /api/patients/:id      -> 204
//   POST   /api/patients/:id/notes -> Note    (body: { text })
//
// Patient: { id, firstName, lastName, dateOfBirth, sex, phone, email,
//            status, primaryPhysician, conditions, allergies,
//            lastVisit, nextAppointment, notes: Note[] }
// Note:    { id, text, createdAt }

const MODE = import.meta.env.VITE_API_MODE || "mock";
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

/* ---------------- HTTP implementation ---------------- */

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const message = await res.text().catch(() => "");
    throw new Error(message || `Request failed: ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

const httpApi = {
  list: () => request("/patients"),
  get: (id) => request(`/patients/${id}`),
  create: (data) => request("/patients", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/patients/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/patients/${id}`, { method: "DELETE" }),
  addNote: (id, text) =>
    request(`/patients/${id}/notes`, { method: "POST", body: JSON.stringify({ text }) }),
};

/* ---------------- Mock implementation (localStorage) ---------------- */

const STORAGE_KEY = "patient-tracker.patients";

const SEED = [
  {
    id: "p1",
    firstName: "Maria",
    lastName: "Lopez",
    dateOfBirth: "1984-03-12",
    sex: "Female",
    phone: "555-0101",
    email: "maria.lopez@example.com",
    status: "Active",
    primaryPhysician: "Dr. Chen",
    conditions: "Hypertension",
    allergies: "Penicillin",
    lastVisit: "2026-11-20",
    nextAppointment: "2026-12-22",
    notes: [{ id: "n1", text: "BP improving on current medication.", createdAt: "2026-11-20T15:00:00Z" }],
  },
  {
    id: "p2",
    firstName: "James",
    lastName: "Okafor",
    dateOfBirth: "1957-07-30",
    sex: "Male",
    phone: "555-0144",
    email: "j.okafor@example.com",
    status: "Follow-up",
    primaryPhysician: "Dr. Patel",
    conditions: "Type 2 diabetes",
    allergies: "",
    lastVisit: "2026-12-01",
    nextAppointment: "2026-12-15",
    notes: [],
  },
  {
    id: "p3",
    firstName: "Aiko",
    lastName: "Tanaka",
    dateOfBirth: "1999-01-05",
    sex: "Female",
    phone: "555-0188",
    email: "aiko.t@example.com",
    status: "Discharged",
    primaryPhysician: "Dr. Chen",
    conditions: "Ankle sprain",
    allergies: "Latex",
    lastVisit: "2026-10-02",
    nextAppointment: "",
    notes: [],
  },
];

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to seed */
  }
  save(SEED);
  return structuredClone(SEED);
}

function save(patients) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch {
    /* storage unavailable — data lives in memory only */
  }
}

const uid = () => Math.random().toString(36).slice(2, 10);
const delay = (value) => new Promise((r) => setTimeout(() => r(structuredClone(value)), 150));

function findOrThrow(patients, id) {
  const p = patients.find((x) => x.id === id);
  if (!p) throw new Error("Patient not found");
  return p;
}

const mockApi = {
  async list() {
    return delay(load());
  },
  async get(id) {
    return delay(findOrThrow(load(), id));
  },
  async create(data) {
    const patients = load();
    const patient = { ...data, id: uid(), notes: [] };
    patients.push(patient);
    save(patients);
    return delay(patient);
  },
  async update(id, data) {
    const patients = load();
    const idx = patients.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Patient not found");
    patients[idx] = { ...patients[idx], ...data, id };
    save(patients);
    return delay(patients[idx]);
  },
  async remove(id) {
    save(load().filter((p) => p.id !== id));
    return delay(null);
  },
  async addNote(id, text) {
    const patients = load();
    const patient = findOrThrow(patients, id);
    const note = { id: uid(), text, createdAt: new Date().toISOString() };
    patient.notes = [note, ...(patient.notes || [])];
    save(patients);
    return delay(note);
  },
};

export const patientsApi = MODE === "http" ? httpApi : mockApi;
