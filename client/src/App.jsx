import { Routes, Route, Navigate } from "react-router";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import SettingsPage from "./pages/SettingsPage";

import DashboardLayout from "./layouts/DashboardLayout";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import GuestRoute from "./components/GuestRoute.jsx";

import KanbanPage from "./pages/KanbanPage.jsx";

import DemoLayout from "./layouts/DemoLayout.jsx";
import DemoKanbanPage from "./pages/DemoKanbanPage.jsx";
import DemoDashboardPage from "./pages/DemoDashboardPage.jsx";
import DemoSettingsPage from "./pages/DemoSettingsPage.jsx";

function App() {
  return (
    <Routes>

      {/* Routes accessible only to guests */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route path="/" element={<Navigate to="/login" replace />} />

      </Route>

      {/* Routes accessible only to authenticated users */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />} >
          <Route index element={<DashboardPage />} />

          <Route path="kanban" element={<KanbanPage />} />

          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Public Demo Routes */}
      {/* Public Demo Routes */}
      <Route path="/demo" element={<DemoLayout />}>
        <Route
          index
          element={<Navigate to="/demo/overview" replace />}
        />

        <Route
          path="overview"
          element={<DemoDashboardPage />}
        />

        <Route
          path="kanban"
          element={<DemoKanbanPage />}
        />

        <Route
          path="settings"
          element={<DemoSettingsPage />}
        />
      </Route>

    </Routes>
  );
}

export default App;


