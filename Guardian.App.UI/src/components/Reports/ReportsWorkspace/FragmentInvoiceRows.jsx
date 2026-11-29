import { money } from "../../../utils/money";
import { SkeletonBlock } from "../../Loading/SkeletonBlock";
import { getDate, formatMonth } from "../../../utils/time";

export function FragmentInvoiceRows({
  invoice,
  columns,
  expanded,
  details,
  onToggle,
}) {
  return (
    <>
      <tr>
        {columns.map(([key]) => (
          <td key={key}>
            {key === "totalAmount"
              ? money(invoice[key])
              : key === "invoiceDate" || key === "dueDate"
                ? getDate(invoice[key])?.toLocaleDateString() || "—"
                : key === "billingPeriodStart"
                  ? invoice.period || formatMonth(invoice[key])
                  : invoice[key] || "—"}
          </td>
        ))}
        <td className="reports-details-cell">
          <button
            type="button"
            className="reports-details-button"
            onClick={onToggle}>
            {expanded ? "Hide" : "View details"}
          </button>
        </td>
      </tr>
      {expanded && (
        <tr className="reports-detail-row">
          <td colSpan={columns.length + 1}>
            {details === undefined ? (
              <div
                className="reports-detail-skeleton"
                role="status"
                aria-label="Loading invoice details">
                <span className="sr-only">Loading invoice details</span>
                <SkeletonBlock className="reports-detail-skeleton-line" />
                <SkeletonBlock className="reports-detail-skeleton-line short" />
              </div>
            ) : details === null ? (
              "Invoice details could not be loaded."
            ) : details.length ? (
              <div className="reports-detail-list">
                {details.map((line, index) => (
                  <span key={`${line.assetNumber}-${index}`}>
                    {line.assetNumber || "Asset"} ·{" "}
                    {line.description || line.fleet || "Invoice item"} · Qty{" "}
                    {line.quantity} · {money(line.amount)}
                  </span>
                ))}
              </div>
            ) : (
              "No invoice line items are available."
            )}
          </td>
        </tr>
      )}
    </>
  );
}
