import { AssetsGrowthLineChart } from "./AssetsGrowthLineChart";
import { AssetStatusDonutChart } from "./AssetStatusDonutChart";
import { RecentActivityCard } from "./RecentActivityCard";
import { BillingSummaryCard } from "./BillingSummaryCard";

export function DashboardGrid({ dashboard, billing, billingError }) {
  return (
    <div className="dashboard-grid">
      <AssetsGrowthLineChart dashboard={dashboard} />

      <AssetStatusDonutChart dashboard={dashboard} />

      <RecentActivityCard dashboard={dashboard} />

      <BillingSummaryCard billing={billing} billingError={billingError} />
    </div>
  );
}
