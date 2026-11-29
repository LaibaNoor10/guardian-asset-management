import { FragmentInvoiceRows } from "./FragmentInvoiceRows";
import { Pagination } from "./Pagination";
import { SortableHeader } from "./SortableHeader";

export function InvoiceReportTable({
  rows,
  report,
  expandedInvoice,
  invoiceDetails,
  onToggleDetails,
  sort,
  onSort,
  page,
  totalPages,
  onPage,
  reportColumns,
}) {
  const columns = reportColumns(report);
  return (
    <>
      <div className="reports-table-wrap">
        <table className="reports-table">
          <thead>
            <tr>
              {columns.map(([key, label]) => (
                <SortableHeader
                  key={key}
                  label={label}
                  sortKey={key}
                  sort={sort}
                  onSort={onSort}
                />
              ))}
              <th className="reports-details-heading">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((invoice) => (
              <FragmentInvoiceRows
                key={invoice.invoiceID}
                invoice={invoice}
                columns={columns}
                expanded={expandedInvoice === invoice.invoiceID}
                details={invoiceDetails[invoice.invoiceID]}
                onToggle={() => onToggleDetails(invoice.invoiceID)}
              />
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length + 1} className="reports-empty">
                  No matching invoices.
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
