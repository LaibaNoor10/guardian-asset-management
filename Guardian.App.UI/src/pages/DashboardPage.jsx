import { useEffect, useState } from "react";
import { Header } from "../components/Layout/Header";
import { DashboardHeading } from "../components/Dashboard/DashboardHeading";
import { StatGrid } from "../components/Dashboard/StatGrid";
import { DashboardGrid } from "../components/Dashboard/DashboardGrid/DashboardGrid";
import { SkeletonBlock } from "../components/Loading/SkeletonBlock";
import { dashboard } from "../services/dashboardService";
import { getBillingStatsCards } from "../services/billingService";
import "../components/Dashboard/Dashboard.css";

function DashboardPage() {
  const [activeView, setActiveView] = useState("Overview");
  const [dashboardData, setDashboardData] = useState(null);
  const [billingData, setBillingData] = useState(null);
  const [dashboardError, setDashboardError] = useState("");
  const [billingError, setBillingError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function loadDashboard() {
      const [dashboardResult, billingResult] = await Promise.allSettled([
        dashboard(),
        getBillingStatsCards(),
      ]);

      if (!isCurrent) return;

      if (dashboardResult.status === "fulfilled" && dashboardResult.value) {
        setDashboardData(dashboardResult.value);
      } else {
        setDashboardError(
          dashboardResult.status === "rejected"
            ? getErrorMessage(dashboardResult.reason)
            : "The dashboard API returned no data.",
        );
      }

      if (billingResult.status === "fulfilled" && billingResult.value) {
        setBillingData(billingResult.value);
      } else {
        setBillingError(
          billingResult.status === "rejected"
            ? getErrorMessage(billingResult.reason)
            : "The billing API returned no data.",
        );
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <main className="page dashboard-page">
      <Header activeView={activeView} setActiveView={setActiveView} />

      <section className="page-content">
        <DashboardHeading setActiveView={setActiveView} />

        {loading && (
          <div
            className="dashboard-loading"
            role="status"
            aria-label="Loading dashboard">
            <span className="sr-only">Loading dashboard data</span>
            <div className="stat-grid">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="stat-card dashboard-skeleton-stat" key={index}>
                  <SkeletonBlock className="dashboard-skeleton-icon skeleton-square" />
                  <SkeletonBlock className="dashboard-skeleton-label" />
                  <SkeletonBlock className="dashboard-skeleton-value" />
                  <SkeletonBlock className="dashboard-skeleton-caption" />
                </div>
              ))}
            </div>
            <div className="dashboard-grid">
              <div className="dashboard-card dashboard-skeleton-panel">
                <div className="dashboard-skeleton-heading">
                  <SkeletonBlock className="dashboard-skeleton-label" />
                  <SkeletonBlock className="dashboard-skeleton-subheading" />
                </div>
                <div className="dashboard-skeleton-chart">
                  {Array.from({ length: 8 }, (_, index) => (
                    <SkeletonBlock
                      className="dashboard-skeleton-bar"
                      key={index}
                    />
                  ))}
                </div>
              </div>
              <div className="dashboard-card dashboard-skeleton-panel">
                <div className="dashboard-skeleton-heading">
                  <SkeletonBlock className="dashboard-skeleton-label" />
                  <SkeletonBlock className="dashboard-skeleton-subheading" />
                </div>
                <div className="dashboard-skeleton-rows">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div className="dashboard-skeleton-row" key={index}>
                      <SkeletonBlock className="dashboard-skeleton-dot skeleton-square" />
                      <div>
                        <SkeletonBlock className="dashboard-skeleton-row-title" />
                        <SkeletonBlock className="dashboard-skeleton-row-copy" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {dashboardError && (
          <p className="dashboard-error" role="alert">
            Unable to load dashboard data: {dashboardError}
          </p>
        )}
        {dashboardData && (
          <>
            <StatGrid dashboard={dashboardData} />
            <DashboardGrid
              dashboard={dashboardData}
              billing={billingData}
              billingError={billingError}
              setActiveView={setActiveView}
            />
          </>
        )}
      </section>
    </main>
  );
}

function getErrorMessage(error) {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    (typeof error?.response?.data === "string"
      ? error.response.data
      : "An unexpected error occurred.");

  return String(message);
}

export { DashboardPage };
