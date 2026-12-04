import { z } from "zod";

const taskIdSchema = z.string().regex(/^[1-9]\d*$/);

export const saveBoardOrderSchema = z
  .object({
    columns: z
      .object({
        todo: z.array(taskIdSchema).max(1000),
        in_progress: z.array(taskIdSchema).max(1000),
        completed: z.array(taskIdSchema).max(1000),
      })
      .strict(),
  })
  .strict()
  .superRefine(({ columns }, context) => {
    const allIds = [
      ...columns.todo,
      ...columns.in_progress,
      ...columns.completed,
    ];

    if (new Set(allIds).size !== allIds.length) {
      context.addIssue({
        code: "custom",
        path: ["columns"],
        message: "A task ID cannot appear more than once.",
      });
    }
  });