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
  getTaskStatsController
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