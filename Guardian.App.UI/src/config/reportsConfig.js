import { getDate, getMonthKey, formatMonth } from "../utils/time.js";

export const reports = [
  {
    value: "recent-activity",
    label: "Recent activity",
    group: "Activity",
  },
  {
    value: "asset-acquisition",
    label: "Asset acquisition trend",
    group: "Assets",
  },
  {
    value: "asset-status",
    label: "Asset status distribution",
    group: "Assets",
  },
  { value: "asset-account", label: "Assets by account", group: "Assets" },
  { value: "asset-fleet", label: "Fleet distribution", group: "Assets" },
  { value: "asset-lifecycle", label: "Asset lifecycle", group: "Assets" },
  { value: "billing-trend", label: "Monthly billing trend", group: "Billing" },
  {
    value: "invoice-status",
    label: "Invoice status analysis",
    group: "Billing",
  },
  {
    value: "customer-billing",
    label: "Customer billing summary",
    group: "Billing",
  },
  {
    value: "outstanding-invoices",
    label: "Outstanding invoices",
    group: "Billing",
  },
  { value: "invoice-history", label: "Invoice history", group: "Billing" },
];

export const assetStatuses = [
  "All Assets",
  "New Asset",
  "Billing",
  "Under Repair",
  "Decommissioned",
];

export const invoiceStatuses = [
  "All",
  "Generated",
  "Sent",
  "Paid",
  "Pending",
  "Overdue",
];

export const reportDescriptions = {
  "recent-activity": "Latest workspace updates and operational changes.",
  "asset-acquisition": "Assets added during the selected period.",
  "asset-status": "Distribution of assets across their current statuses.",
  "asset-account": "Number of assets associated with each account.",
  "asset-fleet": "Number of assets assigned to each fleet.",
  "asset-lifecycle": "Current asset counts grouped by lifecycle status.",
  "billing-trend": "Invoice totals grouped by billing period.",
  "invoice-status": "Invoice counts and amounts grouped by status.",
  "customer-billing": "Invoice totals grouped by customer account.",
  "outstanding-invoices": "Invoices with an outstanding balance.",
  "invoice-history": "Invoice records matching the selected filters.",
};

export const reportChartConfig = {
  "recent-activity": { type: "table" },
  "asset-acquisition": {
    type: "bar",
    metric: "count",
    title: "Monthly asset additions",
    label: "Assets added",
  },
  "asset-status": {
    type: "horizontalBar",
    metric: "count",
    title: "Assets by status",
    label: "Assets",
  },
  "asset-account": {
    type: "horizontalBar",
    metric: "count",
    title: "Assets by account",
    label: "Assets",
  },
  "asset-fleet": {
    type: "horizontalBar",
    metric: "count",
    title: "Assets by fleet",
    label: "Assets",
  },
  "asset-lifecycle": {
    type: "horizontalBar",
    metric: "count",
    title: "Assets by lifecycle stage",
    label: "Assets",
  },
  "billing-trend": {
    type: "bar",
    metric: "amount",
    title: "Monthly billing totals",
    label: "Billed",
  },
  "invoice-status": {
    type: "horizontalBar",
    metric: "count",
    title: "Invoices by status",
    label: "Invoices",
  },
  "customer-billing": {
    type: "horizontalBar",
    metric: "amount",
    title: "Billing by account",
    label: "Billed",
  },
  "outstanding-invoices": { type: "table" },
  "invoice-history": { type: "table" },
};

export function reportColumns(report) {
  if (report === "recent-activity") {
    return [
      ["title", "Activity"],
      ["detail", "Details"],
      ["time", "When"],
    ];
  }

  if (report.startsWith("asset-")) {
    return [
      ["assetNumber", "Asset"],
      ["account", "Account"],
      ["fleet", "Fleet"],
      ["device_State", "Status"],
      ["createdDate", "Added"],
      ["isBilling", "Billing"],
    ];
  }
  return [
    ["invoiceNumber", "Invoice"],
    ["account", "Account"],
    ["invoiceDate", "Invoice date"],
    ["dueDate", "Due date"],
    ["billingPeriodStart", "Billing period"],
    ["totalAmount", "Amount"],
    ["status", "Status"],
  ];
}

export function normalizeStatus(value) {
  const status = (value || "Unknown").toLowerCase();
  if (status.includes("decommission")) return "Decommissioned";
  if (status.includes("repair")) return "Under Repair";
  if (status.includes("active") || status.includes("billing")) return "Active";
  if (status.includes("new")) return "New Asset";
  return value || "Unknown";
}

function getAcquisitionRows(assets, allAssets, filters) {
  const datedAssets = allAssets
    .map((asset) => getMonthKey(asset.createdDate))
    .filter(Boolean)
    .sort();
  const start = filters.fromDate
    ? filters.fromDate.slice(0, 7)
    : datedAssets[0];
  const end = filters.toDate
    ? filters.toDate.slice(0, 7)
    : datedAssets[datedAssets.length - 1];

  if (!start || !end || start > end) return [];

  const counts = new Map();
  const [startYear, startMonth] = start.split("-").map(Number);
  const [endYear, endMonth] = end.split("-").map(Number);
  let year = startYear;
  let month = startMonth - 1;

  while (year < endYear || (year === endYear && month < endMonth)) {
    const date = new Date(Date.UTC(year, month, 1));
    const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    counts.set(monthKey, {
      label: formatMonth(date),
      count: 0,
      amount: 0,
      sortValue: date.getTime(),
    });
    month += 1;
    if (month === 12) {
      month = 0;
      year += 1;
    }
  }

  assets.forEach((asset) => {
    const monthKey = getMonthKey(asset.createdDate);
    const row = counts.get(monthKey);
    if (row) row.count += 1;
  });

  return [...counts.values()];
}

export function getBillingDate(invoice) {
  return getDate(invoice.billingPeriodStart) || getDate(invoice.invoiceDate);
}

export function getReportRows(report, assets, invoices, allAssets, filters, recentActivities = []) {
  if (report === "recent-activity") {
    return recentActivities.map((item) => ({
      ...item,
      title: item.title || "Activity",
      detail: item.detail || "No additional detail",
      time: item.time || "",
      sortValue: Number(item.sortValue ?? item.createdAt ?? 0),
    }));
  }

  if (report.startsWith("asset-")) {
    switch (report) {
      case "asset-acquisition":
        return getAcquisitionRows(assets, allAssets, filters);
      case "asset-status":
      case "asset-lifecycle":
        return groupRows(assets, (asset) =>
          normalizeStatus(asset.device_State),
        );
      case "asset-account":
        return groupRows(assets, (asset) => asset.account || "Unassigned");
      case "asset-fleet":
        return groupRows(assets, (asset) => asset.fleet || "Unassigned");
      default:
        return [];
    }
  }

  if (report === "billing-trend") {
    return groupRows(
      invoices,
      (invoice) => formatMonth(invoice.billingPeriodStart || invoice.period),
      (invoice) => getBillingDate(invoice)?.getTime() ?? 0,
      (invoice) => Number(invoice.totalAmount) || 0,
    );
  }

  if (report === "invoice-status") {
    return groupRows(
      invoices,
      (invoice) => invoice.status || "Unknown",
      undefined,
      (invoice) => Number(invoice.totalAmount) || 0,
    );
  }

  if (report === "customer-billing") {
    return groupRows(
      invoices,
      (invoice) => invoice.account || "Unassigned",
      undefined,
      (invoice) => Number(invoice.totalAmount) || 0,
    );
  }

  if (report === "outstanding-invoices") {
    return invoices.filter(
      (invoice) =>
        !["paid", "cancelled", "canceled"].includes(
          (invoice.status || "").toLowerCase(),
        ),
    );
  }

  return invoices;
}

function groupRows(
  items,
  getLabel,
  getSortValue = () => 0,
  getAmount = () => 0,
) {
  const groups = new Map();
  items.forEach((item) => {
    const label = getLabel(item);
    const group = groups.get(label) || {
      label,
      count: 0,
      amount: 0,
      sortValue: getSortValue(item),
    };
    group.count += 1;
    group.amount += getAmount(item);
    group.sortValue = Math.max(group.sortValue, getSortValue(item));
    groups.set(label, group);
  });
  return [...groups.values()].sort(
    (left, right) => right.sortValue - left.sortValue,
  );
}
