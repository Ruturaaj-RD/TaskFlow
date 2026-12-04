import { Navigate, Outlet } from "react-router";

import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute() {
  const { user, loading, authError } = useAuth();

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (authError) {
    return <p>Authentication error: {authError}</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  //When authentication succeeds, React Router renders the matching child route.
  // This is how our dashboard becomes accessible only to authenticated users.
  return <Outlet />;
}

export default ProtectedRoute;