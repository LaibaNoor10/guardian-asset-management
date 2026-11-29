import { money } from "../utils/money";
//----------------- DASHBOARD STATICS CARDS -------------------
export const getStats = (dashboard) => [
  {
    label: "Total Assets",
    value: getValue(dashboard, "totalAssets", "TotalAssets"),
    change: getCount(dashboard, "totalNewAssets", "TotalNewAssets"),
    note: "assets from last month",
    tone: "blue",
    icon: "box",
  },
  {
    label: "Decommissioned",
    value: getValue(dashboard, "decommissioned", "Decommissioned"),
    change: getChange(
      dashboard,
      "currentMonthDecommissioned",
      "CurrentMonthDecommissioned",
    ),
    note: "from last month",
    tone: "green",
    changeDirection: "inverse",
    icon: "archive",
  },
  {
    label: "Billing this month",
    value: money(getValue(dashboard, "billing", "Billing")),
    change: getChange(dashboard, "billingChange", "BillingChange"),
    note: "from last month",
    tone: "gold",
    icon: "card",
  },
  {
    label: "Active accounts",
    value: getValue(dashboard, "activeAccounts", "ActiveAccounts"),
    change: getCount(dashboard, "accountsAdded", "AccountsAdded"),
    note: "new accounts this month",
    tone: "purple",
    icon: "users",
  },
];

//----------------- MONTHLY ASSET GROWTH -------------------
export const getMonthlyAssetGrowth = (dashboard) => {
  const assetsGrowth = dashboard?.assetsGrowth ?? dashboard?.AssetsGrowth ?? [];

  return assetsGrowth.map((item) => ({
    month: item.month ?? item.Month,
    cumulative: getValue(item, "cumulative", "Cumulative", "value", "Value"),
    newAsset: getValue(item, "newAsset", "NewAsset"),
    active: getValue(item, "active", "Active"),
    underRepair: getValue(item, "underRepair", "UnderRepair"),
    decommissioned: getValue(item, "decommissioned", "Decommissioned"),
  }));
};

//----------------- ASSET STATUS DONUT CHART -------------------
export const getDonutItems = (dashboard) => [
  {
    label: "Active",
    value: getValue(dashboard, "active", "Active"),
    tone: "green",
  },
  {
    label: "New Assets",
    value: getValue(dashboard, "totalNewAssets", "TotalNewASSETS"),
    tone: "blue",
  },
  {
    label: "Under Repair",
    value: getValue(dashboard, "underRepair", "UnderRepair"),
    tone: "orange",
  },
  {
    label: "Decommissioned",
    value: getValue(dashboard, "decommissioned", "Decommissioned"),
    tone: "red",
  },
];

export const getDonutGradient = (donutItems) => {
  const total = donutItems.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return "#e5e7eb";
  }

  const colors = {
    blue: "#397de8",
    green: "#4db985",
    orange: "#e4a05b",
    red: "#b54738",
  };

  let currentPercentage = 0;

  const segments = donutItems
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = currentPercentage;
      currentPercentage += (item.value / total) * 100;

      return `${colors[item.tone]} ${start}% ${currentPercentage}%`;
    });

  return `conic-gradient(${segments.join(", ")})`;
};

export function getValue(data, ...keys) {
  const value = keys.map((key) => data?.[key]).find((item) => item != null);

  return Number(value) || 0;
}

function getChange(data, ...keys) {
  const value = keys.map((key) => data?.[key]).find((item) => item != null);
  if (value == null || value === "") return null;

  const number = Number(value);
  if (!Number.isFinite(number)) return null;

  //return `${number > 0 ? "+" : ""}${number}`;
  return `${number > 0 ? "+" : ""}${number.toFixed(1)}%`;
}

function getCount(data, ...keys) {
  const value = keys.map((key) => data?.[key]).find((item) => item != null);
  if (value == null || value === "") return 0;

  const number = Number(value);
  return Number.isFinite(number) ? `${number > 0 ? "+" : ""}${number}` : 0;
}

//----------------- RECENT ACTIVITIES CARD -------------------
export const getRecentActivities = (dashboard) => {
  const recentActivities =
    dashboard?.recentActivities ?? dashboard?.RecentActivities ?? [];

  return recentActivities.map((item) => {
    const auditLogID = item.auditLogID ?? item.AuditLogID ?? 0;
    const title = item.title ?? item.Title ?? "";
    const detail = item.detail ?? item.Detail ?? "";
    const createdDate = item.createdDate ?? item.CreatedDate;
    return {
      auditLogID,
      title,
      detail,
      time: getRelativeTime(createdDate),
      tone: getActivityTone(title),
    };
  });
};

const getRelativeTime = (dateValue) => {
  if (!dateValue) return "";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getActivityTone = (title) => {
  const action = (title ?? "").toLowerCase();

  // Successful financial activities
  if (action.includes("paid") || action.includes("payment")) {
    return "green";
  }

  // Asset lifecycle and maintenance activities
  if (
    action.includes("decommission") ||
    action.includes("repair") ||
    action.includes("delete") ||
    action.includes("status changed")
  ) {
    return "orange";
  }

  // User and access management activities
  if (
    action.includes("user") ||
    action.includes("invite") ||
    action.includes("role")
  ) {
    return "purple";
  }

  // General activities: asset creation, updates, invoice generation, etc.
  return "blue";
};
