import { productApi } from "./api";

export const productService = {
  getAll: async () => {
    const response = await productApi.get("/products");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/products/${id}`);
    return response.data;
  },
  getDetail: async (id) => {
    const response = await productApi.get(`/products/${id}/detail`);
    return response.data;
  },
  getRelated: async (id, limit = 4) => {
    const response = await productApi.get(`/products/${id}/related`, {
      params: { limit },
    });
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/products", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await productApi.put(`/products/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await productApi.delete(`/products/${id}`);
  },
};
