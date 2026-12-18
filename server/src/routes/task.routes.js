
import express from "express";

import {
  createTaskSchema,
  updateTaskSchema,
} from "../validators/task.validator.js";

import { saveBoardOrderSchema } from "../validators/taskBoard.schema.js";

import {
  validateBody,
} from "../middleware/validate.middleware.js";

import { authenticateUser } from "../middleware/auth.middleware.js";
import { requireCsrfToken } from "../middleware/csrf.middleware.js";

import {
  createTaskController,
  updateTaskController,
  deleteTaskController,
  getTaskStatsController,
  getBoardTasksController,
  saveBoardOrderController,
  getRecentTasksController,
} from "../controllers/task.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticateUser,
  requireCsrfToken,
  validateBody(createTaskSchema),
  createTaskController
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
  requireCsrfToken,
  validateBody(saveBoardOrderSchema),
  saveBoardOrderController
);

router.patch(
  "/:id",
  authenticateUser,
  requireCsrfToken,
  validateBody(updateTaskSchema),
  updateTaskController
);

router.delete(
  "/:id",
  authenticateUser,
  requireCsrfToken,
  deleteTaskController
);

export default router;
