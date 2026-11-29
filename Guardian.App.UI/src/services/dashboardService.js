import api from "./api";

export const dashboard = async () => {
  const response = await api.get("/Dashboard/Dashboard");

  return response.data;
};
