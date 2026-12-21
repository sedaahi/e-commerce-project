import { api } from "./api";

// Dashboard & raporlar
export const getDashboard = () => api.get("/admin/dashboard");
export const getSalesReport = (params) =>
  api.get("/admin/reports/sales", { params });

// Kullanıcılar
export const getAdminUsers = (params) => api.get("/admin/users", { params });
export const updateUserRole = (id, roleId) =>
  api.patch(`/admin/users/${id}/role`, { role_id: roleId });
export const updateUserStatus = (id, enabled) =>
  api.patch(`/admin/users/${id}/status`, { enabled });

// Ürünler
export const getAdminProducts = (params) =>
  api.get("/admin/products", { params });
export const createAdminProduct = (data) =>
  api.post("/admin/products", data);
export const updateAdminProduct = (id, data) =>
  api.put(`/admin/products/${id}`, data);
export const deleteAdminProduct = (id) =>
  api.delete(`/admin/products/${id}`);

// Siparişler
export const getAdminOrders = (params) => api.get("/admin/orders", { params });
export const updateOrderStatus = (id, status) =>
  api.patch(`/admin/orders/${id}/status`, { status });

// Bilgisayardan görsel yükler; { id, url } döner.
export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/admin/uploads", formData);
};
