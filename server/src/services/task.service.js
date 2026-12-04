import pool from "../config/db.js";

export async function createTask(userId, taskData) {
  const {
    title,
    description = null,
    status = "todo",
    priority = "medium",
    due_date = null, 
  } = taskData;

  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id, title, description, status, priority, due_date::text AS due_date, created_at, updated_at`,
    [userId, title, description, status, priority, due_date]
  );

  return result.rows[0];
}

export async function getTasks(
  userId,
  search,
  priority,
  status,
  sortBy = "due_date",
  sortOrder = "DESC",
  page = 1,
  limit = 10
) {
  // Calculate pagination values
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const safeLimit = Number.isInteger(limit) && limit > 0
    ? Math.min(limit, 100)
    : 10;

  const offset = (safePage - 1) * safeLimit;

  // Build filtering conditions
  const values = [userId];

  let filterQuery = `
    FROM tasks
    WHERE user_id = $1
  `;

  if (search) {
    values.push(`%${search}%`);
    filterQuery += ` AND title ILIKE $${values.length}`;
  }

  if (priority) {
    values.push(priority);
    filterQuery += ` AND priority = $${values.length}`;
  }

  if (status) {
    values.push(status);
    filterQuery += ` AND status = $${values.length}`;
  }

  // Count all matching tasks before pagination
  const countResult = await pool.query(
    `SELECT COUNT(*) AS total ${filterQuery}`,
    values
  );

  const totalTasks = Number(countResult.rows[0].total);

  // Define allowed sorting options
  const allowedSortColumns = {
    due_date: "due_date",
    priority: `
      CASE priority
        WHEN 'high' THEN 3
        WHEN 'medium' THEN 2
        WHEN 'low' THEN 1
      END
    `,
      created_at: "created_at",
  };

  const sortColumn =
    allowedSortColumns[sortBy] || allowedSortColumns.due_date;

  const direction = sortOrder === "ASC" ? "ASC" : "DESC";

  // Build pagination query
  const limitPosition = values.length + 1;
  const offsetPosition = values.length + 2;

  const query = `
    SELECT
      id,
      user_id,
      title,
      description,
      status,
      priority,
      due_date::text AS due_date,
      created_at,
      updated_at
    ${filterQuery}
    ORDER BY ${sortColumn} ${direction} NULLS LAST,
             created_at DESC,
             id DESC
    LIMIT $${limitPosition}
    OFFSET $${offsetPosition}
  `;

  const result = await pool.query(
    query,
    [...values, safeLimit, offset]
  );

  return {
    tasks: result.rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalTasks,
      totalPages: Math.ceil(totalTasks / safeLimit),
    },
  };
}

// understand getTasks {
//   Lets somebody sends-- > GET / api / tasks ? search = React & priority=high & status=todo & sortBy=priority & sortOrder=DESC & page=2 & limit=10

//   Our function will construct something equivalent to:

//   Filtering query:
// FROM tasks
// WHERE user_id = $1
// AND title ILIKE $2
// AND priority = $3
// AND status = $4

// Final data retrieval query:
//   SELECT
//   id, user_id, title, description, status,
//     priority, due_date::text AS due_date,
//       created_at, updated_at
// FROM tasks
// WHERE user_id = $1
// AND title ILIKE $2
// AND priority = $3
// AND status = $4
// ORDER BY
//   CASE priority
//     WHEN 'high' THEN 3
//     WHEN 'medium' THEN 2
//     WHEN 'low' THEN 1
//   END DESC,
//     created_at DESC,
//       id DESC
// LIMIT $5
// OFFSET $6;


//   Values:
//   [1, "%React%", "high", "todo", 10, 10]


// And the function returns: {
//     "tasks": [],
//     "pagination": {
//       "page": 2,
//       "limit": 10,
//       "totalTasks": 47,
//       "totalPages": 5
//     }
//   }
// }

export async function updateTask(userId, taskId, updates) {
  // Tell our backend which database columns users are allowed to update through this operation.
  const allowedColumns = {
    title: "title",
      description: "description",
    status: "status",
    priority: "priority",
    due_date: "due_date",
  };

  // Helps dynamically building update query for SQL - By converting column_name and field in array inside array type
  // [propertyName, propertyValue]
  const entries = Object.entries(updates);

  // This extracts only the values: ["completed", "high"]
  // Because these values will be supplied to PostgreSQL as parameterized query values.
  const values = entries.map(([, value]) => value);

  // Constructing SET clause here. Explanation at the end of the page.
  const setClause = entries
    .map(([key], index) => {
      return `${allowedColumns[key]} = $${index + 1}`;
    })
    .join(", ");
  // Understand above thing {
  //     const setClause = entries
  //     .map(([key], index) => {
  //       return `${allowedColumns[key]} = $${index + 1}`;
  //     })
  //     .join(", ");

  // For Our case : 
  // [
  //   ["status", "completed"],
  //   ["priority", "high"]
  // ]

  // The map() runs twice

  // First iteration:
  // - key = "status"
  // - index = 0
  // - $index + 1 = $1
  // Result: status = $1

  // Second iteration:
  // - key = "priority"
  // - index = 1
  // - $index + 1 = $2
  // Result:
  // priority = $2

  // Finally, .join(", ") combines them, So setClause contains string representing the SQL columns and $values ($1 OR $2) to update.
  // "status = $1, priority = $2"
  // )
  // }

  // Since we have two update values: - values.length = 2 - taskIdPosition = $3 - userIdPosition = $4

  const taskIdPosition = values.length + 1;
  const userIdPosition = values.length + 2;

  values.push(taskId, userId);
  // values already had updated values - now it got pushed with 2 more values.

  const result = await pool.query(
    `UPDATE tasks
     SET ${setClause}
     WHERE id = $${taskIdPosition}
     AND user_id = $${userIdPosition}
     RETURNING id, user_id, title, description, status, priority, due_date::text AS due_date, created_at, updated_at`,
    values
  );

  return result.rows[0] ?? null;
}

export async function deleteTask(userId, taskId) {
  const result = await pool.query(
    `DELETE FROM tasks
     WHERE id = $1
     AND user_id = $2
     RETURNING id, user_id, title, description, status, priority, due_date::text AS due_date, created_at, updated_at`,
    [taskId, userId]
  );

  return result.rows[0] ?? null;
}

export async function getTaskStats(userId) {
  const result = await pool.query(
    `SELECT
      COUNT(*)::int AS total_tasks,

      COUNT(*) FILTER (
        WHERE status = 'todo'
      )::int AS todo_tasks,

      COUNT(*) FILTER (
        WHERE status = 'in_progress'
      )::int AS in_progress_tasks,

      COUNT(*) FILTER (
        WHERE status = 'completed'
      )::int AS completed_tasks

    FROM tasks
    WHERE user_id = $1`,
    [userId]
  );

  return result.rows[0];
}

