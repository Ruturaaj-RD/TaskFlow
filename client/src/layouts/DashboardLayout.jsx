
import { useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router";

import { useAuth } from "../context/AuthContext.jsx";

function DashboardLayout() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);

    try {
      await logout();

      navigate("/login", { replace: true });

    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
        "Logout failed. Please try again."
      );

    } finally {
      setLoggingOut(false);
    }
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${isActive
      ? "bg-indigo-700 text-white shadow-sm"
      : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <aside className="flex h-full w-20 shrink-0 flex-col bg-slate-950 px-3 py-6 text-white md:w-64 md:px-5">

        {/* Logo */}
        <div className="mb-10 flex items-center justify-center gap-3 md:justify-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold shadow-lg shadow-indigo-950/30">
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
              to="/dashboard"
              end
              className={navLinkClass}
            >
              <span className="text-lg">▣</span>
              <span className="hidden md:inline">
                Overview
              </span>
            </NavLink>

            <NavLink
              to="/dashboard/tasks"
              className={navLinkClass}
            >
              <span className="text-lg">☷</span>
              <span className="hidden md:inline">
                My Tasks
              </span>
            </NavLink>

            <NavLink
              to="/dashboard/kanban"
              className={navLinkClass}
            >
              <span className="text-lg">☷</span>
              <span className="hidden md:inline">
                Kanban Board
              </span>
            </NavLink>

            <NavLink
              to="/dashboard/settings"
              className={navLinkClass}
            >
              <span className="text-lg">⚙</span>
              <span className="hidden md:inline">
                Settings
              </span>
            </NavLink>

          </nav>
        </div>

        {/* User Profile and Logout */}
        <div className="shrink-0 border-t border-slate-800 pt-5">

          <div className="mb-4 flex items-center justify-center gap-3 md:justify-start">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-semibold">
                {user?.name}
              </p>

              <p className="truncate text-xs text-slate-400">
                {user?.email}
              </p>
            </div>

          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-lg px-3 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="mr-2">↪</span>

            <span className="hidden md:inline">
              {loggingOut ? "Logging out..." : "Logout"}
            </span>

          </button>

          {logoutError && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {logoutError}
            </p>
          )}

        </div>

      </aside>

      {/* Main Dashboard */}
      <div className="h-full min-h-0 min-w-0 flex-1 overflow-y-auto">

        {/* Header */}
        <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

          <div>
            <p className="text-sm font-semibold text-slate-800">
              My Workspace
            </p>

            <p className="text-xs text-slate-500">
              Manage your productivity
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>
          </div>

        </header>

        {/* Child Route Content */}
        <main className="flex-1 p-5 md:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
