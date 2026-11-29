import { StatusBadge } from "../../Layout/StatusBadge";

export function InvoiceDetailHeading({ invoice, onSend, onPreview }) {
  const canSend = invoice.status?.toLowerCase() === "generated";

  return (
    <div className="invoice-detail-heading">
      <div>
        <p className="dashboard-eyebrow">Invoice detail</p>
        <h1>Invoice #{invoice.invoiceNumber}</h1>
        <p className="dashboard-subtitle">
          Billing period: {invoice.billingPeriodStart} -{" "}
          {invoice.billingPeriodEnd}
        </p>
      </div>
      <div className="invoice-detail-actions">
        <StatusBadge status={invoice.status} />
        <button
          className="secondary-action"
          type="button"
          onClick={() => onPreview(invoice)}>
          Download PDF
        </button>
        <button
          className="dashboard-action"
          type="button"
          disabled={!canSend}
          title={canSend ? undefined : "Only generated invoices can be sent."}
          onClick={() => onSend(invoice)}>
          Send Invoice
        </button>
      </div>
    </div>
  );
}
