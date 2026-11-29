import api from "./api";

export const startBillingByAssetID = async (assetId, billingModel) => {
  const response = await api.post(
    "/Billing/StartBillingByAssetID",
    billingModel,
    {
      params: {
        assetId,
      },
    },
  );

  return response.data;
};

export const getBillingStatsCards = async () => {
  const response = await api.get("/Billing/GetBillingStatsCards");

  return response.data;
};

export const getInvoices = async (filters = {}) => {
  const response = await api.get("/Billing/GetInvoices", {
    params: {
      account: filters.account || undefined,
      status: filters.status || undefined,
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
    },
  });

  return response.data;
};

export const getInvoiceDetails = async (invoiceId) => {
  const response = await api.get("/Billing/GetInvoiceDetails", {
    params: {
      invoiceId,
    },
  });

  return response.data;
};

export const getInvoicePdf = async (invoiceId) => {
  const response = await api.get("/Billing/DownloadInvoicePdf", {
    params: {
      invoiceId,
    },
    responseType: "blob",
  });

  return response.data;
};

export const getBulkInvoicePreview = async (billingPeriod) => {
  const response = await api.get("/Billing/GetBulkInvoicePreview", {
    params: {
      billingPeriod,
    },
  });

  return response.data;
};

export const generateBulkInvoices = async (billingPeriod) => {
  const response = await api.post("/Billing/GenerateBulkInvoices", null, {
    params: {
      billingPeriod,
    },
  });

  return response.data;
};

export const sendInvoiceByCustomerEmail = async (invoiceId) => {
  const response = await api.post("/Billing/SendInvoiceByCustomerEmail", null, {
    params: {
      invoiceId,
    },
  });

  return response.data;
};

export const previewBulkInvoiceSend = async (invoiceIDs) => {
  const response = await api.post("/Billing/PreviewBulkInvoiceSend", {
    invoiceIDs,
  });

  return response.data;
};

export const sendSelectedInvoices = async (invoiceIDs) => {
  const response = await api.post("/Billing/SendSelectedInvoices", {
    invoiceIDs,
  });

  return response.data;
};

export const downloadSelectedInvoices = async (invoiceIDs) => {
  const response = await api.post(
    "/Billing/DownloadSelectedInvoices",
    { invoiceIDs },
    { responseType: "blob" },
  );

  return response.data;
};
