import { useEffect, useState } from "react";
import { money } from "../../utils/money";
import { generateBillingPeriods } from "../../utils/time";
import { SkeletonBlock } from "../Loading/SkeletonBlock";
import { getBulkInvoicePreview } from "../../services/billingService";

export function GenerateInvoiceModal({
  setIsGenerateOpen,
  onGenerate,
  isGenerating,
}) {
  const [billingPeriod, setBillingPeriod] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [preview, setPreview] = useState({
    totalAssets: 0,
    totalCustomers: 0,
    totalInvoices: 0,
    subTotal: 0,
    taxAmount: 0,
    totalAmount: 0,
    isBulkInvoiceGenerated: false,
    hasContracts: false,
  });

  const [loading, setLoading] = useState(true);
  const [previewError, setPreviewError] = useState(null);

  useEffect(() => {
    let isCurrentRequest = true;

    const loadPreview = async () => {
      try {
        setLoading(true);
        setPreviewError(null);
        const data = await getBulkInvoicePreview(`${billingPeriod}-01`);

        if (isCurrentRequest) {
          setPreview(data.invoicePreview);
        }
      } catch (error) {
        if (isCurrentRequest) {
          console.error(error);
          setPreviewError("Unable to load the invoice preview. Please try again.");
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false);
        }
      }
    };

    loadPreview();

    return () => {
      isCurrentRequest = false;
    };
  }, [billingPeriod]);

  const billingPeriods = generateBillingPeriods();

  return (
    <div className="billing-modal-backdrop" role="presentation">
      <section
        className="billing-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="generate-invoice-title">
        <div className="modal-heading">
          <div>
            <p className="card-kicker">New billing document</p>
            <h2 id="generate-invoice-title">Generate Invoice</h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsGenerateOpen(false)}>
            ×
          </button>
        </div>
        {!loading && preview.isBulkInvoiceGenerated && (
          <p className="invoice-generated-alert" role="status">
            Invoices has already been generated for this billing period.
          </p>
        )}
        {!loading && !previewError && !preview.hasContracts && (
          <p className="invoice-generated-alert" role="status">
            No contracts are available for billing in this period. Select a
            different billing period to generate invoices.
          </p>
        )}
        <label>
          Billing period
          <select
            value={billingPeriod}
            onChange={(e) => {
              setLoading(true);
              setPreviewError(null);
              setBillingPeriod(e.target.value);
            }}>
            {billingPeriods.map((period) => (
              <option key={period.value} value={period.value}>
                {period.label}
              </option>
            ))}
          </select>
        </label>
        {loading ? (
          <div
            className="billing-preview-skeleton"
            role="status"
            aria-label="Loading invoice preview">
            <span className="sr-only">Loading invoice preview</span>
            <div className="billing-preview-skeleton-metrics">
              {[0, 1].map((item) => (
                <div className="billing-preview-skeleton-card" key={item}>
                  <SkeletonBlock className="billing-preview-skeleton-label" />
                  <SkeletonBlock className="billing-preview-skeleton-value" />
                  <SkeletonBlock className="billing-preview-skeleton-caption" />
                </div>
              ))}
            </div>
            <div className="billing-preview-skeleton-total">
              <SkeletonBlock className="billing-preview-skeleton-label" />
              {[0, 1, 2].map((item) => (
                <div className="billing-preview-skeleton-total-row" key={item}>
                  <SkeletonBlock className="billing-preview-skeleton-total-label" />
                  <SkeletonBlock className="billing-preview-skeleton-total-value" />
                </div>
              ))}
            </div>
          </div>
        ) : previewError ? (
          <p className="invoice-generated-alert" role="alert">
            {previewError}
          </p>
        ) : (
          <div className="generation-summary">
            <div className="generation-metric">
              <span>Billable assets</span>
              <strong>{preview.totalAssets}</strong>
              <small>Eligible for billing</small>
            </div>
            <div className="generation-metric">
              <span>Customers</span>
              <strong>{preview.totalAccounts}</strong>
              <small>With active assets</small>
            </div>
            <div className="generation-total">
              <span>Estimated total</span>
              <div className="generation-total-row">
                <span>Subtotal</span>
                <strong>{money(preview.subTotal)}</strong>
              </div>
              <div className="generation-total-row">
                <span>Tax (5%)</span>
                <strong>{money(preview.taxAmount)}</strong>
              </div>
              <div className="generation-grand-total">
                <strong>Estimated total</strong>
                <strong>{money(preview.totalAmount)}</strong>
              </div>
            </div>
            <p className="billing-generation-note">
              Invoices will be generated for all eligible customers with active
              billable assets for the selected billing period.
            </p>
          </div>
        )}
        <div className="modal-actions">
          <button
            className="secondary-action"
            type="button"
            onClick={() => setIsGenerateOpen(false)}>
            Cancel
          </button>
          <button
            disabled={
              isGenerating ||
              loading ||
              Boolean(previewError) ||
              !preview.hasContracts ||
              preview.isBulkInvoiceGenerated
            }
            className="dashboard-action"
            type="button"
            onClick={() => onGenerate(billingPeriod)}>
            {isGenerating ? "Generating..." : "Generate Invoice"}
          </button>
        </div>
      </section>
    </div>
  );
}
