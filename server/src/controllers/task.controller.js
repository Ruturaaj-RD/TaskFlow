import {
  createTask as createTaskService,
  getTasks as getTasksService,
  updateTask as updateTaskService,
  deleteTask as deleteTaskService,
  getTaskStats as getTaskStatsService,
  getBoardTasks as getBoardTasksService,
  saveBoardOrder as saveBoardOrderService,
} from "../services/task.service.js";

import { saveBoardOrderSchema } from "../validators/taskBoard.schema.js";

export async function createTaskController(req, res, next) {
  try {
    const task = await createTaskService(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });

  } catch (error) {
    next(error);
  }
}

export async function getTasksController(req, res, next) {
  try {
    const {
      search,
      priority,
      status,
      sortBy,
      sortOrder,
      page,
      limit,
    } = req.validatedQuery;

    const result = await getTasksService(
      req.user.id,
      search,
      priority,
      status,
      sortBy,
      sortOrder,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      count: result.tasks.length,
      tasks: result.tasks,
      pagination: result.pagination,
    });

  } catch (error) {
    next(error);
  }
}

export async function updateTaskController(req, res, next) {
  try {
    const task = await updateTaskService(
      req.user.id,
      req.params.id,
      req.body
    );

    // why req.params.id --> We'll eventually receive a URL like: PATCH /api/tasks/1

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });

  } catch (error) {
    next(error);
  }
}

export async function deleteTaskController(req, res, next) {
  try {
    const task = await deleteTaskService(
      req.user.id,
      req.params.id
    );

    // req.params.id --> Identifies the task to delete.

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      task,
    });

  } catch (error) {
    next(error);
  }
}

export async function getTaskStatsController(req, res, next) {
  try {
    const stats = await getTaskStatsService(req.user.id);

    res.status(200).json({
      success: true,
      stats,
    });

  } catch (error) {
    next(error);
  }
}

export async function getBoardTasksController(req, res, next) {
  try {
    const tasks = await getBoardTasksService(req.user.id);

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });

  } catch (error) {
    next(error);
  }
}

export async function saveBoardOrderController(req, res, next) {
  try {
    const validation = saveBoardOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid board order.",
        errors: validation.error.issues,
      });
    }

    const saved = await saveBoardOrderService(
      req.user.id,
      validation.data.columns
    );

    if (!saved) {
      return res.status(409).json({
        success: false,
        message:
          "The board has changed. Refresh it and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Board order saved successfully.",
    });
  } catch (error) {
    next(error);
  }
}