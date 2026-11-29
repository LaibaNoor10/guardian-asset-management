import { money } from "../../utils/money";

export function ReportsSummaryGrid({
  report,
  reportIsAsset,
  reportTotal,
  reportAccounts,
  reportFleets,
  billedAssets,
  filteredInvoiceTotal,
  outstandingTotal,
}) {
  const isActivityReport = report === "recent-activity";

  return (
    <section
      className="reports-summary-grid"
      aria-label="Filtered report summary">
      <article>
        <span>
          {isActivityReport
            ? "Activity records"
            : reportIsAsset
              ? "Assets in report"
              : "Invoices in report"}
        </span>
        <strong>{reportTotal}</strong>
      </article>
      <article>
        <span>
          {isActivityReport
            ? "Accounts tracked"
            : reportIsAsset
              ? "Accounts represented"
              : "Accounts billed"}
        </span>
        <strong>{reportAccounts}</strong>
      </article>
      {isActivityReport ? (
        <>
          <article>
            <span>Event types</span>
            <strong>{Math.min(reportTotal, 6)}</strong>
          </article>
          <article>
            <span>Updated recently</span>
            <strong>{reportTotal > 0 ? "Yes" : "No"}</strong>
          </article>
        </>
      ) : reportIsAsset ? (
        <>
          <article>
            <span>Fleets represented</span>
            <strong>{reportFleets}</strong>
          </article>
          <article>
            <span>Billing-enabled assets</span>
            <strong>{billedAssets}</strong>
          </article>
        </>
      ) : (
        <>
          <article>
            <span>Invoice total</span>
            <strong>{money(filteredInvoiceTotal)}</strong>
          </article>
          <article>
            <span>Outstanding balance</span>
            <strong>{money(outstandingTotal)}</strong>
          </article>
        </>
      )}
    </section>
  );
}
