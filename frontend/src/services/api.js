import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach authentication token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Authentication
export const authAPI = {
  login: (data) => api.post("/api/auth/login", data),
};

// Laboratories
export const laboratoryAPI = {
  getAll: () => api.get("/api/laboratories"),
  add: (data) => api.post("/api/laboratories", data),
  update: (id, data) => api.put(`/api/laboratories/${id}`, data),
  delete: (id) => api.delete(`/api/laboratories/${id}`),
  restore: (id) => api.patch(`/api/laboratories/${id}/restore`),
};

// Equipment
export const getEquipment = (labId) =>
  api.get("/api/equipment", { params: { lab_id: labId } });

export const addEquipment = (data) =>
  api.post("/api/equipment", data);

export const updateEquipment = (id, data) =>
  api.put(`/api/equipment/${id}`, data);

export const deleteEquipment = (id) =>
  api.delete(`/api/equipment/${id}`);

// Complaints
export const getComplaints = () => api.get("/api/complaints");
export const addComplaint = (data) => api.post("/api/complaints", data);
export const updateComplaint = (id, data) =>
  api.put(`/api/complaints/${id}`, data);
export const deleteComplaint = (id) =>
  api.delete(`/api/complaints/${id}`);

// Users
export const getUsers = () => api.get("/api/users");
export const addUser = (data) => api.post("/api/users", data);
export const updateUser = (id, data) =>
  api.put(`/api/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/api/users/${id}`);

export default api;