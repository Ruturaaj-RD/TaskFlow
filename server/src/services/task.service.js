import pool from "../config/db.js";

export async function createTask(userId, taskData) {

  // Extracting task information using JavaScript object destructuring.
  // default values if value did not came - null, medium, null
  const {
    title,
    description = null,
    priority = "medium",
    due_date = null,
  } = taskData;

  const status = "todo";

  // dedicated database connection
  // Because this function performs several database queries that must belong to the same transaction. 
  // We need to reserve one connection and use that same connection throughout the operation.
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

    // Calculate the next position in this status column / If column is null - COALESCE gets 0 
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

export async function updateTask(userId, taskId, updates) {
  const allowedColumns = {
    title: "title",
    description: "description",
    priority: "priority",
    due_date: "due_date",
  };

  const entries = Object.entries(updates);

  const values = entries.map(([, value]) => value);

  const setClauses = entries.map(([key], index) => {
    return `${allowedColumns[key]} = $${index + 1}`;
  });

  const taskIdPosition = values.length + 1;
  const userIdPosition = values.length + 2;

  values.push(taskId, userId);

  const result = await pool.query(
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
    `WITH date_context AS (
       SELECT
         (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date AS today
     )
     SELECT
       COUNT(*)::int AS total_tasks,

       COUNT(*) FILTER (
         WHERE status = 'todo'
       )::int AS todo_tasks,

       COUNT(*) FILTER (
         WHERE status = 'in_progress'
       )::int AS in_progress_tasks,

       COUNT(*) FILTER (
         WHERE status = 'completed'
       )::int AS completed_tasks,

       COUNT(*) FILTER (
         WHERE status <> 'completed'
           AND due_date < date_context.today
       )::int AS overdue_tasks,

       COUNT(*) FILTER (
         WHERE status <> 'completed'
           AND due_date = date_context.today
       )::int AS due_today_tasks,

       COUNT(*) FILTER (
         WHERE status <> 'completed'
           AND due_date > date_context.today
           AND due_date <= date_context.today + 7
       )::int AS upcoming_tasks

     FROM tasks
     CROSS JOIN date_context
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
  // columns --> Three arrays containing task IDs in their new order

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
    // For user 7, the three logical lock keys are based on: 7:todo, 7:in_progress, 7:completed
    // This means two different users can reorder their own boards independently.

    // Why use pg_advisory_xact_lock()? 
    // Because these are transaction-level locks.
    // When this transaction commits or rolls back, PostgreSQL automatically releases them. 
    // We don't need to release them manually.

    // Get all tasks belonging to this user.
    const existingResult = await client.query(
      `SELECT id::text AS id
       FROM tasks
       WHERE user_id = $1
       FOR UPDATE`,
      [userId]
    );
    // FOR UPDATE This is a PostgreSQL row-level locking mechanism. It locks the matching task records until the current transaction finishes. 
    // For example, while this transaction is saving the board arrangement, another transaction cannot independently update or 
    // delete those locked task rows. This helps protect the records while we're validating and modifying their arrangement.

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


