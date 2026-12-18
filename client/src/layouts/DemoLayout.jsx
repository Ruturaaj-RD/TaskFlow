
import { useNavigate, NavLink, Outlet } from "react-router";

function DemoLayout() {
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-700 text-white shadow-sm"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  function handleExitDemo() {
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <aside className="flex h-full w-20 shrink-0 flex-col bg-slate-950 px-3 py-6 text-white md:w-64 md:px-5">

        {/* Logo */}
        <div className="mb-10 flex items-center justify-center gap-3 md:justify-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold">
            T
          </div>

          <h1 className="hidden text-xl font-bold tracking-tight md:block">
            TaskFlow
          </h1>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto">

          <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:block">
            Workspace
          </p>

          <nav className="space-y-2">

            <NavLink
              to="/demo/overview"
              className={navLinkClass}
            >
              <span className="text-lg">▣</span>
              <span className="hidden md:inline">Overview</span>
            </NavLink>

            <NavLink
              to="/demo/kanban"
              className={navLinkClass}
            >
              <span className="text-lg">☷</span>
              <span className="hidden md:inline">Kanban Board</span>
            </NavLink>

            <NavLink
              to="/demo/settings"
              className={navLinkClass}
            >
              <span className="text-lg">⚙</span>
              <span className="hidden md:inline">Settings</span>
            </NavLink>

          </nav>
        </div>

        {/* Demo User and Exit */}
        <div className="shrink-0 border-t border-slate-800 pt-5">

          <div className="mb-4 flex items-center justify-center gap-3 md:justify-start">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold">
              D
            </div>

            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-semibold">
                Demo User
              </p>

              <p className="truncate text-xs text-slate-400">
                Guest Preview
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleExitDemo}
            className="w-full rounded-lg px-3 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="mr-2">↪</span>
            <span className="hidden md:inline">Exit Demo</span>
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">

        {/* Header */}
        <header className="flex min-h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

          <div>
            <p className="text-sm font-semibold text-slate-800">
              My Workspace
            </p>

            <p className="text-xs text-slate-500">
              Explore TaskFlow Demo
            </p>
          </div>

          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Demo Mode
          </span>

        </header>

        {/* Child Page */}
        <main className="min-h-0 flex-1 p-5 md:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DemoLayout;
