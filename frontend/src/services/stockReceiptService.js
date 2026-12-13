import { productApi } from "./api";

export const stockReceiptService = {
  getAll: async () => {
    const response = await productApi.get("/stock-receipts");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/stock-receipts/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/stock-receipts", data);
    return response.data;
  },
};
