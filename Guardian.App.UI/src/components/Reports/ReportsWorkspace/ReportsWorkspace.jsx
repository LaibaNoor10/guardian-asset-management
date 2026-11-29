import { GroupedReportTable } from "./GroupedReportTable";
import { SkeletonBlock } from "../../Loading/SkeletonBlock";
import { InvoiceReportTable } from "./InvoiceReportTable";
import { RecentActivityReportTable } from "./RecentActivityReportTable";

export function ReportsWorkspace({
  selectedReport,
  report,
  filters,
  reportIsAsset,
  search,
  setSearch,
  error,
  loading,
  groupedReport,
  pageRows,
  visibleRows,
  sort,
  toggleSort,
  page,
  totalPages,
  setPage,
  invoiceDetails,
  expandedInvoice,
  toggleInvoiceDetails,
  reportDescriptions,
  reportColumns,
}) {
  return (
    <section className="reports-workspace">
      <div className="reports-table-heading">
        <div>
          <p className="card-kicker">{selectedReport?.group} report</p>
          <h2>{selectedReport?.label}</h2>
          <span className="reports-period-note">
            {reportDescriptions[report]}
          </span>
          <div className="reports-print-filters">
            <strong>Filters:</strong>{" "}
            {[
              filters.fromDate && `From ${filters.fromDate}`,
              filters.toDate && `To ${filters.toDate}`,
              filters.account && `Account: ${filters.account}`,
              reportIsAsset && filters.fleet && `Fleet: ${filters.fleet}`,
              reportIsAsset &&
                filters.assetStatus &&
                `Asset status: ${filters.assetStatus}`,
              !reportIsAsset &&
                filters.billingStatus &&
                `Billing status: ${filters.billingStatus}`,
              search && `Search: ${search}`,
            ]
              .filter(Boolean)
              .join(" · ") || "All available records"}
          </div>
        </div>
        <label className="reports-search">
          <span className="sr-only">Search this report</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search report..."
          />
        </label>
      </div>

      {error && (
        <div className="reports-message error" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <div
          className="reports-skeleton"
          role="status"
          aria-label="Loading report data">
          <span className="sr-only">Loading report data</span>
          {Array.from({ length: 6 }, (_, row) => (
            <div className="reports-skeleton-row" key={row}>
              {Array.from({ length: 5 }, (_, cell) => (
                <SkeletonBlock
                  className={`reports-skeleton-cell cell-${cell}`}
                  key={cell}
                />
              ))}
            </div>
          ))}
        </div>
      ) : report === "recent-activity" ? (
        <RecentActivityReportTable
          rows={pageRows}
          sort={sort}
          onSort={toggleSort}
          page={page}
          totalPages={totalPages}
          onPage={setPage}
        />
      ) : groupedReport ? (
        <GroupedReportTable
          report={report}
          rows={pageRows}
          chartRows={visibleRows}
          sort={sort}
          onSort={toggleSort}
          page={page}
          totalPages={totalPages}
          onPage={setPage}
        />
      ) : (
        <InvoiceReportTable
          rows={pageRows}
          report={report}
          expandedInvoice={expandedInvoice}
          invoiceDetails={invoiceDetails}
          onToggleDetails={toggleInvoiceDetails}
          sort={sort}
          onSort={toggleSort}
          page={page}
          totalPages={totalPages}
          onPage={setPage}
          reportColumns={reportColumns}
        />
      )}
      {!loading && !error && visibleRows.length === 0 && (
        <p className="reports-empty">No records match the selected filters.</p>
      )}
    </section>
  );
}
