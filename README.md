# Patient Tracker (frontend)

A basic React + Vite patient tracker: list with search, status filters and sorting; patient detail with visit notes; create / edit / delete.

## Run it

```bash
npm install
npm run dev
```

Out of the box it uses mock data stored in `localStorage` (three seeded patients), so it works with no backend.

## Project layout

```
src/
  api/patients.js       # the ONLY place that touches data — swap mock ↔ HTTP here
  components/
    PatientList.jsx     # table, search, status filter, sort
    PatientDetail.jsx   # profile + notes
    PatientForm.jsx     # create / edit
    StatusBadge.jsx
  App.jsx               # simple view switching (no router)
  utils.js              # date helpers
  styles.css            # plain theme; tweak the CSS variables at the top
```

## Adding a backend

1. Build an API that follows the REST contract documented at the top of `src/api/patients.js` (`/api/patients`, `/api/patients/:id`, `/api/patients/:id/notes`).
2. Copy `.env.example` to `.env` and set `VITE_API_MODE=http`.
3. In dev, Vite proxies `/api` to `http://localhost:8000` (change it in `vite.config.js`). In production, set `VITE_API_BASE_URL` to your API's URL.

Field names are camelCase; if your backend uses snake_case (Django/Rails defaults), either serialize to camelCase or add a small mapping in `httpApi`.

## Before real patient data

This is a demo UI with no authentication. Anything holding real patient information needs auth, access control, audit logging, encryption, and HIPAA-compliant hosting on the backend side.
