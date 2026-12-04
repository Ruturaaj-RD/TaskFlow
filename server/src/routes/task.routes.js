import express from "express";

import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from "../validators/task.validator.js";

import {
  validateBody,
  validateQuery,
} from "../middleware/validate.middleware.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

import {
  createTaskController,
  getTasksController,
  updateTaskController,
  deleteTaskController,
  getTaskStatsController,
  getBoardTasksController,
  saveBoardOrderController
} from "../controllers/task.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticateUser,
  validateBody(createTaskSchema),
  createTaskController
);

router.get(
  "/",
  authenticateUser,
  validateQuery(taskQuerySchema),
  getTasksController
);

router.get(
  "/stats",
  authenticateUser,
  getTaskStatsController
);

router.get(
  "/board",
  authenticateUser,
  getBoardTasksController
);

router.patch(
  "/board/order",
  authenticateUser,
  saveBoardOrderController
);

router.patch(
  "/:id",
  authenticateUser,
  validateBody(updateTaskSchema),
  updateTaskController
);

router.delete(
  "/:id",
  authenticateUser,
  deleteTaskController
);

export default router;