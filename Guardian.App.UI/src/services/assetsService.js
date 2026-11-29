import api from "./api";

export const getAssets = async (
  page,
  pageSize,
  search,
  status,
  filters = {},
) => {
  const response = await api.get("/Asset/GetAssets", {
    params: {
      page,
      pageSize,
      search,
      status,
      account: filters.account || undefined,
      fleet: filters.fleet || undefined,
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
    },
  });

  return response.data;
};

export const getAssetByAssetId = async (assetId) => {
  const response = await api.get("/Asset/GetAssetByAssetId", {
    params: {
      assetId,
    },
  });

  return response.data;
};

export const getAssetEventDeatils = async (assetNumber) => {
  const response = await api.get("/Asset/GetAssetEventDeatils", {
    params: {
      assetNumber,
    },
  });

  return response.data;
};

export const bulkInsertByAssetUpload = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post("/Asset/BulkInsertByAssetUpload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const updateAssetByAssetID = async (assetId, assetModel) => {
  const response = await api.put("/Asset/UpdateAssetByAssetID", assetModel, {
    params: {
      assetId,
    },
  });

  return response.data;
};

export const updateAssetStatus = async (assetId, status, notes) => {
  const response = await api.put("/Asset/UpdateAssetStatus", null, {
    params: {
      assetId,
      status,
      notes,
    },
  });

  return response.data;
};

export const decommissioedByAssetID = async (assetId) => {
  const response = await api.delete("/Asset/DecommisionedByAssetID", null, {
    params: {
      assetId,
    },
  });

  return response.data;
};
