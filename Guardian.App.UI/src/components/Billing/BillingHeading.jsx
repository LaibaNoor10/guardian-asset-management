export function BillingHeading({ setIsGenerateOpen }) {
  return (
    <div className="assets-page-heading">
      <div>
        <p className="dashboard-eyebrow">Finance</p>
        <h1>Billing</h1>
        <p className="dashboard-subtitle">
          Manage, review, and send invoices to your customers.
        </p>
      </div>
      <button
        className="dashboard-action"
        type="button"
        onClick={() => setIsGenerateOpen(true)}>
        ＋ Generate Invoice
      </button>
    </div>
  );
}
