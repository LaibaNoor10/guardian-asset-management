import { formatMonth, formatExportDate, getMonthKey } from "./time.js";
import { money } from "./money.js";
import {
  normalizeStatus,
  reportChartConfig,
  reportColumns,
} from "../config/reportsConfig.js";

/* Primary colors used in PDF
 PDF_THEME_COLOR used for elements: Report titles, Section headings, Summary card text, Table text, Header text,Footer text, Chart labels.
 PDF_ACCENT_COLOR used for: Chart bars, the horizontal line beneath the PDF header. */
const PDF_THEME_COLOR = "#17365d"; //"#101a35";
const PDF_ACCENT_COLOR = "#397de8";
const GUARDIAN_LOGO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="#07102f" stroke="#7ea7ff" stroke-width="2"/><text x="32" y="43" fill="#9fc0ff" font-family="Arial, sans-serif" font-size="34" font-weight="700" text-anchor="middle">G</text></svg>';

/* Converts a value into a CSV-safe string.
Because a legitimate zero or false value should not automatically become an empty CSV cell.*/
function toCsvValue(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

/*Function decides which columns should appear in the exported CSV.
  reports: identifier of the selected report.
  groupedReport: whether the report is being exported in grouped form.
  reportIsAsset: whether the report concerns assets rather than invoices.
*/
function getCsvColumns(report, groupedReport, reportIsAsset) {
  if (!groupedReport) return reportColumns(report);
  if (reportIsAsset) {
    return report === "asset-acquisition"
      ? [
          /*csv would look like:
          "Month","Assets added"
          "October 2026","10" */
          ["label", "Month"],
          ["count", "Assets added"],
        ]
      : [
          /*"Group","Assets"
          "Active","7"
          "Under Repair","2"
          "Decommissioned","1" */
          ["label", "Group"],
          ["count", "Assets"],
        ];
  }
  return [
    /*"Group","Invoices","Amount"
      "Paid","5","1200.00"
      "Pending","3","750.00"*/
    ["label", "Group"],
    ["count", "Invoices"],
    ["amount", "Amount"],
  ];
}

/*Formats individual values before they are written into the CSV
key: the property name to retrieve.
row: the data object containing that property.
e.g.  formatCellValue("totalAmount", {
        totalAmount: 152.25
      });
      Returns: 152.25 */
function formatCellValue(key, row) {
  if (key === "totalAmount" || key === "amount")
    return Number(row[key] || 0).toFixed(2);
  if (["createdDate", "invoiceDate", "dueDate"].includes(key))
    return formatExportDate(row[key]) || "";
  if (key === "billingPeriodStart") return row.period || formatMonth(row[key]);
  return row[key];
}

/*This is the main CSV export function.
- It accepts an object, extracts its properties, prepares the CSV content, creates a downloadable file, and triggers the browser download without sending the file to the backend.*/
export function exportReportCsv({
  groupedReport,
  report,
  visibleRows,
  reportIsAsset,
}) {
  const columns = getCsvColumns(report, groupedReport, reportIsAsset);
  //creates an array containing the CSV header row followed by the data rows.
  const csv = [
    //uses array destructing, .map() and .join()
    /* each column definition contains two values: ["label","Month"].
     ([,label]) extracts the second element while ignoring the first.
     .map() transforms each column definition into a CSV-safe heading. Then .join(",") combines the elements using commas. e.g. "Month","Assets added"
     */
    columns.map(([, label]) => toCsvValue(label)).join(","),
    /* .map() iterates over visibleRows and creates a CSV row for every entry.
     spread operator(...), inserts the resulting array elements into the srrounding array.
     e.g.  visibleRows = [
             { label: "October 2026", count: 10 },
             { label: "November 2026", count: 5 }
           ];*/
    ...visibleRows.map((row) =>
      columns.map(([key]) => toCsvValue(formatCellValue(key, row))).join(","),
    ),
    //combines them using a carriage return following by a line feed this is a conventional line ending for CSV files.
  ].join("\r\n");

  /*creates a temporary browser-managed URL for a Blob.
  - Blob represents raw file-like data.
  The browser can use the resulting URL to download the content.
  - "\uFEFF": A Unicode byte-order mark, or BOM(useful
    when opening UTF-8 CSV files in spreadsheet software).
  - csv: The actual CSV content.
  */
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );

  /*creates an HTML anchor element dynamically. euivalent to:<a></a> 
    element is not yet attached to the page.*/
  const link = document.createElement("a");

  /*sets the anchor's destination to the Blob URL.
    browser now knows where the file content is located.*/
  link.href = url;

  /*tells the browser that the link should download a file rather than navigate to the Blob URL.*/
  link.download = `${report}-report.csv`;

  /*This inserts the anchor into the document's body.
  - Attaching it to the document before triggering the 
    click can improve compatibility across browsers.*/
  document.body.appendChild(link);

  //programmatically activates the anchor
  link.click();

  //anchor is no longer needed after click has been triggered, this removes the element from the document.
  link.remove();

  //delay gives the browser some time to initiate the download before the URL is revoked.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/*This function connects the report's grouped presentation with its detailed records. It uses visibleRows as the source of group labels and filters the original records accordingly.
  report: determines the selected report's goruping rules.
  reportIsAsset: selects asset or invoice processing.
  visibleRows: contains the currently displayed report rows.
  assets: contains asset records.
  invoices: contains invoice records.
*/
function getMatchingDetailRows({
  report,
  reportIsAsset,
  visibleRows,
  assets,
  invoices,
}) {
  //checks: whether the selected report has no corresponding configuration || whether the report is explicitly configured as a table
  /*if either is true, the function immediately returns visibleRows. 
  Reason: A table-based report may already contain the detailed rows that should be exported. It doesn't necessarily need to reconstruct those rows by matching grouped categories against the original assets or invoices.*/
  if (!reportChartConfig[report] || reportChartConfig[report].type === "table")
    return visibleRows;

  /*builds a set of visible group labels
  - Set: stores unique values.
  - Using a Set is convenient for these repeated membership checks. */
  const labels = new Set(visibleRows.map((row) => row.label));

  //process asset reports
  if (reportIsAsset) {
    /*.filter() method evaluates every asset.
    - it keeps the asset when the callback returns a
      truthy value and excludes it when the callback
      returns a falsy value.
    - the function then determines the appropriate group 
      label for each asset. */
    return assets.filter((asset) => {
      if (report === "asset-acquisition") {
        //extracts a month identifier e.g., an asset created on 2026-10-15, might produce: 2026-10
        const monthKey = getMonthKey(asset.createdDate);

        //combines two checks: If the month key is falsy, the expression returns that falsy value and the asset is excluded && checks whether the formatted month exists in the set of visible report labels.
        return monthKey && labels.has(formatMonth(`${monthKey}-01`));
      }

      /*determines the group label for other asset reports
      - it selects the correct group label according to the report type. 
      - this is a nested ternary expression.*/
      const label =
        /*if the report is asset-status or asset-lifecycle:
          Use the normalized asset status.
        Otherwise, if the report is asset-account:
          Use the account name, or "Unassigned".
        Otherwise:
          Use the fleet name, or "Unassigned". */
        report === "asset-status" || report === "asset-lifecycle"
          ? normalizeStatus(asset.device_State)
          : report === "asset-account"
            ? asset.account || "Unassigned"
            : asset.fleet || "Unassigned";

      //checks whether the label determined above exists in the visible-label set.
      return labels.has(label);
    });
  }

  //it filters the invoices array using the corresponding grouping rules.
  return invoices.filter((invoice) => {
    const label =
      /* this is another nested ternary expression.
      - if the report is billing-trend:
          Group by billing month.
        Otherwise, if the report is invoice-status:
          Group by invoice status.
        Otherwise:
          Group by account.*/
      report === "billing-trend"
        ? formatMonth(invoice.billingPeriodStart || invoice.period)
        : report === "invoice-status"
          ? invoice.status || "Unknown"
          : invoice.account || "Unassigned";

    //checks invoice's group label is present in the visible report groups.
    return labels.has(label);
  });
}

/*This function produces a list of text strings describing the filters applied to the report.
  Period: 01 Oct 2026 – 31 Oct 2026
  Account: DHL Express
  Fleet: Fleet Dubai
  Asset status: Active
  Search: Mercedes
*/
function getAppliedFilters(filters, search) {
  return [
    `Period: ${filters.fromDate || filters.toDate ? `${formatExportDate(filters.fromDate) || "Start"} – ${formatExportDate(filters.toDate) || "End"}` : "All available dates"}`,
    `Account: ${filters.account || "All Accounts"}`,
    filters.fleet ? `Fleet: ${filters.fleet}` : null,
    filters.assetStatus ? `Asset status: ${filters.assetStatus}` : null,
    filters.billingStatus ? `Billing status: ${filters.billingStatus}` : null,
    search ? `Search: ${search}` : null,
    //Removes falsy account values, such as null, undefined, and empty strings.
  ].filter(Boolean);
}

/*This function calculates the summary metrics displayed in the PDF.
Its behavior depends on whether the report concerns assets or invoices. */
function getSummaryMetrics({ report, reportRows, reportIsAsset }) {
  //calculates the number of distinct, non-falsy account values. extracts account from each row and [new Set(...)] removes duplicate account names.
  const accounts = new Set(reportRows.map((row) => row.account).filter(Boolean))
    .size;

  //If the report concerns assets, the function calculates asset-related metrics.
  if (reportIsAsset) {
    /* The function filters reportRows to retain rows
        whose normalized device_State equals "Active".
       After filtering, .length returns the number of
        matching records. */
    const statusCount = (status) =>
      reportRows.filter((row) => normalizeStatus(row.device_State) === status)
        .length;

    //special summary for asset status and lifecycle reports
    if (report === "asset-status" || report === "asset-lifecycle") {
      return [
        ["Total assets", reportRows.length],
        ["Active", statusCount("Active")],
        ["Under repair", statusCount("Under Repair")],
        ["Decommissioned", statusCount("Decommissioned")],
      ];
    }

    //summary for other asset reports
    return [
      //creates the first metric.
      [
        //if the report is asset acquisition, the label is: Total assets added, otherwise: Assets in report
        report === "asset-acquisition"
          ? "Total assets added"
          : "Assets in report",
        //counts the supplied records.
        reportRows.length,
      ],

      //displays the distinct account count calculated earlier.
      ["Accounts represented", accounts],

      //calculates the number of distinct, non-falsy values similar to account count logic.
      [
        "Fleets represented",
        new Set(reportRows.map((row) => row.fleet).filter(Boolean)).size,
      ],

      //counts the records for which row.isBilling is truthy.
      [
        "Billing-enabled assets",
        reportRows.filter((row) => row.isBilling).length,
      ],
    ];
  }

  //calculate the total invoiced amount.
  const total = reportRows.reduce(
    (sum, invoice) => sum + (Number(invoice.totalAmount) || 0),
    0,
  );

  //calculates the sum of invoices whose status is "paid".
  const paid = reportRows.reduce(
    (sum, invoice) =>
      (invoice.status || "").toLowerCase() === "paid"
        ? sum + (Number(invoice.totalAmount) || 0)
        : sum,
    0,
  );

  //calculates the sum of invoices whose normalized status belongs to: ["pending", "generated", "sent"].
  const pending = reportRows.reduce(
    (sum, invoice) =>
      ["pending", "generated", "sent"].includes(
        (invoice.status || "").toLowerCase(),
      )
        ? sum + (Number(invoice.totalAmount) || 0)
        : sum,
    0,
  );

  //calculates the sum of invoices whose status is "overdue".
  const overdue = reportRows.reduce(
    (sum, invoice) =>
      (invoice.status || "").toLowerCase() === "overdue"
        ? sum + (Number(invoice.totalAmount) || 0)
        : sum,
    0,
  );

  //return the invoice metrics and later displayed in the PDF's summary cards.
  return [
    ["Invoices in report", reportRows.length],
    ["Total invoiced", money(total)],
    ["Total paid", money(paid)],
    ["Outstanding", money(pending)],
    ["Overdue", money(overdue)],
  ];
}

//This function escapes characters that have special meanings in XML.
//Use: PDF chart is constructed using SVG, and SVG is an XML-based format.
function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/*This function converts grouped report data into an SVG(Scalable Vector Graphics) horizontal bar chart.
  Recieves two objects: 
    config: The chart configuration.
    rows: The grouped report rows to visualize.*/
function makeChartSvg({ config, rows }) {
  //creates a shallow copy of the array so that sorting doesn't directly reorder the original rows array.
  const chartRows = [...rows];

  //checks chartType is "bar" or not
  if (config.type === "bar") {
    //creates a new array containing the same row references.
    chartRows.sort((left, right) => left.sortValue - right.sortValue);
  }

  /*the .slice() method creates a new array containing elements from index 0 up to, but not including, index 24. 
  the cart displays at most 24 rows. */
  const displayedRows = chartRows.slice(0, 24);

  /*this establishes an SVG width of 758 coordinate units.
  the width also determines how far the bars can extend and where their value labels can appear.*/
  const width = 758;

  //each displayed data row receives 26 coordinate units of vertical space.
  const rowHeight = 26;

  //calculate the chart height.
  const height = Math.max(rowHeight, displayedRows.length * rowHeight);

  /*the maximum is calculated from all chartRows, not just displayedRows.
  this means that if the largest value belongs to a row outside the first 24 displayed rows, the visible bars will still be scaled relative to that larger value. */
  const maximum = Math.max(
    1,
    ...chartRows.map((row) => Number(row[config.metric]) || 0),
  );

  //set the bar's starting position
  const barLeft = 190;

  //set the maximum bar width
  const barWidth = 420;

  //construct the bars array
  const bars = displayedRows
    .map((row, index) => {
      //vertical coordinate depends on the row's index.
      const y = index * rowHeight;

      //retrieves the configured metric from the current row and converts it to a number.
      const value = Number(row[config.metric]) || 0;

      //converts the row's label to a string.
      const label = String(row.label);

      //calculates the width of the bar in proportion to its value.
      const widthValue = Math.max(0, (value / maximum) * barWidth);

      //determines how the numeric value should appear beside the bar.
      const displayValue =
        config.metric === "amount" ? money(value) : String(value);

      //determines the horizontal coordinate of the text displaying the value.
      const valueLeft = Math.min(barLeft + widthValue + 8, width - 90);

      /*generate the SVG markup
        - <text> element displays the group label.
        - <line/> element draws a horizontal line beneath the row.
        - <rect/> draws the actual bar.
        - <text> diisplays the numerical or monetary value associated with the bar.*/
      return `<text x="0" y="${y + 13}" font-size="10" fill="${PDF_THEME_COLOR}">${escapeXml(label)}</text><line x1="${barLeft}" y1="${y + 24}" x2="${barLeft + barWidth}" y2="${y + 24}" stroke="#e6ebf2" stroke-width="1"/><rect x="${barLeft}" y="${y + 5}" width="${widthValue}" height="10" rx="3" fill="${PDF_ACCENT_COLOR}"/><text x="${valueLeft}" y="${y + 13}" font-size="8" fill="${PDF_THEME_COLOR}">${escapeXml(displayValue)}</text>`;
    })
    //join all chart rows
    .join("");

  //return the SVG and hidden-row count
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${bars}</svg>`,
    hiddenRows: chartRows.length - displayedRows.length,
  };
}

/*This function creates one summary card using a pdfmake document-definition object. 
  Recieve the label and value
  - label: title displayed on the card
  - value: metric displayed beneath the title.*/
function makeSummaryCard(label, value) {
  return {
    //In pdfmake, stack arranges multiple content elements vertically.
    stack: [
      //configure the label e.g. TOTAL ASSETS
      {
        text: label.toUpperCase(),
        bold: true,
        color: PDF_THEME_COLOR,
        fontSize: 8,
        margin: [0, 0, 0, 7],
      },
      //configure the value e.g. 10
      {
        text: String(value),
        bold: true,
        color: PDF_THEME_COLOR,
        fontSize: 15,
      },
    ],
    //configure card styling
    fillColor: "#f3f6fa",
    border: [true, true, true, true],
    //borderColor: ["#cbd5e1", "#cbd5e1", "#cbd5e1", "#cbd5e1"],
    margin: [8, 8, 8, 8],
  };
}

/*This function arranges multiple summary cards in one horizontal row. 
It uses a pdfmake table as a layout mechanism.*/
function makeSummaryCards(metrics) {
  return {
    table: {
      /*creates an array with a length equal to the number of metrics. e.g. Array(4) and .fill("*") fills all four slots with "*". 
      In pdfmake, "*" represents a flexible column width.*/
      widths: Array(metrics.length).fill("*"),

      //create one table row
      body: [metrics.map(([label, value]) => makeSummaryCard(label, value))],
    },

    //configure the table styling
    layout: {
      //hLineColor: () => "#dfe5ee",
      //vLineColor: () => "#dfe5ee",
      //hLineWidth: () => 0.6,
      //vLineWidth: () => 0.6,
      //paddingLeft: () => 2,
      //paddingRight: () => 2,
      //paddingTop: () => 2,
      //paddingBottom: () => 2,
      hLineColor: () => "#dfe5ee",
      vLineColor: () => "#cbd5e1",
      hLineWidth: () => 0.8,
      vLineWidth: () => 0.8,
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 6,
      paddingBottom: () => 6,
    },
  };
}

/*This function retrieves and formats an individual table cell value before inserting it into the PDF.
  It performs a similar role to formatCellValue(), but it uses PDF-specific formatting. */
function getPdfTableValue(key, row) {
  /*format asset status  e.g., "active" might become "Active".
  - enables the PDF table builder to recognize standardized status values and apply the appropriate badge styling. */
  if (key === "device_State") return normalizeStatus(row[key]);

  //convert billing-enabled values to Yes or No
  if (key === "isBilling")
    return row[key] === true || row[key] === "true" ? "Yes" : "No";

  //format monetary values e.g., $xx.xx
  if (key === "totalAmount" || key === "amount") return money(row[key]);

  //thi produce a display-friendly date
  if (["createdDate", "invoiceDate", "dueDate"].includes(key))
    return formatExportDate(row[key]);

  //it prefers row.period if that value is truthy. Otherwise, it formats the billing-period start date.
  if (key === "billingPeriodStart") return row.period || formatMonth(row[key]);

  //For other columns, the function returns the property value directly. If it is null or undefined, it returns an empty string.
  return row[key] ?? "";
}

/*This function defines the columns used in grouped PDF summary tables. */
function getGroupedPdfColumns(report, reportIsAsset) {
  /* determined the first column's heading
  - If the report is asset-acquisition:
      Label the first column "Month".
    
  - Otherwise, if the report is asset-status,asset-lifecycle, or invoice-status:
      Label the first column "Status".
    
  - Otherwise:
      Label the first column "Group". */
  const label =
    report === "asset-acquisition"
      ? "Month"
      : ["asset-status", "asset-lifecycle", "invoice-status"].includes(report)
        ? "Status"
        : "Group";

  return [
    //data property is label, and the displayed heading is determined by the preceding condition.
    ["label", label],
    //If the report concerns assets, the heading is "Assets".Otherwise, the heading is "Invoices"
    ["count", reportIsAsset ? "Assets" : "Invoices"],
    //If reportIsAsset is false, the ternary expression returns: [["amount", "Amount"]], otherwise an empty array. therefore, Final result contains only two columns.
    ...(!reportIsAsset ? [["amount", "Amount"]] : []),
  ];
}

/*This function is responsible for constructing the tables used in the PDF. */
function makePdfTable(columns, rows) {
  //--------------NOT IN USE ----------------
  // const columnWeights = {
  //   account: 2.2,
  //   fleet: 1.8,
  //   assetNumber: 1.25,
  //   device_State: 1.3,
  //   createdDate: 1.2,
  //   isBilling: 0.9,
  //   invoiceNumber: 1.25,
  //   invoiceDate: 1.2,
  //   dueDate: 1.2,
  //   billingPeriodStart: 1.4,
  //   totalAmount: 1.1,
  //   amount: 1.1,
  //   count: 0.8,
  //   label: 3,
  // };
  // const numericColumns = new Set(["count", "amount", "totalAmount"]);
  // const weights = columns.map(([key]) => columnWeights[key] || 1);
  // const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  // const availableWidth = 757 - columns.length * 4 - (columns.length + 1) * 0.5;

  return {
    table: {
      //tells pdfmake that the first row is the table header. Header rows can be repeated when a table continues across pages.
      headerRows: 1,
      //keep the header together with one following row when laying out the table across pages.
      keepWithHeaderRows: 1,
      //not to split an individual table row across pages.
      dontBreakRows: true,
      //Use proportional widths to prioritize descriptive and account columns.
      widths: columns.map(() => "*"),

      body: [
        //This maps each column definition to a header-cell object.
        columns.map(([, label]) => ({
          text: label,
          bold: true,
          color: "#ffffff",
          fillColor: PDF_THEME_COLOR,
          fontSize: 8,
          //alignment: numericColumns.has(key) ? "right" : "left",
          margin: [5, 6, 5, 6],
        })),

        //Begin the detailed rows
        ...rows.map((row, index) =>
          //create one cell for each column e.g. ["account","Account"] produces: key="account"
          columns.map(([key]) => {
            //calls the PDF-specific value formatter. e.g. getPdfTableValue("isBilling", row) return: Yes
            const value = getPdfTableValue(key, row);

            //the function applies special styling.
            //e.g. "Active" -- Background: Light green and Text: Dark green and so on.
            const badgeColors = {
              Active: ["#e8f3ec", "#23412e"],
              Decommissioned: ["#eef0f3", "#414957"],
              "Under Repair": ["#fff3df", "#62400b"],
              "New Asset": ["#e8f0fb", "#24466f"],
            };
            /*this uses array destructing.
                - select the badge colors badgeColors[value] --- If the status doesn't exist in badgeColors, the function uses a neutral gray background and dark gray text.*/

            const isStatus = key === "device_State";

            const [background, color] = isStatus
              ? badgeColors[value] || ["#f1f3f6", "#414957"]
              : [index % 2 === 0 ? "#ffffff" : "#f5f7fa", PDF_THEME_COLOR];

            //return the status cell
            /*return {
              text: String(value),
              bold: true,
              fontSize: 11,
              color,
              fillColor: background,
              margin: [5, 6, 5, 6],
            };*/

            // return a normal table cell
            return {
              /*Converts the cell value into text.
              - This is important because pdfmake table cells can contain different data types, 
              but this function wants to display ordinary text. */
              text: String(value ?? ""),
              fontSize: 8,
              color,
              fillColor: background,
              //alignment: numericColumns.has(key) ? "right" : "left",
              margin: [5, 5, 5, 5],
            };
          }),
        ),
      ],
    },
    //configure the table grid
    layout: {
      hLineColor: () => "#e1e7ef",
      vLineColor: () => "#e1e7ef",
      hLineWidth: () => 0.5,
      vLineWidth: () => 0.5,
      paddingLeft: () => 2,
      paddingRight: () => 2,
      paddingTop: () => 1,
      paddingBottom: () => 1,
    },
  };
}

/*The main PDF builder: The function receives the information needed to construct the entire PDF.
It returns a pdfmake document definition.
  - report: Report identifier used by the configuration and filtering logic.
  - selectedReport: Information about the selected report, including its label and group
  - reportDescription: Descriptive text shown beneath the report title. 
  - reportIsAsset: Determines whether the report concerns assets or invoices.
  - groupedReport: Indicates whether grouped summary rows should be displayed. 
  - visibleRows: The report rows currently displayed by the application.
  - assets: Asset records used to construct detailed asset sections.
  - invoices: Invoice records used to construct detailed invoice sections. 
  - filters: The currently selected report filters.
  - search: The current search term.
  - reportColumns: getReportColumns: Renames the supplied `reportColumns` property to a local variable named `getReportColumns`.
 */
function createReportPdfDefinition({
  report,
  selectedReport,
  //reportDescription,
  reportIsAsset,
  groupedReport,
  visibleRows,
  assets,
  invoices,
  filters,
  search,
  reportColumns: getReportColumns,
}) {
  //These records are later used to calculate summary metrics and populate the detailed PDF table.
  const detailRows = getMatchingDetailRows({
    report,
    reportIsAsset,
    visibleRows,
    assets,
    invoices,
  });

  //This creates the category label shown in the PDF header.
  const category = `${selectedReport.group.toUpperCase()} REPORT`;

  //This calls getSummaryMetrics() with the selected report information and the detailed rows. The summary function then calculates the appropriate asset or invoice metrics.
  const metrics = getSummaryMetrics({
    report,
    reportRows: detailRows,
    reportIsAsset,
  });

  /*Initialize the PDF content 
  - this begins the array of elements that will appear in the PDF's main content area.
  - Pdfmake processes the content array in order.*/
  const content = [
    //This creates a text element containing the report's label. e.g. Asset Status becomes ASSET STATUS
    { text: selectedReport.label.toUpperCase(), style: "title" },

    //This inserts the report's descriptive text beneath the title. The actual text comes from reportDescription.
    //---------------NOT IN USE-----------------------
    //{ text: reportDescription, style: "description" },

    //This adds metadata describing when the PDF was generated and which filters were selected.
    //e.g. Generated: 12 Oct 2026    Period: 01 Oct 2026 – 31 Oct 2026    ·    Account: DHL Express
    {
      text: `Generated: ${formatExportDate(new Date())}    ${getAppliedFilters(filters, search).join("    ·    ")}`,
      style: "metadata",
    },

    //Add the summary heading and summary cards
    { text: "SUMMARY STATISTICS", style: "sectionHeading" },
    makeSummaryCards(metrics),
  ];

  //This retrieves the configuration associated with the selected report.
  const chartConfig = reportChartConfig[report];

  /*This filters the visible report rows to retain only rows whose count converts to a number greater than zero.
  e.g. [
          { label: "September 2026", count: 0 },
          { label: "October 2026", count: 10 },
          { label: "November 2026", count: 5 }
        ]
    produces:
        [
          { label: "October 2026", count: 10 },
          { label: "November 2026", count: 5 }
        ]
  */
  const populatedMonths = visibleRows.filter((row) => Number(row.count) > 0);

  //Detect a single-month asset-acquisition report, But if there are two populated months, it produces false.
  const singleMonthAddition =
    report === "asset-acquisition" && populatedMonths.length <= 1;

  //Show a single-period acquisition count as a slim bar, not a chart card.
  if (singleMonthAddition) {
    const month = populatedMonths[0];
    const chart = makeChartSvg({
      config: chartConfig,
      rows: [
        month || {
          label: "Selected period",
          count: 0,
          sortValue: 0,
        },
      ],
    });

    content.push(
      {
        text: "MONTHLY ASSET ADDITIONS",
        style: "sectionHeading",
        //margin: [0, 40, 0, 6],
      },
      {
        svg: chart.svg,
        width: 758,
        margin: [0, 0, 0, 4],
      },
    );
  }

  //Handle other grouped reports that have charts
  else if (
    groupedReport &&
    chartConfig &&
    chartConfig?.type !== "table" &&
    visibleRows.length
  ) {
    //This calls the SVG chart generator.
    const chart = makeChartSvg({ config: chartConfig, rows: visibleRows });

    //Add the chart heading and SVG to the PDF
    content.push(
      //reads the chart's title, and displays it as a section heading e.g. ASSET STATUS BREAKDOWN
      { text: chartConfig.title.toUpperCase(), style: "sectionHeading" },
      //embed the SVG
      { svg: chart.svg, width: 758, margin: [0, 0, 0, 4] },
    );
    //Warn when some groups aren't shown in the chart. If the total number of groups exceeds 24, hiddenRows will be positive.
    if (chart.hiddenRows > 0) {
      content.push({
        text: `Chart shows 24 of ${visibleRows.length} groups; the detailed table includes all matching records.`,
        style: "note",
      });
    }
  }

  //Adding grouped and detailed tables
  if (groupedReport) {
    content.push(
      {
        text:
          report === "asset-status" || report === "asset-lifecycle"
            ? "ASSET STATUS SUMMARY"
            : "REPORT SUMMARY",
        style: "sectionHeading",
      },
      makePdfTable(getGroupedPdfColumns(report, reportIsAsset), visibleRows),
    );
  }

  //Add the detailed section heading
  content.push(
    {
      /*If groupedReport is true:
          If reportIsAsset is true:
            "DETAILED ASSET RECORDS"
          Otherwise:
            "INVOICE DETAILS"
        Otherwise:
          "REPORT DETAILS" */
      text: groupedReport
        ? reportIsAsset
          ? "DETAILED ASSET RECORDS"
          : "INVOICE DETAILS"
        : "REPORT DETAILS",
      style: "sectionHeading",
      margin: [0, 10, 0, 5],
    },
    //Add the detailed table or an empty-state message
    detailRows.length
      ? makePdfTable(getReportColumns(report), detailRows)
      : { text: "No records match the selected filters.", style: "note" },

    //Add the closing note
    {
      text: "This report reflects the selected filters and reporting period.",
      style: "note",
      margin: [0, 10, 0, 0],
    },
  );

  //RETURNING THE PDF DOCUMENT DEFINITION
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [42, 68, 42, 58],
    /*This defines the PDF's repeating header.
    In pdfmake, a function supplied to header can return the header content for each page. */
    header: () => ({
      //set the header margins
      margin: [42, 22, 42, 0],

      /*The stack contains two elements:
        A row with the Guardian name and report category.
        A horizontal accent line.
      They are arranged vertically. */
      stack: [
        {
          columns: [
            { svg: GUARDIAN_LOGO_SVG, width: 22 },
            //Display the Guardian brand
            {
              text: "GUARDIAN",
              bold: true,
              color: PDF_THEME_COLOR,
              fontSize: 14,
              margin: [0, 3, 0, 0],
            },
            //Display the report category
            {
              text: category,
              alignment: "right",
              color: PDF_THEME_COLOR,
              fontSize: 9,
              margin: [0, 3, 0, 0],
            },
          ],
          columnGap: 6,
        },
        {
          //Pdfmake's canvas property allows graphical elements to be drawn.
          canvas: [
            {
              //The line separates the header from the rest of the document.
              type: "line",
              x1: 0,
              y1: 8,
              x2: 757,
              y2: 8,
              lineWidth: 1,
              lineColor: PDF_ACCENT_COLOR,
            },
          ],
        },
      ],
    }),

    /*Defining the PDF footer
      receives two arguments: 
        - currentpage: represents the current oage number.
        - pageCount: represents the total number of pages in the generated PDF.
    */
    footer: (currentPage, pageCount) => ({
      margin: [42, 0, 42, 15],
      stack: [
        {
          //Pdfmake's canvas property allows graphical elements to be drawn.
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 0,
              x2: 757,
              y2: 0,
              lineWidth: 0.7,
              lineColor: "#dfe5ee",
            },
          ],
          margin: [0, 0, 0, 6],
        },
        {
          columns: [
            //Add the footer label
            {
              text: "Generated by Guardian",
              color: PDF_THEME_COLOR,
              fontSize: 10,
            },
            //Display the page numbers
            {
              text: `Page ${currentPage} of ${pageCount}`,
              alignment: "right",
              color: PDF_THEME_COLOR,
              fontSize: 10,
            },
          ],
        },
      ],
    }),
    content,

    //Defining PDF Text Styles
    styles: {
      //e.g. { text: selectedReport.label.toUpperCase(), style: "title" } this makes the main report title more prominent.
      title: {
        color: PDF_THEME_COLOR,
        fontSize: 16,
        bold: true,
        margin: [0, 0, 0, 5],
      },
      //e.g. { text: reportDescription, style: "description" } it uses the default font weight unless another formatting rule applies.
      description: {
        color: PDF_THEME_COLOR,
        fontSize: 8,
        margin: [0, 0, 0, 6],
      },
      //e.g. {getAppliedFilters(filters, search).join("    ·    ")}`, style: "metadata", this information is less prominent than the report title but remains readable.
      metadata: {
        color: PDF_THEME_COLOR,
        fontSize: 8,
        margin: [0, 0, 0, 8],
        //lineHeight: 1.3,
      },
      //e.g. { text: "SUMMARY STATISTICS", style: "sectionHeading" } Pdfmake looks up the sectionHeading definition and applies it.
      sectionHeading: {
        color: PDF_THEME_COLOR,
        fontSize: 9,
        bold: true,
        margin: [0, 8, 0, 7],
        keepWithNext: true,
      },
      //e.g. { text: "No records match the selected filters.", style: "note" }
      note: { color: PDF_THEME_COLOR, fontSize: 10 },
    },
    //This establishes default formatting for content that doesn't override those properties.
    defaultStyle: {
      font: "Roboto",
      fontSize: 7,
      color: PDF_THEME_COLOR,
      //lineHeight: 1.25,
    },
  };
}

/*Generating and Downloading the PDF 
- This function loads pdfmake, supplies its font files, creates the PDF, and triggers the download.*/
export async function exportReportPdf(options) {
  //Dynamically import pdfmake
  const [{ default: pdfMake }, { default: pdfFonts }] =
    await /*Promise.all([...]): The code starts both imports and waits for both Promises to resolve. 
    - If both imports succeed, execution continues.
    - If either import rejects, Promise.all() rejects, and the
      subsequent statements in this function won't execute normally*/
    Promise.all([
      /* - Unlike a static import at the top of the file, a dynamic
         import loads a module at runtime and returns a Promise.
       - It can be useful for loading a relatively large PDF
         library only when a user requests an export. */
      import("pdfmake/build/pdfmake.js"),
      //This allows pdfmake to access the font data when rendering a PDF.
      import("pdfmake/build/vfs_fonts.js"),
    ]);
  //Assign the virtual font system to make the bundled font files available during PDF generation.
  pdfMake.vfs = pdfFonts;
  pdfMake
    //create the PDF definition
    .createPdf(createReportPdfDefinition(options))
    .open();
  //trigger the download
  /*  - This is a browser-side download.
        - Your code does not send the PDF to Guardian's backend, 
          save it in UploadedFiles, or store its path in SQL Server. */
  //.download(`${options.report}-report.pdf`);
}
