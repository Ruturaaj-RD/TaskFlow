
import { useEffect, useState } from "react";

import { getTaskStats } from "../api/stats.api.js";
import { useAuth } from "../context/AuthContext.jsx";

const statCards = [
  {
    key: "total_tasks",
    title: "Total Tasks",
    description: "Across your workspace",
    icon: "▦",
    color: "text-indigo-600",
    iconBackground: "bg-indigo-50",
    accent: "bg-indigo-500",
    valueBackground: "text-slate-900",
  },
  {
    key: "todo_tasks",
    title: "To Do",
    description: "Waiting to be started",
    icon: "○",
    color: "text-orange-600",
    iconBackground: "bg-orange-50",
    accent: "bg-orange-500",
    valueBackground: "text-orange-700",
  },
  {
    key: "in_progress_tasks",
    title: "In Progress",
    description: "Currently underway",
    icon: "↗",
    color: "text-blue-600",
    iconBackground: "bg-blue-50",
    accent: "bg-blue-500",
    valueBackground: "text-blue-700",
  },
  {
    key: "completed_tasks",
    title: "Completed",
    description: "Successfully finished",
    icon: "✓",
    color: "text-emerald-600",
    iconBackground: "bg-emerald-50",
    accent: "bg-emerald-500",
    valueBackground: "text-emerald-700",
  },
];

const deadlineCards = [
  {
    key: "overdue_tasks",
    title: "Overdue Tasks",
    description: "Past their due date",
    label: "Attention",
    icon: "!",
    color: "text-red-600",
    iconBackground: "bg-red-50",
    badgeBackground: "bg-red-50 text-red-700",
    border: "border-red-100",
  },
  {
    key: "due_today_tasks",
    title: "Due Today",
    description: "Tasks due today",
    label: "Today",
    icon: "◷",
    color: "text-orange-600",
    iconBackground: "bg-orange-50",
    badgeBackground: "bg-orange-50 text-orange-700",
    border: "border-orange-100",
  },
  {
    key: "upcoming_tasks",
    title: "Upcoming Tasks",
    description: "Due within the next 7 days",
    label: "Next 7 days",
    icon: "↗",
    color: "text-blue-600",
    iconBackground: "bg-blue-50",
    badgeBackground: "bg-blue-50 text-blue-700",
    border: "border-blue-100",
  },
];

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";

  return "Good evening";
}

function DashboardPage() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setError("");

        const data = await getTaskStats();

        setStats(data.stats);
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

  const firstName =
    user?.name?.trim().split(/\s+/)[0] || "there";

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Overall progress calculations.
  const totalTasks = Number(stats?.total_tasks ?? 0);

  const completedTasks = Number(stats?.completed_tasks ?? 0);

  const completionRate =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-8">

      {/* 1. Welcome Header */}
      <section
        className="
          flex flex-col gap-5
          rounded-2xl border border-slate-200
          bg-white p-6 shadow-sm
          sm:flex-row sm:items-center sm:justify-between
          sm:p-8
        "
      >
        <div className="space-y-3">

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />

            <span className="
              text-[11px] font-semibold uppercase
              tracking-[0.16em] text-indigo-600
            ">
              Your Workspace
            </span>
          </div>

          <div>
            <h1 className="
              text-2xl font-semibold tracking-tight
              text-slate-900 sm:text-3xl
            ">
              {getGreeting()}, {firstName}!
              <span className="ml-1">👋</span>
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Let's make today productive. Here's your workspace at a glance.
            </p>
          </div>

        </div>

        {/* Current Date */}
        <div className="
          flex shrink-0 items-center gap-3
          rounded-xl border border-slate-200
          bg-slate-50 px-4 py-3
        ">
          <div className="
            flex h-10 w-10 items-center justify-center
            rounded-lg bg-indigo-100 text-indigo-600
          ">
            <span className="text-xl">▦</span>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400">
              TODAY
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {currentDate}
            </p>
          </div>
        </div>

      </section>


      {/* 2. Overall Progress */}
      {!loading && !error && stats && (
        <section className="
          rounded-2xl border border-slate-200
          bg-white p-6 shadow-sm sm:p-7
        ">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Overall Progress
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track how much of your workload you've completed.
              </p>
            </div>

            <div className="
              inline-flex w-fit items-center gap-2
              rounded-lg bg-emerald-50 px-3 py-1.5
            ">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-xs font-semibold text-emerald-700">
                Completion Rate
              </span>
            </div>

          </div>

          {/* Progress Percentage */}
          <div className="mt-7 flex items-end justify-between gap-4">

            <div>
              <p className="text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
                {completionRate}%
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {totalTasks > 0
                  ? `${completedTasks} of ${totalTasks} tasks completed`
                  : "No tasks created yet"}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-slate-400">
                {totalTasks - completedTasks} remaining
              </p>
            </div>

          </div>

          {/* Progress Bar */}
          <div
            className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Overall task completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completionRate}
          >
            <div
              className="
                h-full rounded-full bg-emerald-500
                transition-[width] duration-500 ease-out
              "
              style={{ width: `${completionRate}%` }}
            />
          </div>

          {/* Progress Footer */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Total workspace completion
            </span>

            <span className="text-xs font-semibold text-emerald-600 tabular-nums">
              {completionRate}%
            </span>
          </div>

        </section>
      )}


      {/* 3. Deadline Overview */}
      {!loading && !error && stats && (
        <section className="space-y-4">

          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Deadline Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Keep track of tasks that need your attention.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            {deadlineCards.map((card) => (
              <article
                key={card.key}
                className={`
                  rounded-2xl border bg-white p-5 shadow-sm
                  transition-all duration-200
                  hover:-translate-y-1 hover:shadow-md
                  ${card.border}
                `}
              >

                <div className="flex items-center justify-between">

                  <div className={`
                    flex h-11 w-11 items-center justify-center
                    rounded-xl text-xl font-semibold
                    ${card.iconBackground} ${card.color}
                  `}>
                    {card.icon}
                  </div>

                  <span className={`
                    rounded-lg px-2.5 py-1
                    text-[11px] font-semibold
                    ${card.badgeBackground}
                  `}>
                    {card.label}
                  </span>

                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <p className={`
                  mt-1 text-3xl font-semibold
                  tracking-tight tabular-nums ${card.color}
                `}>
                  {stats[card.key] ?? 0}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {card.description}
                </p>

              </article>
            ))}

          </div>

        </section>
      )}


      {/* 4. Task Overview */}
      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Task Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            A snapshot of everything happening in your workspace.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="
            rounded-xl border border-slate-200
            bg-white p-6 text-sm text-slate-500
          ">
            Loading your statistics...
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="
              rounded-xl border border-red-200
              bg-red-50 p-4 text-sm text-red-700
            "
          >
            {error}
          </div>
        )}

        {/* Statistics Cards */}
        {!loading && !error && stats && (
          <div className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2 xl:grid-cols-4
          ">

            {statCards.map((card) => (
              <article
                key={card.key}
                className="
                  group relative overflow-hidden
                  rounded-2xl border border-slate-200
                  bg-white p-5 shadow-sm
                  transition-all duration-200
                  hover:-translate-y-1 hover:shadow-md
                "
              >

                {/* Coloured Top Accent */}
                <div className={`
                  absolute inset-x-0 top-0 h-1 ${card.accent}
                `} />

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div className={`
                    flex h-10 w-10 items-center
                    justify-center rounded-xl
                    text-xl font-semibold
                    ${card.iconBackground} ${card.color}
                  `}>
                    {card.icon}
                  </div>

                </div>

                <div className="mt-5">

                  <p className={`
                    text-3xl font-semibold
                    tracking-tight tabular-nums
                    ${card.valueBackground}
                  `}>
                    {stats[card.key] ?? 0}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {card.description}
                  </p>

                </div>

              </article>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default DashboardPage;
