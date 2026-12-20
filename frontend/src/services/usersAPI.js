import axios from "axios";

const usersClient = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export const usersAPI = {
  getAll: async () => {
    const response = await usersClient.get("/users");
    return response.data.data;
  },

  create: async (userData) => {
    const response = await usersClient.post("/users", userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await usersClient.put(`/users/${id}`, userData);
    return response.data;
  },

  delete: async (id) => {
    const response = await usersClient.delete(`/users/${id}`);
    return response.data;
  }
};