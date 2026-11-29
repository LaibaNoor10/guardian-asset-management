import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Header } from "../components/Layout/Header";
import {
  reports,
  reportDescriptions,
  normalizeStatus,
  reportColumns,
  getReportRows,
  getBillingDate,
} from "../config/reportsConfig";
import { getRecentActivities } from "../config/dashboardConfig";
import { getDateKey } from "../utils/time";
import { getAssets } from "../services/assetsService";
import { getInvoiceDetails, getInvoices } from "../services/billingService";
import { dashboard } from "../services/dashboardService";
import "../components/Dashboard/Dashboard.css";
import "../components/Reports/ReportsPage.css";
import { ReportsHeading } from "../components/Reports/ReportsHeading";
import { ReportsFilterCard } from "../components/Reports/ReportsFilterCard";
import { ReportsSummaryGrid } from "../components/Reports/ReportsSummaryGrid";
import { ReportsWorkspace } from "../components/Reports/ReportsWorkspace/ReportsWorkspace";
import { exportReportCsv, exportReportPdf } from "../utils/reportExports";

const PAGE_SIZE = 15;
const ASSET_FETCH_PAGE_SIZE = 500;
const EMPTY_FILTERS = {
  fromDate: "",
  toDate: "",
  account: "",
  fleet: "",
  assetStatus: "",
  billingStatus: "",
};

async function getAllAssets() {
  const firstResponse = await getAssets(1, ASSET_FETCH_PAGE_SIZE, "", "");
  const firstPage = firstResponse?.assets || [];
  const totalCount = Number(firstResponse?.totalCount ?? firstPage.length);
  const pageCount = Math.max(1, Math.ceil(totalCount / ASSET_FETCH_PAGE_SIZE));

  if (pageCount === 1) return firstPage;

  const remainingPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      getAssets(index + 2, ASSET_FETCH_PAGE_SIZE, "", ""),
    ),
  );
  return [
    ...firstPage,
    ...remainingPages.flatMap((response) => response?.assets || []),
  ];
}

function matchesDateRange(value, fromDate, toDate) {
  const dateKey = getDateKey(value);
  if (!dateKey && (fromDate || toDate)) return false;
  return (!fromDate || dateKey >= fromDate) && (!toDate || dateKey <= toDate);
}

function getFilteredAssets(assets, filters) {
  return assets.filter((asset) => {
    const selectedStatus = filters.assetStatus;
    const rawStatus = String(asset.device_State || "").toLowerCase();
    const statusMatches =
      !selectedStatus ||
      rawStatus === selectedStatus.toLowerCase() ||
      normalizeStatus(asset.device_State).toLowerCase() ===
        selectedStatus.toLowerCase();

    return (
      (!filters.account ||
        String(asset.account || "").toLowerCase() ===
          filters.account.toLowerCase()) &&
      (!filters.fleet ||
        String(asset.fleet || "").toLowerCase() ===
          filters.fleet.toLowerCase()) &&
      statusMatches &&
      matchesDateRange(asset.createdDate, filters.fromDate, filters.toDate)
    );
  });
}

function getFilteredInvoices(invoices, filters) {
  return invoices.filter(
    (invoice) =>
      (!filters.account ||
        String(invoice.account || "").toLowerCase() ===
          filters.account.toLowerCase()) &&
      (!filters.billingStatus ||
        String(invoice.status || "").toLowerCase() ===
          filters.billingStatus.toLowerCase()) &&
      matchesDateRange(
        getBillingDate(invoice),
        filters.fromDate,
        filters.toDate,
      ),
  );
}

export function ReportsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const report =
    new URLSearchParams(location.search).get("report") || "asset-acquisition";
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterDraft, setFilterDraft] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ key: "sortValue", direction: "asc" });
  const [page, setPage] = useState(1);
  const [allAssets, setAllAssets] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [invoiceDetails, setInvoiceDetails] = useState({});
  const [expandedInvoice, setExpandedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reportIsAsset = report.startsWith("asset-");

  useEffect(() => {
    let isCurrent = true;

    async function loadReports() {
      setLoading(true);
      setError("");
      try {
        const [assetData, invoiceResponse, dashboardData] = await Promise.all([
          getAllAssets(),
          getInvoices(),
          dashboard().catch(() => null),
        ]);
        if (isCurrent) {
          setAllAssets(assetData);
          setInvoices(invoiceResponse?.invoices || []);
          setRecentActivities(getRecentActivities(dashboardData || {}));
        }
      } catch (loadError) {
        console.error("Unable to load report data:", loadError);
        if (isCurrent)
          setError("Reports could not be loaded. Please try again.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadReports();
    return () => {
      isCurrent = false;
    };
  }, []);

  const assets = useMemo(
    () => getFilteredAssets(allAssets, filters),
    [allAssets, filters],
  );
  const filteredInvoices = useMemo(
    () => getFilteredInvoices(invoices, filters),
    [invoices, filters],
  );

  const accounts = useMemo(
    () =>
      [
        ...new Set(
          [...allAssets, ...invoices]
            .map((item) => item.account)
            .filter(Boolean),
        ),
      ].sort(),
    [allAssets, invoices],
  );
  const fleets = useMemo(
    () =>
      [
        ...new Set(allAssets.map((asset) => asset.fleet).filter(Boolean)),
      ].sort(),
    [allAssets],
  );
  const selectedReport = reports.find((item) => item.value === report);

  const sourceRows = useMemo(
    () =>
      getReportRows(
        report,
        assets,
        filteredInvoices,
        allAssets,
        filters,
        recentActivities,
      ),
    [report, assets, filteredInvoices, allAssets, filters, recentActivities],
  );
  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = sourceRows.filter(
      (row) =>
        !query || Object.values(row).join(" ").toLowerCase().includes(query),
    );
    return [...filtered].sort((left, right) => {
      const first = left[sort.key] ?? "";
      const second = right[sort.key] ?? "";
      const comparison =
        typeof first === "number" && typeof second === "number"
          ? first - second
          : String(first).localeCompare(String(second), undefined, {
              numeric: true,
            });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [search, sourceRows, sort]);

  const totalPages = Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE));

  const pageRows = visibleRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const groupedReport =
    report !== "recent-activity" &&
    !["outstanding-invoices", "invoice-history"].includes(report);
  const reportTotal =
    report === "recent-activity"
      ? recentActivities.length
      : reportIsAsset
        ? assets.length
        : filteredInvoices.length;
  const reportAccounts =
    report === "recent-activity"
      ? new Set(recentActivities.map((item) => item.title || "Workspace")).size
      : new Set(
          (reportIsAsset ? assets : filteredInvoices)
            .map((item) => item.account)
            .filter(Boolean),
        ).size;
  const reportFleets = new Set(
    assets.map((asset) => asset.fleet).filter(Boolean),
  ).size;
  const billedAssets = assets.filter((asset) => asset.isBilling).length;
  const filteredInvoiceTotal = filteredInvoices.reduce(
    (total, invoice) => total + (Number(invoice.totalAmount) || 0),
    0,
  );
  const outstandingTotal = filteredInvoices.reduce(
    (total, invoice) =>
      ["paid", "cancelled", "canceled"].includes(
        (invoice.status || "").toLowerCase(),
      )
        ? total
        : total + (Number(invoice.totalAmount) || 0),
    0,
  );

  function updateFilter(name, value) {
    setFilterDraft((current) => ({ ...current, [name]: value }));
  }

  function applyFilters() {
    setFilters(filterDraft);
    setPage(1);
  }

  function changeReport(value) {
    navigate(value === "asset-acquisition" ? "/reports" : `/reports?report=${value}`);
    setSearch("");
    setPage(1);
    const clearReportFilters = value.startsWith("asset-")
      ? { billingStatus: "" }
      : { fleet: "", assetStatus: "" };
    setFilters((current) => ({ ...current, ...clearReportFilters }));
    setFilterDraft((current) => ({ ...current, ...clearReportFilters }));
    setSort({
      key:
        value === "asset-acquisition" || value === "recent-activity"
          ? "sortValue"
          : "label",
      direction: "asc",
    });
  }

  function resetFilters() {
    setFilterDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  async function toggleInvoiceDetails(invoiceID) {
    if (expandedInvoice === invoiceID) {
      setExpandedInvoice(null);
      return;
    }
    setExpandedInvoice(invoiceID);
    if (invoiceDetails[invoiceID]) return;
    try {
      const response = await getInvoiceDetails(invoiceID);
      setInvoiceDetails((current) => ({
        ...current,
        [invoiceID]: response?.invoiceDetails || [],
      }));
    } catch (detailsError) {
      console.error("Unable to load invoice report details:", detailsError);
      setInvoiceDetails((current) => ({ ...current, [invoiceID]: null }));
    }
  }

  return (
    <main className="page dashboard-page">
      <Header activeView="Reports" setActiveView={() => {}} />

      <section className="page-content reports-page-content">
        <ReportsHeading
          onExportCsv={() =>
            exportReportCsv({
              groupedReport,
              report,
              visibleRows,
              reportIsAsset,
            })
          }
          onExportPdf={() =>
            exportReportPdf({
              report,
              selectedReport,
              reportDescription: reportDescriptions[report],
              reportIsAsset,
              groupedReport,
              visibleRows,
              assets,
              invoices: filteredInvoices,
              filters,
              search,
              reportColumns,
            })
          }
        />

        <ReportsFilterCard
          reports={reports}
          report={report}
          reportIsAsset={reportIsAsset}
          changeReport={changeReport}
          filterDraft={filterDraft}
          updateFilter={updateFilter}
          accounts={accounts}
          fleets={fleets}
          applyFilters={applyFilters}
          resetFilters={resetFilters}
        />

        <ReportsSummaryGrid
          report={report}
          reportIsAsset={reportIsAsset}
          reportTotal={reportTotal}
          reportAccounts={reportAccounts}
          reportFleets={reportFleets}
          billedAssets={billedAssets}
          filteredInvoiceTotal={filteredInvoiceTotal}
          outstandingTotal={outstandingTotal}
        />

        <ReportsWorkspace
          selectedReport={selectedReport}
          report={report}
          filters={filters}
          reportIsAsset={reportIsAsset}
          search={search}
          setSearch={setSearch}
          error={error}
          loading={loading}
          groupedReport={groupedReport}
          pageRows={pageRows}
          visibleRows={visibleRows}
          sort={sort}
          toggleSort={toggleSort}
          page={page}
          totalPages={totalPages}
          setPage={setPage}
          invoiceDetails={invoiceDetails}
          expandedInvoice={expandedInvoice}
          toggleInvoiceDetails={toggleInvoiceDetails}
          reportDescriptions={reportDescriptions}
          reportColumns={reportColumns}
        />
      </section>
    </main>
  );
}
