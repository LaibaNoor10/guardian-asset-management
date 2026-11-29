import { money } from "../../../utils/money";
import { reportChartConfig } from "../../../config/reportsConfig";
import { ReportChart } from "./ReportChart";
import { SortableHeader } from "./SortableHeader";
import { Pagination } from "./Pagination";

export function GroupedReportTable({
  report,
  rows,
  chartRows,
  sort,
  onSort,
  page,
  totalPages,
  onPage,
}) {
  const chartConfig = reportChartConfig[report];
  const amountReport = [
    "billing-trend",
    "invoice-status",
    "customer-billing",
  ].includes(report);
  const monthlyReport = chartConfig.type === "bar";
  const acquisitionReport = report === "asset-acquisition";
  const chartData = monthlyReport
    ? [...chartRows].sort((left, right) => left.sortValue - right.sortValue)
    : chartRows;
  const maximum = chartData.reduce(
    (value, row) => Math.max(value, Number(row[chartConfig.metric]) || 0),
    1,
  );
  const chartTotal = chartData.reduce(
    (total, row) => total + (Number(row[chartConfig.metric]) || 0),
    0,
  );

  return (
    <>
      {chartConfig.type !== "table" && (
        <ReportChart
          config={chartConfig}
          rows={chartData}
          maximum={maximum}
          total={chartTotal}
        />
      )}
      <div className="reports-table-wrap">
        <table className="reports-table">
          <thead>
            <tr>
              <SortableHeader
                label={monthlyReport ? "Month" : "Group"}
                sortKey="label"
                sort={sort}
                onSort={onSort}
              />
              <SortableHeader
                label={
                  acquisitionReport
                    ? "Assets added"
                    : amountReport
                      ? "Invoices"
                      : "Assets / invoices"
                }
                sortKey="count"
                sort={sort}
                onSort={onSort}
              />
              {amountReport && (
                <SortableHeader
                  label="Amount"
                  sortKey="amount"
                  sort={sort}
                  onSort={onSort}
                />
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{row.count}</td>
                {amountReport && <td>{money(row.amount)}</td>}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={amountReport ? 3 : 2} className="reports-empty">
                  No matching records.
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
