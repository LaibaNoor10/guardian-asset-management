import { useNavigate } from "react-router";
import { money } from "../../../utils/money";
import { getValue } from "../../../config/dashboardConfig";

export function BillingSummaryCard({ billing, billingError }) {
  const navigate = useNavigate();
  const totalBilled = getValue(billing, "totalAmount", "TotalAmount");
  const paidAmount = getValue(billing, "paidAmount", "PaidAmount");
  const paidCount = getValue(billing, "paidCount", "PaidCount");
  const paidPercentage =
    totalBilled > 0
      ? Math.min(100, Math.max(0, (paidAmount / totalBilled) * 100))
      : 0;
  return (
    <article className="dashboard-card billing-card">
      <div className="card-heading">
        <div>
          <p className="card-kicker">Financial snapshot</p>
          <h2>Billing summary</h2>
        </div>
        {!billingError && billing && (
          <span className="paid-badge">{paidCount} paid</span>
        )}
      </div>
      {billingError ? (
        <p className="dashboard-unavailable" role="status">
          Billing summary unavailable: {billingError}
        </p>
      ) : billing ? (
        <>
          <div className="billing-total">
            <strong>{money(totalBilled)}</strong>
            <span>Total invoiced</span>
          </div>
          <div
            className="billing-progress"
            aria-label={`${Math.round(paidPercentage)}% of invoiced amount paid`}>
            <span style={{ width: `${paidPercentage}%` }} />
          </div>
          <div className="billing-foot">
            <span>{Math.round(paidPercentage)}% of invoices paid</span>
            <button
              className="text-link"
              type="button"
              onClick={() => navigate("/assets")}>
              View billing
            </button>
          </div>
        </>
      ) : (
        <p className="dashboard-unavailable">Billing summary unavailable.</p>
      )}
    </article>
  );
}
