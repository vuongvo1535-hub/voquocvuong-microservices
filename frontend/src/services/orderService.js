import { orderApi } from "./api";

export const orderService = {
  getAll: async () => {
    const response = await orderApi.get("/orders");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/orders/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/orders", data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await orderApi.put(`/orders/${id}`, { status });
    return response.data;
  },
  cancelOrder: async (id) => {
    const response = await orderApi.put(`/orders/${id}/cancel`);
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/orders/${id}`);
  },
  getProductFromProductService: async (id) => {
    const response = await orderApi.get(`/orders/product/${id}`);
    return response.data;
  },
  sendDemoEmail: async (payload) => {
    const response = await orderApi.post("/demo/order", payload);
    return response.data;
  },
};
