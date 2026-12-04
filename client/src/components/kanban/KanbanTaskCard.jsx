import { useSortable } from "@dnd-kit/react/sortable";

function KanbanTaskCard({ task, index, column, onEdit, onDelete }) {
  const { ref, handleRef, isDragging } = useSortable({
    id: String(task.id),
    index,
    group: column,
    type: "task",
    accept: "task",
    data: { group: column },
  });

  return (
    <article
      ref={ref}
      className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm
        ${isDragging ? "opacity-50 shadow-lg" : ""}
      `}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-slate-900">
          {task.title}
        </h3>

        <button
          ref={handleRef}
          type="button"
          title="Drag task"
          aria-label={`Drag ${task.title}`}
          className="shrink-0 cursor-grab text-lg text-slate-400 active:cursor-grabbing"
        >
          ⠿
        </button>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs capitalize text-slate-500">
          {task.priority} priority
        </span>

        {task.due_date && (
          <span className="text-xs text-slate-500">
            Due: {task.due_date}
          </span>
        )}
      </div>

      <div className="mt-3 flex justify-end gap-3 border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          className="text-xs font-medium text-red-600 hover:text-red-800"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default KanbanTaskCard;