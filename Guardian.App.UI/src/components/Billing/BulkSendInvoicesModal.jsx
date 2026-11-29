import { useEffect, useState } from "react";
import { money } from "../../utils/money";
import { SkeletonBlock } from "../Loading/SkeletonBlock";
import { previewBulkInvoiceSend } from "../../services/billingService";

export function BulkSendInvoicesModal({ invoiceIDs, onClose, onSend }) {
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadPreview() {
      setIsLoadingPreview(true);
      setPreviewError(null);

      try {
        const data = await previewBulkInvoiceSend(invoiceIDs);

        if (isCurrent) {
          setPreview(data);
        }
      } catch (error) {
        if (isCurrent) {
          setPreviewError(
            error?.response?.data?.message ||
              "Unable to check invoice eligibility. Please try again.",
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoadingPreview(false);
        }
      }
    }

    loadPreview();
    return () => {
      isCurrent = false;
    };
  }, [invoiceIDs, retryCount]);

  async function handleSend() {
    setIsSending(true);
    setSendError(null);

    try {
      setResult(await onSend(invoiceIDs));
    } catch (error) {
      setSendError(
        error?.response?.data?.message ||
          "Unable to send the selected invoices. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  const isComplete = result !== null;

  return (
    <div className="billing-modal-backdrop" role="presentation">
      <section
        className="billing-modal bulk-send-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-send-title">
        <div className="modal-heading">
          <div>
            <p className="card-kicker">Bulk invoice delivery</p>
            <h2 id="bulk-send-title">
              {isComplete ? "Bulk send summary" : "Send invoices to customers"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={isSending}
            onClick={onClose}>
            ×
          </button>
        </div>

        {isLoadingPreview ? (
          <div
            className="billing-preview-skeleton bulk-preview-skeleton"
            role="status"
            aria-label="Checking invoice eligibility">
            <span className="sr-only">Checking invoice eligibility</span>
            <SkeletonBlock className="bulk-preview-skeleton-heading" />
            <SkeletonBlock className="bulk-preview-skeleton-copy" />
            <div className="bulk-preview-skeleton-card">
              <SkeletonBlock className="bulk-preview-skeleton-copy" />
              <SkeletonBlock className="bulk-preview-skeleton-copy short" />
              <SkeletonBlock className="bulk-preview-skeleton-copy" />
            </div>
          </div>
        ) : previewError ? (
          <div>
            <p className="invoice-generated-alert" role="alert">
              {previewError}
            </p>
            <button
              className="secondary-action"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}>
              Try again
            </button>
          </div>
        ) : isComplete ? (
          <>
            <p className="bulk-send-summary-message" role="status">
              Sent {result.successCount} of {result.totalInvoices} selected
              invoices. {result.failureCount}{" "}
              {result.failureCount === 1 ? "was" : "were"} not sent.
            </p>
            {result.results.some((invoice) => !invoice.isEligible) && (
              <p
                className="invoice-generated-alert bulk-send-warning-banner"
                role="alert">
                Eligibility changed after the preview. Ineligible invoices were
                skipped; the updated reasons are shown below.
              </p>
            )}
            {result.refreshWarning && (
              <p
                className="invoice-generated-alert bulk-send-warning-banner"
                role="alert">
                Invoices were processed, but the list could not be refreshed.
                Refresh the page to see the latest statuses.
              </p>
            )}
            <ul className="bulk-send-results">
              {result.results.map((invoice) => (
                <li className="bulk-send-invoice-row" key={invoice.invoiceID}>
                  <div className="bulk-send-invoice-identity">
                    <strong>
                      {invoice.invoiceNumber || `Invoice #${invoice.invoiceID}`}
                    </strong>
                    <span>
                      {invoice.customerName || "Customer unavailable"}
                    </span>
                  </div>
                  <span
                    className={`bulk-send-status ${
                      invoice.isSuccess
                        ? "eligible"
                        : invoice.isEligible
                          ? "send-failure"
                          : "ineligible"
                    }`}>
                    {invoice.isSuccess ? "Sent" : invoice.message}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="bulk-send-description">
              Review the selected invoices before sending.
            </p>
            <div className="generation-summary bulk-send-summary">
              <div className="generation-metric">
                <span>Total selected</span>
                <strong>{preview.totalInvoices} invoices</strong>
              </div>
              <div className="generation-metric">
                <span>Eligible to send</span>
                <strong>{preview.eligibleCount} invoices</strong>
              </div>
              <div className="generation-metric">
                <span>Ineligible</span>
                <strong>{preview.ineligibleCount} invoices</strong>
              </div>
              <div className="generation-metric bulk-send-amount">
                <span>Total invoice value</span>
                <strong>{money(preview.totalAmount)}</strong>
              </div>
            </div>
            <ul
              className="bulk-send-invoice-list"
              aria-label="Selected invoices">
              {preview.invoices.map((invoice) => (
                <li className="bulk-send-invoice-row" key={invoice.invoiceID}>
                  <div className="bulk-send-invoice-identity">
                    <strong>
                      {invoice.invoiceNumber || `Invoice #${invoice.invoiceID}`}
                    </strong>
                    <span>
                      {invoice.customerName || "Customer unavailable"}
                    </span>
                  </div>
                  <span
                    className={`bulk-send-status ${
                      invoice.isEligible ? "eligible" : "ineligible"
                    }`}>
                    {invoice.isEligible ? "Eligible to send" : invoice.message}
                  </span>
                </li>
              ))}
            </ul>
            <p className="billing-generation-note">
              Only eligible invoices will be emailed. Ineligible invoices will
              be skipped, with the reason shown above.
            </p>
            {sendError && (
              <p className="invoice-generated-alert" role="alert">
                {sendError}
              </p>
            )}
          </>
        )}

        <div className="modal-actions">
          <button
            className="secondary-action"
            type="button"
            disabled={isSending}
            onClick={onClose}>
            {isComplete ? "Done" : "Cancel"}
          </button>
          {!isComplete && !previewError && (
            <button
              className="dashboard-action"
              type="button"
              disabled={
                isLoadingPreview ||
                isSending ||
                !preview ||
                preview.eligibleCount === 0
              }
              onClick={handleSend}>
              {isSending
                ? "Sending invoices..."
                : `Send ${preview?.eligibleCount ?? 0} ${
                    (preview?.eligibleCount ?? 0) === 1 ? "Invoice" : "Invoices"
                  }`}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
