import { Pagination } from "./Pagination";
import { SortableHeader } from "./SortableHeader";

export function RecentActivityReportTable({
  rows,
  sort,
  onSort,
  page,
  totalPages,
  onPage,
}) {
  return (
    <>
      <div className="reports-table-wrap">
        <table className="reports-table">
          <thead>
            <tr>
              <SortableHeader
                label="Activity"
                sortKey="title"
                sort={sort}
                onSort={onSort}
              />
              <SortableHeader
                label="Details"
                sortKey="detail"
                sort={sort}
                onSort={onSort}
              />
              <SortableHeader
                label="When"
                sortKey="sortValue"
                sort={sort}
                onSort={onSort}
              />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.auditLogID ?? `${row.title}-${row.time}`}>
                <td>{row.title}</td>
                <td>{row.detail}</td>
                <td>{row.time}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={3} className="reports-empty">
                  No recent activity records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={totalPages} onPage={onPage} />
    </>
  );
}
