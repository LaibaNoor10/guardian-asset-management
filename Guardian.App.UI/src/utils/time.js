// For example, 90 seconds would be formatted as "1:30".
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Returns the number of seconds until the given expiration date/time, or 0 if the expiration date/time has already passed.
export function getSecondsUntilExpiration(expiresAt) {
  const expirationTime = Date.parse(expiresAt);
  return Math.max(0, Math.ceil((expirationTime - Date.now()) / 1000));
}

// Returns a string in the format "YYYY-MM-DD" for the given date.
// For example, "2026-10-15".
export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Formatted timeline date/time:
// 24 Sept 2026 · 1:24 PM
export function formatDateForTimeline(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const formattedDate = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const formattedTime = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return `${formattedDate} · ${formattedTime}`;
}

//Gets the month and year from a date and formats it as "Month YYYY".
//For example, "October 2026".
export const generateBillingPeriods = (monthsBack = 12) => {
  const periods = [];

  const current = new Date();

  for (let i = 0; i < monthsBack; i++) {
    const date = new Date(current.getFullYear(), current.getMonth() - i, 1);

    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0",
    )}`;

    const label = date.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });

    periods.push({
      value,
      label,
    });
  }

  return periods;
};

//Takes a value and tries to convert it into a valid JavaScript Date object.
/*  getDate("hello");       null
    getDate("2026-10-11");  Date object */
export function getDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

//Takes a date, extracts its year and month, formats them as YYYY-MM, and returns null if getDate() returns a falsy value.
/* Input: "2026-10-15"
  Output: "2026-10" */
export function getMonthKey(value) {
  const date = getDate(value);
  return date
    ? `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
    : null;
}

//Converts a date into a human-readable month and year
//For example, "2026-10-15" would be formatted as "Oct 2026".
export function formatMonth(value) {
  const date = getDate(value);
  return date
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date)
    : "Undated";
}

//Converts a date into a standardized YYYY-MM-DD string.
//For example, "2026-10-15" would be formatted as "2026-10-15T00:00:00.000Z" but slice make it "2026-10-15".
export function getDateKey(value) {
  return getDate(value)?.toISOString().slice(0, 10) || null;
}

/*This function converts a date into a display-friendly format for the Export. e.g. date will look like this: 12 Oct 2026*/
export function formatExportDate(value) {
  const date = getDate(value);
  return date
    ? date.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
}
