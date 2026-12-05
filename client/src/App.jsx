import { Routes, Route } from "react-router";
import { Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import SettingsPage from "./pages/SettingsPage";

import DashboardLayout from "./layouts/DashboardLayout";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import GuestRoute from "./components/GuestRoute.jsx";

import KanbanPage from "./pages/KanbanPage.jsx";

function App() {
  return (
    <Routes>

      {/* Routes accessible only to guests */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />

      </Route>

      {/* Routes accessible only to authenticated users */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />} >
          <Route index element={<DashboardPage />} />

          <Route path="kanban" element={<KanbanPage />} />

          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

    </Routes>
  );
}

export default App;


