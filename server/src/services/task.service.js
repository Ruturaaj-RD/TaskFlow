import pool from "../config/db.js";

export async function createTask(userId, taskData) {
  const {
    title,
    description = null,
    status = "todo",
    priority = "medium",
    due_date = null,
  } = taskData;

  const client = await pool.connect();

  try {
    // Start transaction
    await client.query("BEGIN");

    // Lock task creation for this user and status
    await client.query(
      `SELECT pg_advisory_xact_lock(
    hashtextextended($1::text || ':' || $2::text, 0)
  )`,
      [userId, status]
    );

    // Calculate the next position in this status column
    const positionResult = await client.query(
      `SELECT COALESCE(MAX(position), 0) + 1 AS next_position
       FROM tasks
       WHERE user_id = $1
       AND status = $2`,
      [userId, status]
    );

    const position = positionResult.rows[0].next_position;

    // Insert the new task at the bottom of its column
    const result = await client.query(
      `INSERT INTO tasks
        (user_id, title, description, status, position, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING
         id,
         user_id,
         title,
         description,
         status,
         position,
         priority,
         due_date::text AS due_date,
         created_at,
         updated_at`,
      [
        userId,
        title,
        description,
        status,
        position,
        priority,
        due_date,
      ]
    );

    // Commit transaction
    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });

    throw error;

  } finally {
    client.release();
  }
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
  const allowedColumns = {
    title: "title",
    description: "description",
    status: "status",
    priority: "priority",
    due_date: "due_date",
  };

  const entries = Object.entries(updates);

  const client = await pool.connect();

  const statuses = ["todo", "in_progress", "completed"];

  try {
    await client.query("BEGIN");

    // Lock all three status groups in a consistent order.
    // This coordinates with task creation and board reordering.
    for (const status of statuses) {
      await client.query(
        `SELECT pg_advisory_xact_lock(
          hashtextextended($1::text || ':' || $2::text, 0)
        )`,
        [userId, status]
      );
    }

    // Find the task and verify ownership.
    const existingResult = await client.query(
      `SELECT status
       FROM tasks
       WHERE id = $1
       AND user_id = $2
       FOR UPDATE`,
      [taskId, userId]
    );

    if (existingResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const currentStatus = existingResult.rows[0].status;

    const nextStatus = updates.status ?? currentStatus;

    const statusChanged = nextStatus !== currentStatus;

    // Build the dynamic SET clause.
    const values = entries.map(([, value]) => value);

    const setClauses = entries.map(([key], index) => {
      return `${allowedColumns[key]} = $${index + 1}`;
    });

    // If status changed, assign the task to the bottom
    // of its new column.
    if (statusChanged) {
      const positionResult = await client.query(
        `SELECT COALESCE(MAX(position), 0) + 1 AS next_position
         FROM tasks
         WHERE user_id = $1
         AND status = $2`,
        [userId, nextStatus]
      );

      const nextPosition = positionResult.rows[0].next_position;

      values.push(nextPosition);

      setClauses.push(`position = $${values.length}`);
    }

    // Calculate parameter positions.
    const taskIdPosition = values.length + 1;
    const userIdPosition = values.length + 2;

    values.push(taskId, userId);

    // Update the task.
    const result = await client.query(
      `UPDATE tasks
       SET ${setClauses.join(", ")}
       WHERE id = $${taskIdPosition}
       AND user_id = $${userIdPosition}
       RETURNING
         id,
         user_id,
         title,
         description,
         status,
         position,
         priority,
         due_date::text AS due_date,
         created_at,
         updated_at`,
      values
    );

    await client.query("COMMIT");

    return result.rows[0] ?? null;

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    throw error;

  } finally {
    client.release();
  }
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

export async function getBoardTasks(userId) {
  const result = await pool.query(
    `SELECT
      id,
      user_id,
      title,
      description,
      status,
      position,
      priority,
      due_date::text AS due_date,
      created_at,
      updated_at
    FROM tasks
    WHERE user_id = $1

    ORDER BY
      CASE status
        WHEN 'todo' THEN 1
        WHEN 'in_progress' THEN 2
        WHEN 'completed' THEN 3
      END,
      position ASC,
      id ASC`,
    [userId]
  );

  return result.rows;
}

export async function saveBoardOrder(userId, columns) {
  const client = await pool.connect();

  const statuses = ["todo", "in_progress", "completed"];

  try {
    await client.query("BEGIN");

    // Lock all three status groups in a consistent order.
    // This coordinates with task creation, which uses the same locks.
    for (const status of statuses) {
      await client.query(
        `SELECT pg_advisory_xact_lock(
          hashtextextended($1::text || ':' || $2::text, 0)
        )`,
        [userId, status]
      );
    }

    // Get all tasks belonging to this user.
    const existingResult = await client.query(
      `SELECT id::text AS id
       FROM tasks
       WHERE user_id = $1
       FOR UPDATE`,
      [userId]
    );

    const existingIds = existingResult.rows.map((task) => task.id);

    const submittedIds = statuses.flatMap(
      (status) => columns[status]
    );

    const submittedIdSet = new Set(submittedIds);

    // Ensure the request contains every task owned by this user,
    // and does not contain tasks belonging to another user.
    const isSameTaskSet =
      existingIds.length === submittedIds.length &&
      existingIds.every((id) => submittedIdSet.has(id));

    if (!isSameTaskSet) {
      await client.query("ROLLBACK");
      return false;
    }

    // Convert the three arrays into individual update records.
    const updates = statuses.flatMap((status) =>
      columns[status].map((id, index) => ({
        id,
        status,
        position: index + 1,
      }))
    );

    // Update all changed tasks in one SQL statement.
    await client.query(
      `UPDATE tasks AS t
       SET
         status = incoming.status::varchar,
         position = incoming.position
       FROM jsonb_to_recordset($2::jsonb)
         AS incoming(id bigint, status text, position integer)
       WHERE t.id = incoming.id
         AND t.user_id = $1
         AND (
           t.status IS DISTINCT FROM incoming.status::varchar
           OR t.position IS DISTINCT FROM incoming.position
         )`,
      [userId, JSON.stringify(updates)]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

