import { RentalSummaryCard } from "./RentalSummaryCard";
import { InvoiceDetailHeading } from "../InvoiceDetailView/InvoiceDetailHeading";
export function InvoiceDetailView({
  invoice,
  invoiceDetails,
  onBack,
  onSend,
  onPreview,
}) {
  const assetCounts = invoice?.assets || 0;
  const taxAmount = invoice?.taxAmount || 0;
  const invoiceDays = invoice?.invoiceDays || 0;

  return (
    <>
      <button className="billing-back" type="button" onClick={onBack}>
        ← Back to Billing
      </button>

      <InvoiceDetailHeading
        invoice={invoice}
        onSend={onSend}
        onPreview={onPreview}
      />

      <div className="invoice-parties">
        <div>
          <span>Customer</span>
          <strong>{invoice.account}</strong>
        </div>

        <div>
          <span>Invoice date</span>
          <strong>{invoice.invoiceDate}</strong>
        </div>

        <div>
          <span>Invoice status</span>
          <strong>
            {invoice.status}
            {invoice.paidOn ? ` on ${invoice.paidOn}` : ""}
          </strong>
        </div>
      </div>

      <RentalSummaryCard
        assetCounts={assetCounts}
        taxAmount={taxAmount}
        invoiceDays={invoiceDays}
        invoiceDetails={invoiceDetails}
      />
    </>
  );
}
