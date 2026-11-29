import { money } from "../../../utils/money";
import { SkeletonBlock } from "../../Loading/SkeletonBlock";

export function RentalSummaryCard({
  assetCounts,
  taxAmount,
  invoiceDays,
  invoiceDetails,
}) {
  if (!invoiceDetails) {
    return (
      <section
        className="invoice-breakdown dashboard-card rental-summary-loading"
        role="status"
        aria-label="Loading rental summary">
        <span className="sr-only">Loading rental summary</span>
        <div className="card-heading">
          <div>
            <SkeletonBlock className="rental-skeleton-kicker" />
            <SkeletonBlock className="rental-skeleton-heading" />
          </div>
          <SkeletonBlock className="rental-skeleton-count" />
        </div>
        <div className="rental-skeleton-table">
          {Array.from({ length: 4 }, (_, row) => (
            <div className="rental-skeleton-row" key={row}>
              {Array.from({ length: 4 }, (_, cell) => (
                <SkeletonBlock
                  className="rental-skeleton-cell"
                  key={cell}
                />
              ))}
            </div>
          ))}
        </div>
      </section>
    );
  }
  const subtotal =
    invoiceDetails?.reduce((sum, item) => sum + Number(item.amount || 0), 0) ||
    0;
  return (
    <section className="invoice-breakdown dashboard-card">
      <div className="card-heading">
        <div>
          <p className="card-kicker">Asset-level billing</p>
          <h2>Rental summary</h2>
        </div>
        <span className="asset-count">{assetCounts} billable assets</span>
      </div>
      <div className="invoice-table-wrap">
        <table className="invoice-table detail-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Fleet</th>
              <th>Description</th>
              <th>Days</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoiceDetails?.map((item) => (
              <tr key={item.assetNumber}>
                <td>{item.assetNumber}</td>
                <td>{item.fleet}</td>
                <td>{item.description}</td>
                <td>{invoiceDays}</td>
                <td>{money(item.rate)}</td>
                <td>{money(item.amount)}</td>
              </tr>
            ))}
            {invoiceDetails?.length > 5 && (
              <tr className="more-assets-row">
                <td colSpan="6">
                  + {invoiceDetails.length - 5} more assets included in this
                  invoice
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="invoice-totals">
        <div>
          <span>Subtotal</span>
          <strong>{money(subtotal)}</strong>
        </div>
        <div>
          <span>Tax (5%)</span>
          <strong>{money(taxAmount)}</strong>
        </div>
        <div className="invoice-grand-total">
          <span>Total</span>
          <strong>{money(subtotal + taxAmount)}</strong>
        </div>
      </div>
    </section>
  );
}
