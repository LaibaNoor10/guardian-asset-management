export function StatusBadge({ status }) {
  return (
    <span className={`invoice-status ${status.toLowerCase()}`}>{status}</span>
  );
}
