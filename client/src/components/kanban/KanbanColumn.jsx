import { useSortable } from "@dnd-kit/react/sortable";
import { CollisionPriority } from "@dnd-kit/abstract";

import KanbanTaskCard from "./KanbanTaskCard.jsx";

function KanbanColumn({
  column,
  index,
  tasks,
  onAddTask,
  onEdit,
  onDelete,
}) {
  const { ref, isDropTarget } = useSortable({
    id: column.id,
    index,
    type: "column",
    accept: "task",
    disabled: { draggable: true },
    collisionPriority: CollisionPriority.Low,
  });

  return (
    <section
      ref={ref}
      className={`rounded-xl bg-slate-100 p-4 transition-colors
        ${isDropTarget ? "bg-blue-50" : ""}
      `}
    >
      {/* Column Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-slate-800">
            {column.title}
          </h2>

          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          className="rounded-md px-2 py-1 text-sm font-medium text-blue-600 hover:bg-white"
        >
          + Add Task
        </button>
      </div>

      {/* Task Cards */}
      <div className="min-h-40 space-y-3">
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
            Drop tasks here
          </p>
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