import api from "./axios.js";

export async function getTaskStats() {
  const response = await api.get("/tasks/stats");

  return response.data;
}