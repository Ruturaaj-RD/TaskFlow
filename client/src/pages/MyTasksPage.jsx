import { useEffect, useState } from "react";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../api/tasks.api.js";

const SORT_OPTIONS = [
  {
    id: "dueDateLatest",
    label: "Order by Due Date: Latest first",
    sortBy: "due_date",
    sortOrder: "DESC",
  },
  {
    id: "dueDateEarliest",
    label: "Due Date: Earliest first",
    sortBy: "due_date",
    sortOrder: "ASC",
  },
  {
    id: "priorityHigh",
    label: "Priority: High first",
    sortBy: "priority",
    sortOrder: "DESC",
  },
  {
    id: "priorityLow",
    label: "Priority: Low first",
    sortBy: "priority",
    sortOrder: "ASC",
  },
];

const statusStyles = {
  todo: "bg-amber-50 text-amber-700",
  in_progress: "bg-blue-50 text-blue-700",
  completed: "bg-green-50 text-green-700",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-orange-50 text-orange-700",
  high: "bg-red-50 text-red-700",
};

function formatDueDate(dueDate) {
  if (!dueDate) {
    return "No due date";
  }

  return new Date(`${dueDate}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [sortOption, setSortOption] = useState("dueDateLatest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [editingTask, setEditingTask] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    due_date: "",
  });

  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [taskToDelete, setTaskToDelete] = useState(null);

  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      setError("");

      try {
        const selectedSort = SORT_OPTIONS.find(
          (option) => option.id === sortOption
        );

        const params = {
          sortBy: selectedSort.sortBy,
          sortOrder: selectedSort.sortOrder,
          page: page,
          limit: 10,
        };
        if (search) {
          params.search = search;
        }

        if (priority) {
          params.priority = priority;
        }

        if (status) {
          params.status = status;
        }

        const data = await getTasks(params);

        setTasks(data.tasks);
        setPagination(data.pagination);

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Unable to load your tasks."
        );

      } finally {
        setLoading(false);
      }
    }

    fetchTasks();

  }, [sortOption, search, priority, status, page, refreshKey]);

  function handleSearchSubmit(event) {
    event.preventDefault();

    setSearch(searchInput.trim());
    setPage(1);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleCreateTask(event) {
    event.preventDefault();

    setFormError("");
    setCreateSubmitting(true);

    if (!formData.title.trim()) {
      setFormError("Task title is required.");
      setCreateSubmitting(false);
      return;
    }

    try {
      await createTask({
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
        priority: formData.priority,
        due_date: formData.due_date || null,
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        due_date: "",
      });

      // Close modal
      setShowCreateModal(false);

      // Return to first page
      setPage(1);

      // Refresh task list
      setRefreshKey((current) => current + 1);

    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        "Unable to create task. Please try again."
      );

    } finally {
      setCreateSubmitting(false);
    }
  }

  function handleEditTask(task) {
    setEditingTask(task);

    setFormData({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      due_date: task.due_date ?? "",
    });

    setFormError("");
  }

  async function handleUpdateTask(event) {
    event.preventDefault();

    setFormError("");
    setCreateSubmitting(true);

    if (!formData.title.trim()) {
      setFormError("Task title is required.");
      setCreateSubmitting(false);
      return;
    }

    try {
      await updateTask(editingTask.id, {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
        priority: formData.priority,
        due_date: formData.due_date || null,
      });

      setFormData({
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        due_date: "",
      });

      setEditingTask(null);
      setShowCreateModal(false);

      setRefreshKey((current) => current + 1);

    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        "Unable to update task. Please try again."
      );

    } finally {
      setCreateSubmitting(false);
    }
  }

  function handleDeleteConfirmation(task) {
    setTaskToDelete(task);
    setDeleteError("");
  }

  function handleCloseDeleteDialog() {
    if (deleteSubmitting) {
      return;
    }

    setTaskToDelete(null);
    setDeleteError("");
  }

  async function handleDeleteTask() {
    if (!taskToDelete) {
      return;
    }

    setDeleteError("");
    setDeleteSubmitting(true);

    try {
      await deleteTask(taskToDelete.id);

      setTaskToDelete(null);

      // Move to the previous page if the deleted task
      // was the only task on the current page.
      if (tasks.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }

    } catch (error) {
      setDeleteError(
        error.response?.data?.message ||
        "Unable to delete task. Please try again."
      );

    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and organize all your tasks in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);

            setFormData({
              title: "",
              description: "",
              status: "todo",
              priority: "medium",
              due_date: "",
            });

            setFormError("");
            setShowCreateModal(true);
          }}
          className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          + New Task
        </button>

      </section>

      {/* Search and Filters */}
      <section className="space-y-4">

        {/* Search Form */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search tasks by title..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Search
          </button>
        </form>

        {/* Priority and Status Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <select
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">All priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">All statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

        </div>

        {/* Clear Filters */}
        <button
          type="button"
          onClick={() => {
            setSearchInput("");
            setSearch("");
            setPriority("");
            setStatus("");
            setPage(1);
          }}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Clear all filters
        </button>

      </section>

      {/* Sorting Buttons */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Sort tasks by
        </h2>

        <div className="flex gap-3 overflow-x-auto pb-2">

          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setSortOption(option.id);
                setPage(1);
              }}
              className={`shrink-0 whitespace-nowrap rounded-lg border px-4 py-3 text-sm font-medium transition ${sortOption === option.id
                ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                }`}
            >
              {option.label}
            </button>
          ))}

        </div>
      </section>

      {/* Task Count */}
      {!loading && !error && pagination && (
        <p className="text-sm font-medium text-slate-600">
          {pagination.totalTasks} tasks in total
        </p>
      )}

      {/* Loading State */}
      {loading && (
        <p className="text-sm text-slate-500">
          Loading your tasks...
        </p>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Task List */}
      {!loading && !error && (
        <section className="space-y-4">

          {tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h2 className="font-semibold text-slate-800">
                No tasks found
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Create your first task to get started.
              </p>
            </div>
          ) : (

            tasks.map((task) => (
              <article
                key={task.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  {/* Task Information */}
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">
                      {task.title}
                    </h2>

                    {task.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}

                    <p className="mt-3 text-xs text-slate-500">
                      Due date: {formatDueDate(task.due_date)}
                    </p>
                  </div>

                  {/* Status and Priority */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[task.status]
                        }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${priorityStyles[task.priority]
                        }`}
                    >
                      {task.priority}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleEditTask(task)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteConfirmation(task)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              </article>
            ))

          )}

        </section>
      )}

      {/* Pagination */}
      {!loading && !error && pagination && pagination.totalTasks > 0 && (
        <section className="flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">

          {/* Task Information */}
          <p className="text-sm text-slate-500">
            Showing{" "}
            {Math.min((page - 1) * pagination.limit + 1, pagination.totalTasks)}
            {"–"}
            {Math.min(page * pagination.limit, pagination.totalTasks)}
            {" of "}
            {pagination.totalTasks} tasks
          </p>

          {/* Pagination Controls */}
          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage - 1)}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm font-medium text-slate-600">
              Page {page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage + 1)}
              disabled={page >= pagination.totalPages || loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>

          </div>

        </section>
      )}

      {/* Create Task Modal */}
      {(showCreateModal || editingTask) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingTask ? "Edit Task" : "Create New Task"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add a new task to your workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingTask(null);
                  setFormError("");
                }}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Form will be implemented next */}

            <form
              onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
              className="space-y-5"
            >

              {/* Title */}
              <div>
                <label
                  htmlFor="task-title"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Task Title *
                </label>

                <input
                  id="task-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="Enter task title"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="task-description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="task-description"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Describe your task..."
                  rows={3}
                  maxLength={2000}
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* Priority and Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="task-priority"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Priority
                  </label>

                  <select
                    id="task-priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-status"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Status
                  </label>

                  <select
                    id="task-status"
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

              </div>

              {/* Due Date */}
              <div>
                <label
                  htmlFor="task-due-date"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Due Date
                </label>

                <input
                  id="task-due-date"
                  name="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* Error Message */}
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {formError}
                </p>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingTask(null);
                    setFormError("");
                  }}
                  disabled={createSubmitting}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createSubmitting
                    ? "Saving..."
                    : editingTask
                      ? "Save Changes"
                      : "Create Task"}
                </button>

              </div>

            </form>


            <p className="text-sm text-slate-500">
              Task form goes here.
            </p>

          </div>

        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >

            {/* Icon */}
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
              <span className="text-xl text-red-600">
                ✕
              </span>
            </div>

            {/* Heading */}
            <h2
              id="delete-dialog-title"
              className="text-xl font-bold text-slate-900"
            >
              Delete this task?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                "{taskToDelete.title}"
              </span>
              ? This action cannot be undone.
            </p>

            {/* Error */}
            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {deleteError}
              </p>
            )}

            {/* Buttons */}
            <div className="mt-7 flex justify-end gap-3">

              <button
                type="button"
                onClick={handleCloseDeleteDialog}
                disabled={deleteSubmitting}
                className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteTask}
                disabled={deleteSubmitting}
                className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteSubmitting ? "Deleting..." : "Delete Task"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default MyTasksPage;