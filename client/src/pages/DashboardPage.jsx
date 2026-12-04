
import { useEffect, useState } from "react";

import { getTaskStats } from "../api/stats.api.js";
import { getTasks } from "../api/tasks.api.js";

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

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [statsData, tasksData] = await Promise.all([
          getTaskStats(),

          getTasks({
            sortBy: "created_at",
            sortOrder: "DESC",
            page: 1,
            limit: 5,
          }),
        ]);

        setStats(statsData.stats);
        setRecentTasks(tasksData.tasks);

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Unable to load dashboard data."
        );

      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();

  }, []);

  const statCards = [
    {
      title: "Total Tasks",
      value: stats?.total_tasks,
      color: "text-indigo-600",
      background: "bg-indigo-50",
      icon: "T",
    },
    {
      title: "To Do",
      value: stats?.todo_tasks,
      color: "text-amber-600",
      background: "bg-amber-50",
      icon: "○",
    },
    {
      title: "In Progress",
      value: stats?.in_progress_tasks,
      color: "text-blue-600",
      background: "bg-blue-50",
      icon: "↗",
    },
    {
      title: "Completed",
      value: stats?.completed_tasks,
      color: "text-green-600",
      background: "bg-green-50",
      icon: "✓",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome Section */}
      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's an overview of your tasks and productivity.
        </p>
      </section>

      {/* Loading State */}
      {loading && (
        <p className="text-sm text-slate-500">
          Loading dashboard...
        </p>
      )}

      {/* Error State */}
      {!loading && error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      {!loading && !error && stats && (
        <>
          {/* Statistics Cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {statCards.map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${card.background}`}
                >
                  <span className={`text-xl font-bold ${card.color}`}>
                    {card.icon}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <p className={`mt-2 text-3xl font-bold ${card.color}`}>
                  {card.value}
                </p>
              </div>
            ))}

          </section>

          {/* Recent Tasks */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Tasks
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your five most recently created tasks.
                </p>
              </div>

              <span className="text-sm font-medium text-indigo-600">
                Latest first
              </span>
            </div>

            {recentTasks.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="font-medium text-slate-700">
                  No tasks yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Create your first task to get started.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">

                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col gap-3 px-6 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >

                    {/* Task Information */}
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-800">
                        {task.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Due date:{" "}
                        {task.due_date
                          ? new Date(
                              `${task.due_date}T00:00:00`
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "No due date"}
                      </p>
                    </div>

                    {/* Status and Priority */}
                    <div className="flex flex-wrap items-center gap-2">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[task.status]
                        }`}
                      >
                        {task.status.replace("_", " ")}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          priorityStyles[task.priority]
                        }`}
                      >
                        {task.priority}
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>
        </>
      )}

    </div>
  );
}

export default DashboardPage;
