import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

export const getProducts = (params) => api.get("/api/products", { params });
export const createCart = (customer_id) => api.post("/api/cart", { customer_id });
export const getCart = (cart_id) => api.get(`/api/cart/${cart_id}`);
export const addToCart = (cart_id, product_id, quantity = 1) =>
  api.post("/api/cart/items", { cart_id, product_id, quantity });
export const removeFromCart = (item_id) => api.delete(`/api/cart/items/${item_id}`);
export const getCartTotal = (cart_id) => api.get(`/api/cart/${cart_id}/total`);
export const sendChat = (payload) => api.post("/api/chat", payload);
export const createPayment = (cart_id) => api.post("/api/payment/create", { cart_id });
export const verifyPayment = (payload) => api.post("/api/payment/verify", payload);
export const createOrder = (payload) => api.post("/api/orders", payload);
export const getAuditLogs = () => api.get("/api/audit-logs");
export const getDashboardStats = () => api.get("/api/dashboard/stats");
