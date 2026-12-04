-- Add position column
ALTER TABLE tasks
ADD COLUMN position INTEGER NOT NULL DEFAULT 0;


-- Assign initial positions to existing tasks
WITH numbered_tasks AS (
  SELECT
    id,

    ROW_NUMBER() OVER (
      PARTITION BY user_id, status
      ORDER BY created_at ASC, id ASC
    )::INTEGER AS new_position

  FROM tasks
)

UPDATE tasks AS t
SET position = numbered_tasks.new_position

FROM numbered_tasks

WHERE t.id = numbered_tasks.id;


-- Create an index for efficient board retrieval
CREATE INDEX idx_tasks_user_status_position
ON tasks(user_id, status, position);