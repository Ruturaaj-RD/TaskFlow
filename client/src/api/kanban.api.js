import api from "./axios.js";

export async function getBoardTasks() {
  const response = await api.get("/tasks/board");

  return response.data;
}

export async function saveBoardOrder(columns) {
  const response = await api.patch("/tasks/board/order", {
    columns,
  });

  return response.data;
}