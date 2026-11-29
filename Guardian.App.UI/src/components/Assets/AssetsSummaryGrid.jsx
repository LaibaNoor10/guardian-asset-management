import { dashboard } from "../../services/dashboardService";
import { useEffect, useState } from "react";

export function AssetsSummaryGrid({ refreshKey }) {
  const [summaryData, setSummaryData] = useState({
    totalAssets: 0,
    active: 0,
    underRepair: 0,
    decommissioned: 0,
    totalNewAssets: 0,
  });

  useEffect(() => {
    async function loadsummaryData() {
      try {
        const data = await dashboard();
        setSummaryData(data);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      }
    }
    loadsummaryData();
  }, [refreshKey]);

  return (
    <div className="asset-summary-grid">
      <div>
        <span>Active</span>
        <strong>{summaryData.active}</strong>
      </div>
      <div>
        <span>New Assets</span>
        <strong>{summaryData.totalNewAssets}</strong>
      </div>
      <div>
        <span>Needs Attention</span>
        <strong>{summaryData.underRepair}</strong>
      </div>
      <div>
        <span>Decommissioned</span>
        <strong>{summaryData.decommissioned}</strong>
      </div>
    </div>
  );
}
