import { useEffect, useRef, useState } from "react";
import { assetStatuses, invoiceStatuses } from "../../config/reportsConfig";

const datePresets = [
  ["today", "Today"],
  ["last-7-days", "Last 7 Days"],
  ["last-30-days", "Last 30 Days"],
  ["this-month", "This Month"],
  ["last-month", "Last Month"],
  ["this-quarter", "This Quarter"],
  ["this-year", "This Year"],
];

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateLabel(value) {
  const date = fromDateKey(value);
  return date
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date)
    : "";
}

function getPresetRange(preset, today = new Date()) {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);

  switch (preset) {
    case "today":
      break;
    case "last-7-days":
      start.setDate(start.getDate() - 6);
      break;
    case "last-30-days":
      start.setDate(start.getDate() - 29);
      break;
    case "this-month":
      start.setDate(1);
      break;
    case "last-month":
      start.setDate(1);
      start.setMonth(start.getMonth() - 1);
      end.setDate(0);
      break;
    case "this-quarter":
      start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1);
      break;
    case "this-year":
      start.setMonth(0, 1);
      break;
    default:
      return null;
  }

  return { fromDate: toDateKey(start), toDate: toDateKey(end) };
}

function getMonthTitle(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function DateRangePicker({ value, onChange }) {
  const pickerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [customRange, setCustomRange] = useState({
    fromDate: value.fromDate,
    toDate: value.toDate,
  });

  const selectedPreset = datePresets.find(([key]) => {
    const range = getPresetRange(key);
    return range.fromDate === value.fromDate && range.toDate === value.toDate;
  });
  const displayValue = selectedPreset
    ? selectedPreset[1]
    : value.fromDate || value.toDate
      ? `${formatDateLabel(value.fromDate) || "Start"} – ${formatDateLabel(value.toDate) || "End"}`
      : "Select date range";

  useEffect(() => {
    if (!open) return undefined;

    function closeOnOutsideClick(event) {
      if (!pickerRef.current?.contains(event.target)) {
        setOpen(false);
        setShowCustom(false);
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        setShowCustom(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function openPicker() {
    setCustomRange({ fromDate: value.fromDate, toDate: value.toDate });
    setShowCustom(false);
    setOpen((current) => !current);
  }

  function choosePreset(key) {
    const range = getPresetRange(key);
    onChange("fromDate", range.fromDate);
    onChange("toDate", range.toDate);
    setOpen(false);
  }

  function chooseCalendarDate(date) {
    const dateKey = toDateKey(date);
    if (!customRange.fromDate || customRange.toDate) {
      setCustomRange({ fromDate: dateKey, toDate: "" });
      return;
    }

    if (dateKey < customRange.fromDate) {
      setCustomRange({ fromDate: dateKey, toDate: "" });
    } else {
      setCustomRange((current) => ({ ...current, toDate: dateKey }));
    }
  }

  function applyCustomRange() {
    onChange("fromDate", customRange.fromDate);
    onChange("toDate", customRange.toDate);
    setOpen(false);
  }

  function updateCustomDate(name, value) {
    setCustomRange((current) => ({
      ...current,
      [name]: value,
      ...(name === "fromDate" && current.toDate && current.toDate < value
        ? { toDate: "" }
        : {}),
    }));
    const selectedDate = fromDateKey(value);
    if (selectedDate) {
      setCalendarMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
      );
    }
  }

  const monthStart = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  );
  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0,
  ).getDate();
  const mondayOffset = (monthStart.getDay() + 6) % 7;
  const calendarCells = [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  return (
    <div className="reports-date-range" ref={pickerRef}>
      <span className="reports-filter-label">Date range</span>
      <button
        type="button"
        className={`reports-date-trigger${open ? " is-open" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPicker}>
        <svg aria-hidden="true" viewBox="0 0 20 20">
          <rect x="3" y="5" width="14" height="12" rx="2" />
          <path d="M6.5 3.5v3M13.5 3.5v3M3.5 8.5h13" />
        </svg>
        <span>{displayValue}</span>
        <span className="reports-date-chevron">
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="reports-date-popover" role="dialog" aria-label="Select date range">
          {!showCustom ? (
            <>
              <h3>Select Date Range</h3>
              <div className="reports-date-preset-list">
                {datePresets.map(([key, label]) => (
                  <button
                    type="button"
                    className={selectedPreset?.[0] === key ? "selected" : ""}
                    key={key}
                    onClick={() => choosePreset(key)}>
                    {label}
                    {selectedPreset?.[0] === key && <span aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="reports-custom-range-link"
                onClick={() => {
                  setCustomRange({ fromDate: value.fromDate, toDate: value.toDate });
                  const initialDate = fromDateKey(value.fromDate) || new Date();
                  setCalendarMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
                  setShowCustom(true);
                }}>
                Custom Range <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            <>
              <div className="reports-custom-range-heading">
                <h3>Custom Date Range</h3>
                <button
                  type="button"
                  aria-label="Close custom date range"
                  onClick={() => setOpen(false)}>
                  ×
                </button>
              </div>
              <div className="reports-custom-date-inputs">
                <label>
                  Start Date
                  <input
                    type="date"
                    value={customRange.fromDate}
                    onChange={(event) =>
                      updateCustomDate("fromDate", event.target.value)
                    }
                  />
                </label>
                <label>
                  End Date
                  <input
                    type="date"
                    value={customRange.toDate}
                    min={customRange.fromDate || undefined}
                    onChange={(event) =>
                      updateCustomDate("toDate", event.target.value)
                    }
                  />
                </label>
              </div>
              <div className="reports-calendar">
                <div className="reports-calendar-heading">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() =>
                      setCalendarMonth(
                        (current) =>
                          new Date(current.getFullYear(), current.getMonth() - 1, 1),
                      )
                    }>
                    ‹
                  </button>
                  <strong>{getMonthTitle(calendarMonth)}</strong>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() =>
                      setCalendarMonth(
                        (current) =>
                          new Date(current.getFullYear(), current.getMonth() + 1, 1),
                      )
                    }>
                    ›
                  </button>
                </div>
                <div className="reports-calendar-grid">
                  {weekDays.map((day) => (
                    <span className="reports-calendar-weekday" key={day}>
                      {day}
                    </span>
                  ))}
                  {calendarCells.map((day, index) => {
                    if (!day) {
                      return <span className="reports-calendar-blank" key={`blank-${index}`} />;
                    }
                    const date = new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth(),
                      day,
                    );
                    const dateKey = toDateKey(date);
                    const isStart = dateKey === customRange.fromDate;
                    const isEnd = dateKey === customRange.toDate;
                    const isInRange =
                      customRange.fromDate &&
                      customRange.toDate &&
                      dateKey > customRange.fromDate &&
                      dateKey < customRange.toDate;

                    return (
                      <button
                        type="button"
                        key={dateKey}
                        className={[
                          isStart || isEnd ? "selected" : "",
                          isInRange ? "in-range" : "",
                        ].filter(Boolean).join(" ")}
                        aria-pressed={isStart || isEnd}
                        onClick={() => chooseCalendarDate(date)}>
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="reports-custom-range-actions">
                <button
                  type="button"
                  className="reports-button secondary"
                  onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="reports-button primary"
                  disabled={!customRange.fromDate || !customRange.toDate}
                  onClick={applyCustomRange}>
                  Apply
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function ReportsFilterCard({
  reports,
  report,
  reportIsAsset,
  changeReport,
  filterDraft,
  updateFilter,
  accounts,
  fleets,
  applyFilters,
  resetFilters,
}) {
  return (
    <section className="reports-filter-card" aria-label="Report filters">
      <label>
        Report type
        <select
          value={report}
          onChange={(event) => changeReport(event.target.value)}>
          <optgroup label="Activity">
            {reports
              .filter((item) => item.group === "Activity")
              .map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
          </optgroup>
          <optgroup label="Asset analytics">
            {reports
              .filter((item) => item.group === "Assets")
              .map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
          </optgroup>
          <optgroup label="Billing and invoices">
            {reports
              .filter((item) => item.group === "Billing")
              .map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
          </optgroup>
        </select>
      </label>
      <DateRangePicker
        value={filterDraft}
        onChange={updateFilter}
      />
      <label>
        Account
        <select
          value={filterDraft.account}
          onChange={(event) => updateFilter("account", event.target.value)}>
          <option value="">All accounts</option>
          {accounts.map((account) => (
            <option key={account} value={account}>
              {account}
            </option>
          ))}
        </select>
      </label>
      {reportIsAsset ? (
        <>
          <label>
            Fleet
            <select
              value={filterDraft.fleet}
              onChange={(event) => updateFilter("fleet", event.target.value)}>
              <option value="">All fleets</option>
              {fleets.map((fleet) => (
                <option key={fleet} value={fleet}>
                  {fleet}
                </option>
              ))}
            </select>
          </label>
          <label>
            Asset status
            <select
              value={filterDraft.assetStatus}
              onChange={(event) =>
                updateFilter("assetStatus", event.target.value)
              }>
              <option value="">All statuses</option>
              {assetStatuses.slice(1).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <label>
          Billing status
          <select
            value={filterDraft.billingStatus}
            onChange={(event) =>
              updateFilter("billingStatus", event.target.value)
            }>
            <option value="">All statuses</option>
            {invoiceStatuses.slice(1).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="reports-filter-actions">
        <button
          type="button"
          className="reports-button primary"
          onClick={applyFilters}>
          Apply
        </button>
        <button
          type="button"
          className="reports-button secondary"
          onClick={resetFilters}>
          Reset
        </button>
      </div>
    </section>
  );
}
