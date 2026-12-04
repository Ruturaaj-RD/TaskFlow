import { Navigate, Outlet } from "react-router";

import { useAuth } from "../context/AuthContext.jsx";

function GuestRoute() {
  const { user, loading, authError } = useAuth();

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (authError) {
    return <p>Authentication error: {authError}</p>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;