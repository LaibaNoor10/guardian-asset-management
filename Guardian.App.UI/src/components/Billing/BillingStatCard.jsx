import { getBillingStatsCards } from "../../services/billingService";
import { money } from "../../utils/money";
import { useEffect, useState } from "react";

function StatCard({ label, value, detail, tone, icon }) {
  return (
    <article className={`billing-stat ${tone}`}>
      <div className="billing-stat-heading">
        <span>{label}</span>
        <span className="billing-stat-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <strong>{money(value)}</strong>
      <small>{detail}</small>
    </article>
  );
}

const statIcons = {
  invoices: (
    <svg viewBox="0 0 24 24" fill="none">
      <path d="M7 3.75h7l4.25 4.5v12H7a2 2 0 0 1-2-2v-12a2.5 2.5 0 0 1 2-2.5Z" />
      <path d="M14 4v5h4M8.5 13h7M8.5 16.5h7" />
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5v5l3 1.75" />
    </svg>
  ),
  overdue: (
    <svg viewBox="0 0 24 24" fill="none">
      <path d="m12 3.75 9 16H3l9-16Z" />
      <path d="M12 9v4.5M12 17h.01" />
    </svg>
  ),
  paid: (
    <svg viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="m8.5 12.25 2.25 2.25 4.75-5" />
    </svg>
  ),
};

export function BillingStatCard({ refreshKey }) {
  const [statsData, setStatsData] = useState({
    overdueAmount: 0,
    overdueCount: 0,
    paidAmount: 0,
    paidCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
    totalAmount: 0,
    totalInvoices: 0,
  });

  useEffect(() => {
    async function loadBillingStatsData() {
      try {
        const response = await getBillingStatsCards();
        setStatsData(response);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      }
    }
    loadBillingStatsData();
  }, [refreshKey]);

  return (
    <div className="billing-stat-grid">
      <StatCard
        label="Total"
        value={statsData.totalAmount}
        detail={`${statsData.totalInvoices} total invoices`}
        tone="blue"
        icon={statIcons.invoices}
      />
      <StatCard
        label="Pending"
        value={statsData.pendingAmount}
        detail={`${statsData.pendingCount} invoices marked pending`}
        tone="gold"
        icon={statIcons.pending}
      />
      <StatCard
        label="Overdue"
        value={statsData.overdueAmount}
        detail={`${statsData.overdueCount} invoices past due`}
        tone="red"
        icon={statIcons.overdue}
      />
      <StatCard
        label="Paid"
        value={statsData.paidAmount}
        detail={`${statsData.paidCount} invoices marked paid`}
        tone="green"
        icon={statIcons.paid}
      />
    </div>
  );
}
