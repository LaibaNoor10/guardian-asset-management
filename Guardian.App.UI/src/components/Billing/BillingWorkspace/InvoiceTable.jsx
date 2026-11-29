import { useEffect, useRef } from "react";
import { money } from "../../../utils/money";
import { StatusBadge } from "../../Layout/StatusBadge";
export function InvoiceTable({
  visibleInvoices,
  setSelectedInvoice,
  selectedInvoiceIDs,
  setSelectedInvoiceIDs,
  currentPage,
  pageSize,
}) {
  const pageInvoices = visibleInvoices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectVisibleRef = useRef(null);
  const selectedVisibleCount = pageInvoices.filter((invoice) =>
    selectedInvoiceIDs.includes(invoice.invoiceID),
  ).length;
  const allVisibleSelected =
    pageInvoices.length > 0 && selectedVisibleCount === pageInvoices.length;

  useEffect(() => {
    if (selectVisibleRef.current) {
      selectVisibleRef.current.indeterminate =
        selectedVisibleCount > 0 && !allVisibleSelected;
    }
  }, [allVisibleSelected, selectedVisibleCount]);

  function toggleVisibleInvoices() {
    const visibleIDs = pageInvoices.map((invoice) => invoice.invoiceID);
    setSelectedInvoiceIDs((selected) =>
      allVisibleSelected
        ? selected.filter((invoiceID) => !visibleIDs.includes(invoiceID))
        : [...new Set([...selected, ...visibleIDs])],
    );
  }

  function toggleInvoice(invoiceID) {
    setSelectedInvoiceIDs((selected) =>
      selected.includes(invoiceID)
        ? selected.filter((selectedID) => selectedID !== invoiceID)
        : [...selected, invoiceID],
    );
  }

  return (
    <div className="invoice-table-wrap">
      <table className="invoice-table">
        <thead>
          <tr>
            <th>
              <input
                ref={selectVisibleRef}
                aria-label="Select all invoices in the current filtered results"
                title="Select all invoices in the current filtered results"
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleVisibleInvoices}
              />
            </th>
            <th>Invoice</th>
            <th>Account</th>
            <th>Period</th>
            <th>Assets</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {pageInvoices.map((invoice) => (
            <tr
              key={invoice.invoiceID}
              className={
                selectedInvoiceIDs.includes(invoice.invoiceID)
                  ? "invoice-row-selected"
                  : undefined
              }>
              <td>
                <input
                  aria-label={`Select invoice ${invoice.invoiceNumber}`}
                  type="checkbox"
                  checked={selectedInvoiceIDs.includes(invoice.invoiceID)}
                  onChange={() => toggleInvoice(invoice.invoiceID)}
                />
              </td>
              <td>
                <div className="invoice-number-cell">
                  <button
                    className="invoice-link"
                    type="button"
                    onClick={() => setSelectedInvoice(invoice.invoiceID)}>
                    {invoice.invoiceNumber}
                  </button>
                </div>
              </td>
              <td>{invoice.account}</td>
              <td>{invoice.period}</td>
              <td>{invoice.assets}</td>
              <td className="amount-cell">{money(invoice.totalAmount)}</td>
              <td>
                <StatusBadge status={invoice.status} />
              </td>
            </tr>
          ))}
          {visibleInvoices.length === 0 && (
            <tr>
              <td className="empty-state" colSpan="7">
                No invoices match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
