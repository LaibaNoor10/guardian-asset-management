export function BillingToolbar({
  account,
  accounts,
  setAccount,
  searchQuery,
  setSearchQuery,
  status,
  setStatus,
  billingPeriodLabel,
  visibleCount,
  selectedCount,
  onSendSelected,
  onDownloadSelected,
  isDownloadingSelected,
}) {
  return (
    <>
      <div className="billing-toolbar">
        <div className="invoice-management-heading">
          <p className="card-kicker">{billingPeriodLabel.toUpperCase()}</p>
          <h2>Invoice Management</h2>
        </div>
        <div className="billing-filters">
          <label className="invoice-search">
            <span aria-hidden="true">⌕</span>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search invoices..."
              aria-label="Search invoices"
            />
          </label>
          <label>
            <span className="visually-hidden">Filter by account</span>
            <select
              value={account}
              onChange={(event) => setAccount(event.target.value)}>
              <option>All Accounts</option>
              {accounts.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="visually-hidden">Filter by status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}>
              <option value="All">All Statuses</option>
              <option>Generated</option>
              <option>Paid</option>
              <option>Pending</option>
              <option>Overdue</option>
              <option>Sent</option>
            </select>
          </label>
        </div>
      </div>
      <div className="invoice-bulk-actions">
        <div className="invoice-selection-summary" aria-live="polite">
          {selectedCount > 0
            ? `${selectedCount} ${selectedCount === 1 ? "invoice" : "invoices"} selected`
            : `${visibleCount} ${visibleCount === 1 ? "invoice" : "invoices"}`}
        </div>
        <button
          className="secondary-action"
          type="button"
          disabled={selectedCount === 0 || isDownloadingSelected}
          onClick={onDownloadSelected}>
          {isDownloadingSelected
            ? "Preparing download..."
            : "Download Selected"}
        </button>
        <button
          className="dashboard-action"
          type="button"
          disabled={selectedCount === 0}
          onClick={onSendSelected}>
          Send Selected{selectedCount > 0 ? ` (${selectedCount})` : ""}
        </button>
      </div>
    </>
  );
}
