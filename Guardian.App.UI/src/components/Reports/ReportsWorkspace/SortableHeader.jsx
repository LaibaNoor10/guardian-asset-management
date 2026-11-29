export function SortableHeader({ label, sortKey, sort, onSort }) {
  return (
    <th
      aria-sort={
        sort.key === sortKey
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }>
      <button
        type="button"
        className="reports-sort-button"
        onClick={() => onSort(sortKey)}>
        {label}
        {sort.key === sortKey ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
}
