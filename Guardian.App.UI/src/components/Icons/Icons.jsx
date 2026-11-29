//Icons for the dashboard statistics cards
export function StatIcon({ type }) {
  const paths = {
    box: "M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9",
    archive: "M4 7h16M6 7v12h12V7M8 4h8l1 3H7l1-3Zm3 7h2",
    card: "M3 6.5h18v11H3v-11ZM3 10h18M7 14h4",
    users:
      "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm5-5a2.5 2.5 0 0 1 0 5m1.5 4h1a3.5 3.5 0 0 1 3.5 3.5V20",
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="stat-icon">
      <path d={paths[type]} />
    </svg>
  );
}
