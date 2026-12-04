import { z } from "zod";

export const createTaskSchema = z.object({

  title: z.string()
    .trim()
    .min(1, "Task title is required")
    .max(150, "Task title cannot exceed 150 characters"),

  status: z.enum([
    "todo",
    "in_progress",
    "completed"
  ]).optional(),

  priority: z.enum([
    "low",
    "medium",
    "high"
  ]).optional(),

  due_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Enter a valid calendar date")
    .nullable()
    .optional(),

  description: z.string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .nullable()
    .optional(),

});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export const taskQuerySchema = z.object({
  search: z.string()
    .trim()
    .max(100, "Search cannot exceed 100 characters")
    .optional(),

  priority: z.enum([
    "low",
    "medium",
    "high",
  ]).optional(),

  status: z.enum([
    "todo",
    "in_progress",
    "completed",
  ]).optional(),

  sortBy: z.enum([
    "due_date",
    "priority",
    "created_at",
  ]).optional(),

  sortOrder: z.enum([
    "ASC",
    "DESC",
  ]).optional(),

  page: z.coerce.number()
    .int()
    .positive()
    .optional(),

  limit: z.coerce.number()
    .int()
    .positive()
    .max(100)
    .optional(),
});