
import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  priority: "medium",
  due_date: "",
};

const fieldClassName = `
  w-full rounded-xl border border-slate-200 bg-white
  px-4 py-3 text-sm text-slate-800
  outline-none transition-all
  placeholder:text-slate-400
  hover:border-slate-300
  focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50
  disabled:cursor-not-allowed disabled:bg-slate-50
`;

const labelClassName =
  "mb-2 block text-sm font-semibold text-slate-700";

const statusStyles = {
  todo: {
    label: "To Do",
    dot: "bg-amber-500",
    background: "bg-amber-50 text-amber-700",
  },
  in_progress: {
    label: "In Progress",
    dot: "bg-blue-500",
    background: "bg-blue-50 text-blue-700",
  },
  completed: {
    label: "Completed",
    dot: "bg-emerald-500",
    background: "bg-emerald-50 text-emerald-700",
  },
};

function KanbanTaskModal({
  isOpen,
  task,
  initialStatus,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [formData, setFormData] = useState(emptyForm);

  const currentStatus = task?.status ?? initialStatus;
  const statusInfo = statusStyles[currentStatus] ?? statusStyles.todo;

  useEffect(() => {
    if (!isOpen) return;

    setFormData({
      title: task?.title ?? "",
      description: task?.description ?? "",
      priority: task?.priority ?? "medium",
      due_date: task?.due_date ?? "",
    });
  }, [isOpen, task, initialStatus]);

  // Close the modal using the Escape key.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      priority: formData.priority,
      due_date: formData.due_date || null,
    });
  }

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-slate-950/50 p-4 backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kanban-modal-title"
        className="
          w-full max-w-xl max-h-[90vh] overflow-y-auto
          rounded-2xl border border-slate-200
          bg-white shadow-2xl shadow-slate-950/20
        "
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 sm:px-7">

          <div className="flex items-start gap-3">

            <div className="
              flex h-11 w-11 shrink-0 items-center
              justify-center rounded-xl bg-indigo-50
              text-xl font-bold text-indigo-600
            ">
              {task ? "✎" : "+"}
            </div>

            <div>
              <h2
                id="kanban-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {task ? "Edit Task" : "Create New Task"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {task
                  ? "Update the details of your task."
                  : "Add a new task to your workspace."}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="
              rounded-lg p-2 text-slate-400
              transition hover:bg-slate-100
              hover:text-slate-700
              disabled:opacity-50
            "
          >
            <span className="text-xl leading-none">×</span>
          </button>

        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6 sm:px-7">

          {/* Title */}
          <div>
            <label
              htmlFor="kanban-task-title"
              className={labelClassName}
            >
              Task Title
              <span className="ml-1 text-red-500">*</span>
            </label>

            <input
              id="kanban-task-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={150}
              autoFocus
              placeholder="What needs to get done?"
              disabled={saving}
              className={fieldClassName}
            />

            <p className="mt-1.5 text-right text-xs text-slate-400">
              {formData.title.length}/150
            </p>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="kanban-task-description"
              className={labelClassName}
            >
              Description
              <span className="ml-2 text-xs font-normal text-slate-400">
                Optional
              </span>
            </label>

            <textarea
              id="kanban-task-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              placeholder="Add more details about this task..."
              disabled={saving}
              className={`${fieldClassName} resize-none leading-6`}
            />

            <p className="mt-1.5 text-right text-xs text-slate-400">
              {formData.description.length}/2000
            </p>
          </div>

          {/* Priority and Due Date */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            {/* Priority */}
            <div>
              <label
                htmlFor="kanban-task-priority"
                className={labelClassName}
              >
                Priority
              </label>

              <select
                id="kanban-task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={saving}
                className={fieldClassName}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label
                htmlFor="kanban-task-due-date"
                className={labelClassName}
              >
                Due Date
              </label>

              <input
                id="kanban-task-due-date"
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                disabled={saving}
                className={fieldClassName}
              />
            </div>

          </div>

          {/* Current / Selected Status */}
          <div>
            <label className={labelClassName}>
              {task ? "Current Status" : "Task Status"}
            </label>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${statusInfo.dot}`}
                />

                <span className="text-sm font-semibold text-slate-700">
                  {statusInfo.label}
                </span>
              </div>

              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${statusInfo.background}`}
              >
                {task ? "Current column" : "Selected column"}
              </span>

            </div>

            <p className="mt-2 text-xs text-slate-400">
              Task status can be changed by moving its card between Kanban columns.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="
                rounded-xl border border-red-200
                bg-red-50 px-4 py-3
                text-sm text-red-700
              "
            >
              {error}
            </div>
          )}

          {/* Footer Actions */}
          <div className="
            flex flex-col-reverse gap-3
            border-t border-slate-100 pt-5
            sm:flex-row sm:justify-end
          ">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="
                rounded-xl border border-slate-200
                bg-white px-5 py-3 text-sm font-semibold
                text-slate-600 transition
                hover:bg-slate-50
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="
                rounded-xl bg-indigo-600
                px-6 py-3 text-sm font-semibold
                text-white shadow-sm transition
                hover:bg-indigo-700
                active:scale-[0.98]
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {saving
                ? "Saving..."
                : task
                  ? "Save Changes"
                  : "Create Task"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default KanbanTaskModal;
