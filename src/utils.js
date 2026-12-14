export const STATUSES = ["Active", "Follow-up", "Inpatient", "Discharged"];

// Dates are stored as "YYYY-MM-DD"; parse as local dates to avoid timezone shifts.
function parseDate(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(str) {
  const d = parseDate(str);
  return d ? d.toLocaleDateString() : "—";
}

export function age(dob) {
  const d = parseDate(dob);
  if (!d) return "—";
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  const beforeBirthday =
    now.getMonth() < d.getMonth() ||
    (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
  if (beforeBirthday) years -= 1;
  return years;
}
