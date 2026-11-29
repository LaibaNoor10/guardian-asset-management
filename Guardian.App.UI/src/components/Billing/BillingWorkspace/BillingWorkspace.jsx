import { BillingToolbar } from "../BillingWorkspace/BillingToolbar";
import { InvoiceTable } from "../BillingWorkspace/InvoiceTable";

export function BillingWorkspace({
  account,
  accounts,
  setAccount,
  searchQuery,
  setSearchQuery,
  setStatus,
  status,
  visibleInvoices,
  billingPeriodLabel,
  setSelectedInvoice,
  selectedInvoiceIDs,
  setSelectedInvoiceIDs,
  onSendSelected,
  onDownloadSelected,
  isDownloadingSelected,
  currentPage,
  pageSize,
  totalPages,
  onPage,
}) {
  return (
    <section className="billing-workspace dashboard-card">
      <BillingToolbar
        account={account}
        accounts={accounts}
        setAccount={setAccount}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        status={status}
        billingPeriodLabel={billingPeriodLabel}
        setStatus={setStatus}
        visibleCount={visibleInvoices.length}
        selectedCount={selectedInvoiceIDs.length}
        onSendSelected={onSendSelected}
        onDownloadSelected={onDownloadSelected}
        isDownloadingSelected={isDownloadingSelected}
      />
      <InvoiceTable
        visibleInvoices={visibleInvoices}
        setSelectedInvoice={setSelectedInvoice}
        selectedInvoiceIDs={selectedInvoiceIDs}
        setSelectedInvoiceIDs={setSelectedInvoiceIDs}
        currentPage={currentPage}
        pageSize={pageSize}
      />
      <div className="billing-pagination" aria-label="Invoice pagination">
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <div>
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPage(currentPage - 1)}>
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPage(currentPage + 1)}>
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
