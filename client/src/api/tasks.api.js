import api from "./axios.js";

// Retrieve tasks with optional filters, sorting and pagination
export async function getTasks(params = {}) {
  const response = await api.get("/tasks", {
    params,
  });

  return response.data;
}

// Create a new task
export async function createTask(taskData) {
  const response = await api.post("/tasks", taskData);

  return response.data;
}

// Update an existing task
export async function updateTask(taskId, updates) {
  const response = await api.patch(`/tasks/${taskId}`, updates);

  return response.data;
}

// Delete an existing task
export async function deleteTask(taskId) {
  const response = await api.delete(`/tasks/${taskId}`);

  return response.data;
}