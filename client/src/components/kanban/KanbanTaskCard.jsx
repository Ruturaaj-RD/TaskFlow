
import { useEffect, useRef, useState } from "react";
import { useSortable } from "@dnd-kit/react/sortable";

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-rose-50 text-rose-700",
};

// formatDueDate() job is to convert a database date like: 2026-12-10 Into a user-friendly date: 10 Dec 2026. 
// It also handles missing or invalid dates.
function formatDueDate(dueDate) {
  if (!dueDate) return "No due date";

  const date = new Date(`${dueDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dueDate;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function KanbanTaskCard({
  task,
  index,
  column,
  onEdit,
  onDelete,
}) {
  
  const { ref, handleRef, isDragging } = useSortable({
    id: String(task.id),
    index,
    group: column,
    type: "task",
    accept: "task",
    data: { group: column },
  });

  // This state controls whether the menu is visible.
  const [showActions, setShowActions] = useState(false);

  const actionsRef = useRef(null);

  // Close the actions menu when clicking outside or pressing Escape.
  useEffect(() => {
    if (!showActions) return;

    function handleOutsideClick(event) {
      if (!actionsRef.current?.contains(event.target)) {
        setShowActions(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setShowActions(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showActions]);

  // Determine whether the task is overdue.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = task.due_date
    ? new Date(`${task.due_date}T00:00:00`)
    : null;

  const isValidDueDate =
    dueDate && !Number.isNaN(dueDate.getTime());

  const isOverdue =
    isValidDueDate &&
    dueDate < today &&
    task.status !== "completed";

  const priorityClass =
    priorityStyles[task.priority] || priorityStyles.medium;

  return (
    <article
      ref={ref}
      className={`
        group relative rounded-xl border bg-white p-3.5
        transition-all duration-200 ease-out
        ${
          isDragging
            ? "z-10 scale-[1.02] rotate-1 border-indigo-300 opacity-70 shadow-xl ring-2 ring-indigo-100"
            : "border-slate-200 shadow-sm hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
        }
      `}
    >
      {/* Top Row: Priority and Actions */}
      <div className="mb-3 flex items-center justify-between gap-2">

        <span
          className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${priorityClass}`}
        >
          {task.priority || "Medium"}
        </span>

        <div className="flex items-center gap-1">

          {/* Actions Menu */}
          <div ref={actionsRef} className="relative">
            <button
              type="button"
              title="Task options"
              aria-label={`Options for ${task.title}`}
              aria-haspopup="menu"
              aria-expanded={showActions}
              onClick={() => setShowActions((current) => !current)}
              className="
                rounded-md p-1.5 text-slate-400
                transition hover:bg-slate-100 hover:text-slate-700
              "
            >
              <span className="text-xl leading-none">⋯</span>
            </button>

            {showActions && (
              <div
                role="menu"
                className="
                  absolute right-0 top-full z-30 mt-1
                  w-36 overflow-hidden rounded-lg border
                  border-slate-200 bg-white p-1 shadow-lg
                "
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowActions(false);
                    onEdit?.(task);
                  }}
                  className="
                    w-full rounded-md px-3 py-2 text-left
                    text-sm text-slate-700
                    transition hover:bg-slate-100
                  "
                >
                  Edit task
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowActions(false);
                    onDelete?.(task);
                  }}
                  className="
                    w-full rounded-md px-3 py-2 text-left
                    text-sm text-red-600
                    transition hover:bg-red-50
                  "
                >
                  Delete task
                </button>
              </div>
            )}
          </div>

          {/* Drag Handle */}
          <button
            ref={handleRef}
            type="button"
            title="Drag task"
            aria-label={`Drag ${task.title}`}
            className="
              shrink-0 cursor-grab rounded-md p-1.5
              text-slate-300 transition
              hover:bg-slate-100 hover:text-slate-600
              active:cursor-grabbing
            "
          >
            <span className="text-lg leading-none">⠿</span>
          </button>

        </div>
      </div>

      {/* Task Title */}
      <h3 className="text-sm font-semibold leading-5 text-slate-900">
        {task.title}
      </h3>

      {/* Task Description */}
      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
          {task.description}
        </p>
      )}

      {/* Due Date */}
      <div
        className={`
          mt-4 flex items-center gap-1.5 text-xs font-medium
          ${
            isOverdue
              ? "text-red-600"
              : "text-slate-500"
          }
        `}
      >
        <span aria-hidden="true">
          ◷
        </span>

        <span>
          {isOverdue
            ? "Overdue · "
            : "Due · "}
          {formatDueDate(task.due_date)}
        </span>
      </div>
    </article>
  );
}

export default KanbanTaskCard;
