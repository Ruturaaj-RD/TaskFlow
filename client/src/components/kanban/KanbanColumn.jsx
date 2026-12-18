
import { useSortable } from "@dnd-kit/react/sortable";
import { CollisionPriority } from "@dnd-kit/abstract";

import KanbanTaskCard from "./KanbanTaskCard.jsx";

const columnStyles = {
  todo: {
    dot: "bg-orange-500",
    container: "border-orange-100 bg-orange-50/80",
    dropTarget: "border-orange-300 bg-orange-100/80 ring-orange-200",
    title: "text-orange-950",
    count: "bg-orange-100 text-orange-800",
    description: "Ready when you are",
    addButton:
      "border-orange-200 text-orange-700 hover:border-orange-300 hover:bg-orange-100",
    emptyBorder: "border-orange-200",
    emptyIcon: "bg-orange-100 text-orange-600",
    emptySymbol: "○",
    emptyTitle: "No tasks yet",
    emptyMessage:
      "Create your first task using the Add Task button above.",
  },

  in_progress: {
    dot: "bg-blue-500",
    container: "border-blue-100 bg-blue-50/80",
    dropTarget: "border-blue-300 bg-blue-100/80 ring-blue-200",
    title: "text-blue-950",
    count: "bg-blue-100 text-blue-800",
    description: "Work currently underway",
    emptyBorder: "border-blue-200",
    emptyIcon: "bg-blue-100 text-blue-600",
    emptySymbol: "↗",
    emptyTitle: "Nothing in progress",
    emptyMessage:
      "Tasks will appear here when you move them from To Do and start working on them.",
  },

  completed: {
    dot: "bg-emerald-500",
    container: "border-emerald-100 bg-emerald-50/80",
    dropTarget: "border-emerald-300 bg-emerald-100/80 ring-emerald-200",
    title: "text-emerald-950",
    count: "bg-emerald-100 text-emerald-800",
    description: "Nicely done!",
    emptyBorder: "border-emerald-200",
    emptyIcon: "bg-emerald-100 text-emerald-600",
    emptySymbol: "✓",
    emptyTitle: "No completed tasks yet",
    emptyMessage:
      "Tasks will appear here when you finish them and move them to Completed.",
  },
};

function KanbanColumn({ column, index, tasks, onAddTask, onEdit, onDelete, }) {

  // This registers the column with DnD Kit.
  const { ref, isDropTarget } = useSortable({
    id: column.id,
    index,
    type: "column",
    accept: "task",
    disabled: { draggable: true },
    collisionPriority: CollisionPriority.Low,
  });

  const styles = columnStyles[column.id] || columnStyles.todo;

  return (
    <section
      ref={ref}
      className={`min-h-[340px] rounded-2xl border p-4 transition-all duration-200 ${isDropTarget ? `${styles.dropTarget} ring-2`
          : styles.container}`}>
            
      {/* Column Header */}
      <div className="mb-4 border-b border-slate-200/70 pb-4">
        <div className="flex items-center justify-between gap-2">

          <div className="flex min-w-0 items-center gap-2.5">

            {/* Status Indicator */}
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${styles.dot}`}
            />

            {/* Column Title */}
            <h2
              className={`truncate text-sm font-bold tracking-tight ${styles.title}`}
            >
              {column.title}
            </h2>

            {/* Task Count */}
            <span
              className={`
                rounded-md px-2 py-0.5
                text-[11px] font-semibold tabular-nums
                ${styles.count}
              `}
            >
              {tasks.length}
            </span>

          </div>

          {/* Add Task Button — To Do only */}
          {column.id === "todo" && (
            <button
              type="button"
              onClick={() => onAddTask()}
              className={`
                inline-flex shrink-0 items-center gap-1.5
                rounded-lg border bg-white/80
                px-2.5 py-1.5 text-xs font-semibold
                shadow-sm transition
                hover:shadow-sm active:scale-95
                ${styles.addButton}
              `}
            >
              <span className="text-base leading-none">+</span>
              Add task
            </button>
          )}

        </div>

        {/* Column Description */}
        <p className="mt-2 pl-5 text-xs font-normal leading-5 text-slate-500">
          {styles.description}
        </p>
      </div>

      {/* Task Cards */}
      <div className="space-y-2">

        {tasks.length === 0 ? (

          /* Column-specific Empty State */
          <div
            className={`
              flex min-h-[210px] flex-col
              items-center justify-center
              rounded-xl border border-dashed
              bg-white/60 px-4 py-8 text-center
              ${styles.emptyBorder}
            `}
          >
            <div
              className={`
                mb-3 flex h-11 w-11 items-center
                justify-center rounded-full
                text-xl font-semibold shadow-sm
                ${styles.emptyIcon}
              `}
            >
              {styles.emptySymbol}
            </div>

            <h3 className="text-sm font-semibold text-slate-700">
              {styles.emptyTitle}
            </h3>

            <p className="mt-1 max-w-[210px] text-xs leading-5 text-slate-500">
              {styles.emptyMessage}
            </p>

          </div>

          // Columns have some tasks to display
        ) : (

          tasks.map((task, taskIndex) => (
            <KanbanTaskCard
              key={task.id}
              task={task}
              index={taskIndex}
              column={column.id}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))

        )}

      </div>
    </section>
  );
}

export default KanbanColumn;

// Responsibilities for KanbanColumn.jsx
// Register itself as a drop target with DnD Kit.
// Apply the appropriate column styling.
// Display its heading, count and description.
// Show the Add Task button only in To Do.
// Display an empty state when there are no tasks.
// Render one KanbanTaskCard for every task.