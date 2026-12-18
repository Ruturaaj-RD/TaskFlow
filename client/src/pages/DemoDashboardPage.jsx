
const demoStats = {
  totalTasks: 12,
  todoTasks: 4,
  inProgressTasks: 3,
  completedTasks: 5,

  overdueTasks: 0,
  dueTodayTasks: 0,
  upcomingTasks: 4,
};

// Static completion percentage.
// It intentionally does not change when demo tasks are rearranged.
const completionRate = 42;

const statCards = [
  {
    key: "totalTasks",
    title: "Total Tasks",
    description: "Across your workspace",
    icon: "▦",
    color: "text-indigo-600",
    iconBackground: "bg-indigo-50",
    accent: "bg-indigo-500",
    valueBackground: "text-slate-900",
  },
  {
    key: "todoTasks",
    title: "To Do",
    description: "Waiting to be started",
    icon: "○",
    color: "text-orange-600",
    iconBackground: "bg-orange-50",
    accent: "bg-orange-500",
    valueBackground: "text-orange-700",
  },
  {
    key: "inProgressTasks",
    title: "In Progress",
    description: "Currently underway",
    icon: "↗",
    color: "text-blue-600",
    iconBackground: "bg-blue-50",
    accent: "bg-blue-500",
    valueBackground: "text-blue-700",
  },
  {
    key: "completedTasks",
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
    title: "Overdue Tasks",
    value: demoStats.overdueTasks,
    description: "Tasks past their deadlines",
    color: "text-red-600",
    background: "bg-red-50",
    icon: "!",
  },
  {
    title: "Due Today",
    value: demoStats.dueTodayTasks,
    description: "Tasks scheduled for today",
    color: "text-amber-600",
    background: "bg-amber-50",
    icon: "◷",
  },
  {
    title: "Upcoming",
    value: demoStats.upcomingTasks,
    description: "Tasks approaching their deadlines",
    color: "text-blue-600",
    background: "bg-blue-50",
    icon: "▦",
  },
];

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";

  return "Good evening";
}

function DemoDashboardPage() {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-8">

      {/* Welcome Header */}
      <section className="
        flex flex-col gap-5
        rounded-2xl border border-slate-200
        bg-white p-6 shadow-sm
        sm:flex-row sm:items-center sm:justify-between
        sm:p-8
      ">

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
              {getGreeting()}, User!
              <span className="ml-1">👋</span>
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Welcome to your TaskFlow workspace. Here's your productivity overview.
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

      {/* Overall Progress */}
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
              {demoStats.completedTasks} of {demoStats.totalTasks} tasks completed
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium text-slate-400">
              {demoStats.totalTasks - demoStats.completedTasks} remaining
            </p>
          </div>

        </div>

        {/* Progress Bar */}
        <div
          className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Demo workspace completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionRate}
        >
          <div
            className="h-full rounded-full bg-emerald-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Total workspace completion
          </span>

          <span className="text-xs font-semibold text-emerald-600">
            {completionRate}%
          </span>
        </div>

        {/* Static Demo Notice */}
        <p className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-xs leading-5 text-indigo-700">
          Demo preview: These statistics are sample figures and remain unchanged when you rearrange tasks on the Kanban Board.
        </p>

      </section>

      {/* Deadline Overview */}
      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Deadline Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Keep track of your upcoming deadlines.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          {deadlineCards.map((card) => (
            <article
              key={card.title}
              className="
                rounded-2xl border border-slate-200
                bg-white p-5 shadow-sm
              "
            >

              <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <div className={`
                  flex h-10 w-10 items-center
                  justify-center rounded-xl text-xl font-semibold
                  ${card.background} ${card.color}
                `}>
                  {card.icon}
                </div>

              </div>

              <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-900">
                {card.value}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {card.description}
              </p>

            </article>
          ))}

        </div>

      </section>

      {/* Task Overview */}
      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Task Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            A snapshot of everything happening in your workspace.
          </p>
        </div>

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
                  {demoStats[card.key]}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {card.description}
                </p>

              </div>

            </article>
          ))}

        </div>

      </section>

    </div>
  );
}

export default DemoDashboardPage;
