export default function StatusBadge({ status }) {
  const key = (status || "unknown").toLowerCase().replace(/[^a-z]/g, "");
  return <span className={`badge badge-${key}`}>{status || "Unknown"}</span>;
}
