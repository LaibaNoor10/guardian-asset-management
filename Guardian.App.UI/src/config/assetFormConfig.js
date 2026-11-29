// ========================================================
// Asset Page Tabs
// Controls the tabs displayed above the asset table.
// ========================================================
export const tabs = [
  "All Assets",
  "Billing",
  "Under Repair",
  "Inventory",
  "Decommissioned",
];

//=========================================================
// Asset Row Actions
// Defines the actions available from the three-dot menu.
//
// Format:
// [actionValue, displayLabel]
//
// actionValue is passed to the action handler and determines
// which form/workflow should be opened.
//=========================================================
export const assetActions = [
  ["Edit", "Edit Asset"],
  ["Status", "Change Status"],
  ["Billing", "Start Billing"],
];

// ========================================================
//Configuration.
// Instead of hardcoding inputs.
//e.g. { name:"assetNumber", label:"Asset Number"} means: <input name="assetNumber" /> will be generated dynamically.
// ========================================================
export const assetFields = [
  { name: "assetNumber", label: "Asset Number", readOnly: true },
  { name: "serial_Number", label: "Serial Number", readOnly: true },
  { name: "account", label: "Account" },
  { name: "fleet", label: "Fleet" },
  { name: "vehicle", label: "Vehicle" },
  { name: "software_Version", label: "Software Version", readOnly: true },
  { name: "monitored", label: "Monitored", readOnly: true },
  { name: "device_State", label: "Status", readOnly: true },
  //{ name: "createdBy", label: "Created By" },
];

//=========================================================
// Status Change Fields
// Shared fields used for all asset status changes such as:
// Decommissioned, Under Repair, and Repaired.
//=========================================================
const workflowFields = [
  { name: "assetNumber", label: "Asset Number", readOnly: true },
  { name: "serial_Number", label: "Serial Number", readOnly: true },
  { name: "account", label: "Account", readOnly: true },
  { name: "fleet", label: "Fleet", readOnly: true },
  {
    name: "device_State",
    label: "Status Change",
    type: "select",
    options: ["Active", "Decommissioned", "Under Repair", "Repaired"],
    required: true,
  },
  {
    name: "notes",
    label: "Reason for Change",
    type: "textarea",
    required: true,
  },
];

// ========================================================
// Billing Fields
// Fields required when starting billing.
// ========================================================
const billingFields = [
  { name: "assetNumber", label: "Asset Number", readOnly: true },
  { name: "account", label: "Account", readOnly: true },
  { name: "fleet", label: "Fleet", readOnly: true },

  {
    name: "monitored",
    label: "Monitored",
    readOnly: true,
  },

  // {
  //   name: "device_State",
  //   label: "Device State",
  //   readOnly: true,
  // },

  {
    name: "fee",
    label: "Fee",
    type: "number",
    required: true,
    step: "0.01",
    min: "0",
  },
  {
    name: "rentalTermMonths",
    label: "Rental Term (months)",
    type: "number",
    required: true,
  },

  {
    name: "billingStartDate",
    label: "Billing Start Date",
    type: "date",
    required: true,
  },

  {
    name: "billingEndDate",
    label: "Billing End Date",
    type: "date",
    readOnly: true,
  },
  // {
  //   name: "notes",
  //   label: "Notes",
  //   type: "textarea",
  // },
];

//Billing Info for Active Assets
export const billingInfoFields = [
  {
    name: "fee",
    label: "Fee",
    readOnly: true,
  },
  {
    name: "rentalTermMonths",
    label: "Rental Term (months)",
    readOnly: true,
  },
  {
    name: "billingStartDate",
    label: "Billing Start Date",
    readOnly: true,
  },
  {
    name: "billingEndDate",
    label: "Billing End Date",
    readOnly: true,
  },
];

//=========================================================
// Action Definitions
// Defines the form configuration for each row action.
//=========================================================
export const actionDefinitions = {
  Edit: {
    kicker: "Asset details",
    title: "Edit Asset",
    submitLabel: "Save Changes",
    fields: assetFields,
  },
  Billing: {
    kicker: "Billing setup",
    title: "Start Billing",
    submitLabel: "Start Billing",
    fields: billingFields,
  },
  Status: {
    kicker: "Status change",
    title: "Change Asset Status",
    submitLabel: "Save Changes",
    fields: workflowFields,
  },
};
