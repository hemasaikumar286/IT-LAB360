import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});
const API_URL = import.meta.env.VITE_API_URL;
// Attach authentication token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// AUTHENTICATION
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
};

// LABORATORIES
export const laboratoryAPI = {
  getAll: () => api.get("/laboratories"),
  add: (data) => api.post("/laboratories", data),
  update: (id, data) => api.put(`/laboratories/${id}`, data),
  delete: (id) => api.delete(`/laboratories/${id}`),
  restore: (id) => api.patch(`/laboratories/${id}/restore`),
};

// EQUIPMENT
export const getEquipment = (labId) =>
  api.get("/equipment", { params: { lab_id: labId } });

export const addEquipment = (data) =>
  api.post("/equipment", data);

export const updateEquipment = (id, data) =>
  api.put(`/equipment/${id}`, data);

export const deleteEquipment = (id) =>
  api.delete(`/equipment/${id}`);

// COMPLAINTS
export const getComplaints = () => api.get("/complaints");

export const addComplaint = (data) =>
  api.post("/complaints", data);

export const updateComplaint = (id, data) =>
  api.put(`/complaints/${id}`, data);

export const deleteComplaint = (id) =>
  api.delete(`/complaints/${id}`);

// USERS
export const getUsers = () => api.get("/users");

export const addUser = (data) =>
  api.post("/users", data);

export const updateUser = (id, data) =>
  api.put(`/users/${id}`, data);

export const deleteUser = (id) =>
  api.delete(`/users/${id}`);

export default api;